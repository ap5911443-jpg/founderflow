import { NextResponse } from 'next/server';
import { z } from 'zod';
import { localCreateEmailOtp } from '@/lib/auth/session';
import { getAppUrl, isSupabaseConfigured } from '@/lib/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const sendOtpSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});

export async function POST(req: Request) {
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

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
      }

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${getAppUrl()}/api/auth/callback?next=/onboarding`,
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

    const code = localCreateEmailOtp(email);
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
