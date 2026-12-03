import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { isPolarCheckoutConfigured, isStripeConfigured } from '@/lib/config';
import { getUserSubscription, listBillingEvents } from '@/lib/db/repository';
import { getEffectivePlan } from '@/lib/entitlements';

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [subscription, events] = await Promise.all([
      getUserSubscription(ctx.userId),
      listBillingEvents(ctx.userId),
    ]);

    return NextResponse.json({
      subscription,
      effectivePlan: getEffectivePlan(subscription),
      events,
      polarConfigured: isPolarCheckoutConfigured(),
      stripeConfigured: isStripeConfigured(),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load billing details.' }, { status: 500 });
  }
}
