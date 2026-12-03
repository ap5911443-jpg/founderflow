import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth/session';
import { isStripeConfigured, isSupabaseConfigured } from '@/lib/config';
import { getEffectivePlan } from '@/lib/entitlements';
import {
  getStartupByUserId,
  getUserProfile,
  getUserSubscription,
} from '@/lib/db/repository';

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const [profile, startup, subscription] = await Promise.all([
    getUserProfile(ctx.userId),
    getStartupByUserId(ctx.userId),
    getUserSubscription(ctx.userId),
  ]);

  return NextResponse.json({
    authenticated: true,
    mode: ctx.mode,
    integrations: {
      supabaseConfigured: isSupabaseConfigured(),
      stripeConfigured: isStripeConfigured(),
    },
    profile,
    startup,
    subscription,
    effectivePlan: getEffectivePlan(subscription),
  });
}
