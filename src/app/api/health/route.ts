import { NextResponse } from 'next/server';
import {
  isPolarConfigured,
  isStripeConfigured,
  isSupabaseConfigured,
} from '@/lib/config';
import { isServerPostHogConfigured } from '@/lib/analytics/posthog-server';
import { getLocalDb } from '@/lib/db/local-sqlite';

export const dynamic = 'force-dynamic';

export async function GET() {
  let sqliteHealthy = false;
  try {
    const db = getLocalDb();
    db.prepare('SELECT 1').get();
    sqliteHealthy = true;
  } catch {
    sqliteHealthy = false;
  }

  return NextResponse.json(
    {
      ok: sqliteHealthy || isSupabaseConfigured(),
      service: 'founderflow',
      timestamp: new Date().toISOString(),
      checks: {
        sqlite: sqliteHealthy,
        supabaseConfigured: isSupabaseConfigured(),
        posthogConfigured: isServerPostHogConfigured(),
        billingConfigured: isPolarConfigured() || isStripeConfigured(),
      },
    },
    {
      status: sqliteHealthy || isSupabaseConfigured() ? 200 : 503,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
