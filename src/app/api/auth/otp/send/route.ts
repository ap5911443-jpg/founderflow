import { NextResponse } from 'next/server';
import { z } from 'zod';
import { localCreateEmailOtp } from '@/lib/auth/session';
import { getAppUrl, isSupabaseConfigured } from '@/lib/config';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const sendOtpSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  fullName: z.string().trim().max(120).optional(),
});

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, 'auth:otp_send', { limit: 6, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const fullName = parsed.data.fullName?.trim();

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
      }

      const requestOrigin =
        req.headers.get('origin') || new URL(req.url).origin || getAppUrl();

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${requestOrigin}/api/auth/callback`,
          ...(fullName ? { data: { full_name: fullName } } : {}),
        },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        sent: true,
        codeLength: 6,
        mode: 'supabase',
      });
    }

    const code = localCreateEmailOtp(email, fullName);
    return NextResponse.json({
      sent: true,
      codeLength: 6,
      mode: 'local',
      ...(process.env.NODE_ENV !== 'production' ? { devOtpCode: code } : {}),
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to send verification code.' },
      { status: 500 }
    );
  }
}
