import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AuthError,
  localVerifyEmailOtp,
  setLocalSessionCookie,
} from '@/lib/auth/session';
import { isSupabaseConfigured } from '@/lib/config';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const verifyOtpSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  code: z.string().trim().min(4, 'Enter the verification code.').max(12),
  fullName: z.string().trim().max(120).optional(),
});

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, 'auth:otp_verify', { limit: 12, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid verification code.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const code = parsed.data.code.trim();
    const fullName = parsed.data.fullName?.trim();

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
      }

      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: 'email',
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || 'Invalid or expired code.' },
          { status: 401 }
        );
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed, role, full_name')
        .eq('id', data.user.id)
        .maybeSingle();

      if (fullName && (!profile?.full_name || profile.full_name.trim() === '')) {
        await supabase
          .from('profiles')
          .update({ full_name: fullName, updated_at: new Date().toISOString() })
          .eq('id', data.user.id);
      }

      return NextResponse.json({
        user: {
          id: data.user.id,
          email: data.user.email,
          role: profile?.role || 'founder',
        },
        onboardingCompleted: Boolean(profile?.onboarding_completed),
        mode: 'supabase',
      });
    }

    const user = localVerifyEmailOtp(email, code);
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
    return NextResponse.json(
      { error: 'Could not verify code.' },
      { status: 500 }
    );
  }
}
