import { NextResponse } from 'next/server';
import { z } from 'zod';
import { localCompletePasswordReset } from '@/lib/auth/session';
import { isSupabaseConfigured } from '@/lib/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const resetSchema = z.object({
  token: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input.' }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
      }
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    if (!parsed.data.token) {
      return NextResponse.json({ error: 'Reset token is required.' }, { status: 400 });
    }
    const ok = localCompletePasswordReset(parsed.data.token, parsed.data.password);
    if (!ok) {
      return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to reset password.' }, { status: 500 });
  }
}
