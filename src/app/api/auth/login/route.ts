import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AuthError,
  localAuthenticateUser,
  setLocalSessionCookie,
} from '@/lib/auth/session';
import { isSupabaseConfigured } from '@/lib/config';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, 'auth:login', { limit: 12, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || 'Invalid email or password.' },
          { status: 401 }
        );
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed, role')
        .eq('id', data.user.id)
        .maybeSingle();

      return NextResponse.json({
        user: { id: data.user.id, email: data.user.email, role: profile?.role || 'founder' },
        onboardingCompleted: Boolean(profile?.onboarding_completed),
        mode: 'supabase',
      });
    }

    const user = localAuthenticateUser(email, password);
    await setLocalSessionCookie(user.id, user.email);

    return NextResponse.json({
      user: { id: user.id, email: user.email, role: user.role },
      onboardingCompleted: user.onboardingCompleted,
      mode: 'local',
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}
