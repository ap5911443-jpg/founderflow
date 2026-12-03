import { NextResponse } from 'next/server';
import { z } from 'zod';
import { localCreatePasswordResetToken } from '@/lib/auth/session';
import { getAppUrl, isSupabaseConfigured } from '@/lib/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid email.' }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
      }
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo: `${getAppUrl()}/reset-password`,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ sent: true, mode: 'supabase' });
    }

    const token = localCreatePasswordResetToken(parsed.data.email);
    return NextResponse.json({
      sent: true,
      mode: 'local',
      ...(process.env.NODE_ENV !== 'production' && token
        ? { devResetUrl: `/reset-password?token=${token}` }
        : {}),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process password reset request.' }, { status: 500 });
  }
}
