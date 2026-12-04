import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getSessionSecret, isSupabaseConfigured } from '@/lib/config';
import { getLocalDb } from '@/lib/db/local-sqlite';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { UserProfile, UserRole } from '@/types/domain';

const SESSION_COOKIE_NAME = 'ff_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export interface AuthContext {
  userId: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  mode: 'supabase' | 'local';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHex] = storedHash.split(':');
  if (!salt || !originalHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

interface TokenPayload {
  uid: string;
  email: string;
  exp: number;
}

export function signSessionToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.uid || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function setLocalSessionCookie(userId: string, email: string) {
  const cookieStore = await cookies();
  const token = signSessionToken({
    uid: userId,
    email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearLocalSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getAuthContext(): Promise<AuthContext | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    let role: UserRole = profile?.role === 'admin' ? 'admin' : 'founder';
    const bootstrapAdmin = process.env.ADMIN_BOOTSTRAP_EMAIL?.toLowerCase();
    if (bootstrapAdmin && user.email?.toLowerCase() === bootstrapAdmin && role !== 'admin') {
      role = 'admin';
    }

    return {
      userId: user.id,
      email: user.email || '',
      role,
      emailVerified: Boolean(user.email_confirmed_at),
      mode: 'supabase',
    };
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const payload = verifySessionToken(rawToken);
  if (!payload) return null;

  const db = getLocalDb();
  const row = db
    .prepare('SELECT id, email, role, email_verified FROM profiles WHERE id = ?')
    .get(payload.uid) as
    | { id: string; email: string; role: string; email_verified: number }
    | undefined;

  if (!row) return null;

  return {
    userId: row.id,
    email: row.email,
    role: row.role === 'admin' ? 'admin' : 'founder',
    emailVerified: row.email_verified === 1,
    mode: 'local',
  };
}

export async function requireAuthContext(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) {
    throw new AuthError('Authentication required.', 401);
  }
  return ctx;
}

export async function requireAdminContext(): Promise<AuthContext> {
  const ctx = await requireAuthContext();
  if (ctx.role !== 'admin') {
    throw new AuthError('Admin privileges required.', 403);
  }
  return ctx;
}

export function localSignUpUser(input: {
  email: string;
  password: string;
  fullName: string;
  role?: UserRole;
}): { profile: UserProfile; verificationToken: string } {
  const db = getLocalDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = db
    .prepare('SELECT id FROM profiles WHERE email = ?')
    .get(normalizedEmail) as { id: string } | undefined;

  if (existing) {
    throw new AuthError('An account with this email already exists.', 409);
  }

  const userId = crypto.randomUUID();
  const subId = crypto.randomUUID();
  const verificationToken = crypto.randomBytes(24).toString('hex');
  const now = new Date().toISOString();

  const bootstrapAdmin = process.env.ADMIN_BOOTSTRAP_EMAIL?.toLowerCase();
  const userCountRow = db.prepare('SELECT COUNT(*) as c FROM profiles').get() as { c: number };
  const resolvedRole: UserRole =
    input.role === 'admin' ||
    (bootstrapAdmin && normalizedEmail === bootstrapAdmin) ||
    userCountRow.c === 0
      ? 'admin'
      : 'founder';

  const passwordHash = hashPassword(input.password);

  db.prepare(
    `INSERT INTO profiles (id, email, password_hash, email_verified, verification_token, full_name, role, onboarding_completed, notifications_enabled, created_at, updated_at)
     VALUES (?, ?, ?, 0, ?, ?, ?, 0, 1, ?, ?)`
  ).run(userId, normalizedEmail, passwordHash, verificationToken, input.fullName.trim(), resolvedRole, now, now);

  db.prepare(
    `INSERT INTO subscriptions (id, user_id, plan, billing_interval, status, cancel_at_period_end, created_at, updated_at)
     VALUES (?, ?, 'free', 'month', 'inactive', 0, ?, ?)`
  ).run(subId, userId, now, now);

  return {
    profile: {
      id: userId,
      email: normalizedEmail,
      fullName: input.fullName.trim(),
      avatarUrl: null,
      role: resolvedRole,
      onboardingCompleted: false,
      notificationsEnabled: true,
      createdAt: now,
      updatedAt: now,
    },
    verificationToken,
  };
}

export function localAuthenticateUser(email: string, password: string): {
  id: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  onboardingCompleted: boolean;
} {
  const db = getLocalDb();
  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare('SELECT id, email, password_hash, role, email_verified, onboarding_completed FROM profiles WHERE email = ?')
    .get(normalizedEmail) as
    | {
        id: string;
        email: string;
        password_hash: string;
        role: string;
        email_verified: number;
        onboarding_completed: number;
      }
    | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    throw new AuthError('Invalid email or password.', 401);
  }

  return {
    id: row.id,
    email: row.email,
    role: row.role === 'admin' ? 'admin' : 'founder',
    emailVerified: row.email_verified === 1,
    onboardingCompleted: row.onboarding_completed === 1,
  };
}

export function localVerifyEmailToken(token: string): boolean {
  const db = getLocalDb();
  const row = db
    .prepare('SELECT id FROM profiles WHERE verification_token = ?')
    .get(token) as { id: string } | undefined;
  if (!row) return false;
  db.prepare('UPDATE profiles SET email_verified = 1, verification_token = NULL, updated_at = ? WHERE id = ?').run(
    new Date().toISOString(),
    row.id
  );
  return true;
}

export function localCreatePasswordResetToken(email: string): string | null {
  const db = getLocalDb();
  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare('SELECT id FROM profiles WHERE email = ?')
    .get(normalizedEmail) as { id: string } | undefined;
  if (!row) return null;

  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  db.prepare('UPDATE profiles SET reset_token = ?, reset_expires_at = ?, updated_at = ? WHERE id = ?').run(
    token,
    expiresAt,
    new Date().toISOString(),
    row.id
  );
  return token;
}

export function localCompletePasswordReset(token: string, newPassword: string): boolean {
  const db = getLocalDb();
  const row = db
    .prepare('SELECT id, reset_expires_at FROM profiles WHERE reset_token = ?')
    .get(token) as { id: string; reset_expires_at: string | null } | undefined;
  if (!row || !row.reset_expires_at || new Date(row.reset_expires_at).getTime() < Date.now()) {
    return false;
  }

  const hash = hashPassword(newPassword);
  db.prepare(
    'UPDATE profiles SET password_hash = ?, reset_token = NULL, reset_expires_at = NULL, updated_at = ? WHERE id = ?'
  ).run(hash, new Date().toISOString(), row.id);
  return true;
}

export function localCreateEmailOtp(email: string, fullName?: string): string {
  const db = getLocalDb();
  const normalizedEmail = email.trim().toLowerCase();
  const now = new Date().toISOString();
  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = Date.now() + 15 * 60 * 1000;
  const otpPayload = `otp:${code}:${expiresAt}`;

  const existing = db
    .prepare('SELECT id, full_name FROM profiles WHERE email = ?')
    .get(normalizedEmail) as { id: string; full_name: string } | undefined;

  if (existing) {
    const updatedName =
      fullName && fullName.trim() && !existing.full_name
        ? fullName.trim()
        : existing.full_name;
    db.prepare(
      'UPDATE profiles SET verification_token = ?, full_name = ?, updated_at = ? WHERE id = ?'
    ).run(otpPayload, updatedName, now, existing.id);
    return code;
  }

  const userId = crypto.randomUUID();
  const subId = crypto.randomUUID();
  const bootstrapAdmin = process.env.ADMIN_BOOTSTRAP_EMAIL?.toLowerCase();
  const userCountRow = db.prepare('SELECT COUNT(*) as c FROM profiles').get() as { c: number };
  const resolvedRole: UserRole =
    (bootstrapAdmin && normalizedEmail === bootstrapAdmin) || userCountRow.c === 0
      ? 'admin'
      : 'founder';

  const derivedName =
    fullName?.trim() ||
    normalizedEmail.split('@')[0]?.replace(/[._-]+/g, ' ') ||
    'Founder';
  const passwordHash = hashPassword(crypto.randomBytes(24).toString('hex'));

  db.prepare(
    `INSERT INTO profiles (id, email, password_hash, email_verified, verification_token, full_name, role, onboarding_completed, notifications_enabled, created_at, updated_at)
     VALUES (?, ?, ?, 0, ?, ?, ?, 0, 1, ?, ?)`
  ).run(userId, normalizedEmail, passwordHash, otpPayload, derivedName, resolvedRole, now, now);

  db.prepare(
    `INSERT INTO subscriptions (id, user_id, plan, billing_interval, status, cancel_at_period_end, created_at, updated_at)
     VALUES (?, ?, 'free', 'month', 'inactive', 0, ?, ?)`
  ).run(subId, userId, now, now);

  return code;
}

export function localVerifyEmailOtp(
  email: string,
  code: string
): {
  id: string;
  email: string;
  role: UserRole;
  onboardingCompleted: boolean;
} {
  const db = getLocalDb();
  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare('SELECT id, email, verification_token, role, onboarding_completed FROM profiles WHERE email = ?')
    .get(normalizedEmail) as
    | {
        id: string;
        email: string;
        verification_token: string | null;
        role: string;
        onboarding_completed: number;
      }
    | undefined;

  if (!row || !row.verification_token || !row.verification_token.startsWith('otp:')) {
    throw new AuthError('Invalid or expired verification code.', 401);
  }

  const [, expectedCode, expiresStr] = row.verification_token.split(':');
  const expiresAt = Number(expiresStr);
  if (!expectedCode || !Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    throw new AuthError('Verification code has expired. Please request a new one.', 401);
  }

  const providedBuf = Buffer.from(code.trim());
  const expectedBuf = Buffer.from(expectedCode);
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    throw new AuthError('Incorrect verification code.', 401);
  }

  db.prepare(
    'UPDATE profiles SET email_verified = 1, verification_token = NULL, updated_at = ? WHERE id = ?'
  ).run(new Date().toISOString(), row.id);

  return {
    id: row.id,
    email: row.email,
    role: row.role === 'admin' ? 'admin' : 'founder',
    onboardingCompleted: row.onboarding_completed === 1,
  };
}
