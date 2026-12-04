import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/config';
import { getLocalDb } from '@/lib/db/local-sqlite';
import { verifyUnsubscribeToken } from '@/lib/email/mailer';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

async function disableNotificationsForUser(userId: string): Promise<boolean> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (admin) {
      const { error } = await admin
        .from('profiles')
        .update({ notifications_enabled: false, updated_at: now })
        .eq('id', userId);
      if (!error) return true;
    }
  }

  const db = getLocalDb();
  const res = db
    .prepare('UPDATE profiles SET notifications_enabled = 0, updated_at = ? WHERE id = ?')
    .run(now, userId);
  return Number(res.changes || 0) > 0;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { token?: string };
    const token = (body.token || '').trim();
    const userId = verifyUnsubscribeToken(token);
    if (!userId) {
      return NextResponse.json({ error: 'Invalid or expired unsubscribe link.' }, { status: 400 });
    }

    await disableNotificationsForUser(userId);
    return NextResponse.json({ unsubscribed: true });
  } catch {
    return NextResponse.json({ error: 'Could not process unsubscribe request.' }, { status: 500 });
  }
}
