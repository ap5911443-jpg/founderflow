import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, localSignUpUser, setLocalSessionCookie } from '@/lib/auth/session';
import { getAppUrl, isSupabaseConfigured } from '@/lib/config';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  fullName: z.string().min(2, 'Please enter your full name.').max(120),
});

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, 'auth:signup', { limit: 6, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = signUpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid signup input.' },
        { status: 400 }
      );
    }

    const { email, password, fullName } = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase client unavailable.' }, { status: 500 });
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${getAppUrl()}/api/auth/callback?next=/onboarding`,
          data: { full_name: fullName },
        },
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({
        user: data.user ? { id: data.user.id, email: data.user.email } : null,
        requiresEmailVerification: !data.session,
        mode: 'supabase',
      });
    }

    const { profile, verificationToken } = localSignUpUser({ email, password, fullName });
    await setLocalSessionCookie(profile.id, profile.email);

    return NextResponse.json({
      user: profile,
      requiresEmailVerification: false,
      localVerificationUrl: `/verify-email?token=${verificationToken}`,
      mode: 'local',
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to create account.' }, { status: 500 });
  }
}
