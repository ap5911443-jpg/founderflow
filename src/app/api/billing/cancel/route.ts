import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { captureServerEvent } from '@/lib/analytics/posthog-server';
import { logStructured } from '@/lib/logging/logger';
import {
  getUserSubscription,
  recordBillingEvent,
  upsertSubscriptionFromServer,
} from '@/lib/db/repository';
import { getPolarClient } from '@/lib/polar/polar-service';
import { getStripeClient } from '@/lib/stripe/stripe-service';

const cancelBodySchema = z
  .object({
    reason: z.string().trim().max(120).optional(),
    feedback: z.string().trim().max(1000).optional(),
  })
  .optional();

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    let cancelReason = '';
    let cancelFeedback = '';
    try {
      const raw = await req.json();
      const parsed = cancelBodySchema.safeParse(raw);
      if (parsed.success && parsed.data) {
        cancelReason = parsed.data.reason || '';
        cancelFeedback = parsed.data.feedback || '';
      }
    } catch {
      // Optional JSON body
    }

    const sub = await getUserSubscription(ctx.userId);
    if (!sub || sub.plan === 'free' || sub.status === 'inactive') {
      return NextResponse.json({ error: 'No active subscription to cancel.' }, { status: 400 });
    }

    logStructured('info', 'billing.cancel_requested', {
      userId: ctx.userId,
      plan: sub.plan,
      reason: cancelReason || 'unspecified',
    });

    await captureServerEvent({
      distinctId: ctx.userId,
      event: 'subscription_canceled',
      properties: {
        plan: sub.plan,
        reason: cancelReason || 'unspecified',
        has_feedback: Boolean(cancelFeedback),
      },
    });

    const polar = getPolarClient();
    if (polar && sub.polarSubscriptionId) {
      await polar.subscriptions.update(sub.polarSubscriptionId, {
        cancel_at_period_end: true,
      });
      const updated = await upsertSubscriptionFromServer({
        userId: ctx.userId,
        plan: sub.plan,
        billingInterval: sub.billingInterval,
        status: sub.status,
        paymentProvider: 'polar',
        polarCustomerId: sub.polarCustomerId,
        polarSubscriptionId: sub.polarSubscriptionId,
        polarProductId: sub.polarProductId,
        currentPeriodEnd: sub.currentPeriodEnd,
        cancelAtPeriodEnd: true,
      });
      return NextResponse.json({ subscription: updated });
    }

    const stripe = getStripeClient();
    if (stripe && sub.stripeSubscriptionId) {
      await stripe.subscriptions.update(sub.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });
      const updated = await upsertSubscriptionFromServer({
        userId: ctx.userId,
        plan: sub.plan,
        billingInterval: sub.billingInterval,
        status: sub.status,
        stripeCustomerId: sub.stripeCustomerId,
        stripeSubscriptionId: sub.stripeSubscriptionId,
        currentPeriodEnd: sub.currentPeriodEnd,
        cancelAtPeriodEnd: true,
      });
      return NextResponse.json({ subscription: updated });
    }

    if (process.env.NODE_ENV !== 'production') {
      const updated = await upsertSubscriptionFromServer({
        userId: ctx.userId,
        plan: 'free',
        billingInterval: 'month',
        status: 'canceled',
        cancelAtPeriodEnd: false,
      });
      await recordBillingEvent({
        userId: ctx.userId,
        stripeEventId: `dev_cancel_${Date.now()}`,
        eventType: 'dev_sandbox.subscription_canceled',
        plan: 'free',
        amountCents: 0,
        status: 'canceled',
      });
      return NextResponse.json({ subscription: updated });
    }

    return NextResponse.json({ error: 'Stripe is not configured.' }, { status: 503 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to cancel subscription.' }, { status: 500 });
  }
}
