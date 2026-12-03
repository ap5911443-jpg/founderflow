import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { isPolarCheckoutConfigured, isStripeConfigured } from '@/lib/config';
import {
  getUserSubscription,
  recordBillingEvent,
  upsertSubscriptionFromServer,
} from '@/lib/db/repository';
import { PLAN_CONFIGS } from '@/lib/entitlements';
import {
  buildPolarBillingUrls,
  getPolarClient,
  getPolarProductId,
} from '@/lib/polar/polar-service';
import {
  buildBillingUrls,
  getStripeClient,
  getStripePriceId,
} from '@/lib/stripe/stripe-service';

const checkoutSchema = z.object({
  plan: z.enum(['starter', 'pro']),
  interval: z.enum(['month', 'year']),
  devSandboxConfirm: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid checkout plan.' },
        { status: 400 }
      );
    }

    const { plan, interval, devSandboxConfirm } = parsed.data;
    const polar = getPolarClient();

    if (polar && isPolarCheckoutConfigured() && !devSandboxConfirm) {
      const productId = getPolarProductId(plan, interval);
      if (!productId) {
        return NextResponse.json(
          {
            error: `Polar Product ID for ${plan} (${interval}) is not configured in environment variables.`,
          },
          { status: 500 }
        );
      }

      const existingSub = await getUserSubscription(ctx.userId);
      const { successUrl, returnUrl } = buildPolarBillingUrls();

      const checkout = await polar.checkouts.create({
        products: [productId],
        success_url: successUrl,
        return_url: returnUrl,
        ...(existingSub?.polarCustomerId
          ? { customer_id: existingSub.polarCustomerId }
          : {
              external_customer_id: ctx.userId,
              customer_email: ctx.email,
            }),
        metadata: {
          userId: ctx.userId,
          plan,
          billingInterval: interval,
        },
        customer_metadata: {
          userId: ctx.userId,
        },
      });

      return NextResponse.json({ url: checkout.url, mode: 'polar' });
    }

    const stripe = getStripeClient();

    if (stripe && isStripeConfigured()) {
      const priceId = getStripePriceId(plan, interval);
      if (!priceId) {
        return NextResponse.json(
          {
            error: `Stripe Price ID for ${plan} (${interval}) is not configured in environment variables.`,
          },
          { status: 500 }
        );
      }

      const existingSub = await getUserSubscription(ctx.userId);
      const { successUrl, cancelUrl } = buildBillingUrls();

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: successUrl,
        cancel_url: cancelUrl,
        client_reference_id: ctx.userId,
        ...(existingSub?.stripeCustomerId
          ? { customer: existingSub.stripeCustomerId }
          : { customer_email: ctx.email }),
        metadata: {
          userId: ctx.userId,
          plan,
          interval,
        },
        subscription_data: {
          metadata: {
            userId: ctx.userId,
            plan,
            interval,
          },
        },
      });

      return NextResponse.json({ url: session.url, mode: 'stripe' });
    }

    // Stripe is not configured. Never pretend a real charge occurred.
    // Only allow explicit local dev sandbox activation when not in production and explicitly requested.
    if (process.env.NODE_ENV !== 'production' && devSandboxConfirm === true) {
      const periodEnd = new Date(
        Date.now() + (interval === 'year' ? 365 : 30) * 24 * 60 * 60 * 1000
      ).toISOString();
      const amountCents =
        interval === 'year'
          ? PLAN_CONFIGS[plan].annualPriceCents
          : PLAN_CONFIGS[plan].monthlyPriceCents;

      const subscription = await upsertSubscriptionFromServer({
        userId: ctx.userId,
        plan,
        billingInterval: interval,
        status: 'active',
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
      });

      await recordBillingEvent({
        userId: ctx.userId,
        stripeEventId: `dev_sandbox_${crypto.randomUUID()}`,
        eventType: 'dev_sandbox.subscription_activated',
        plan,
        amountCents,
        status: 'sandbox_test',
      });

      return NextResponse.json({
        mode: 'dev_sandbox',
        subscription,
      });
    }

    return NextResponse.json(
      {
        polarConfigured: false,
        stripeConfigured: false,
        error:
          'Payment billing is not connected yet. Add POLAR_ACCESS_TOKEN, POLAR_WEBHOOK_SECRET, and POLAR_PRODUCT_* keys (or Stripe keys) in .env.local.',
      },
      { status: 503 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Checkout initialization failed.' }, { status: 500 });
  }
}
