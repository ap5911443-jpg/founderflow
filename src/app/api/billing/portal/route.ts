import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { getUserSubscription } from '@/lib/db/repository';
import {
  buildPolarBillingUrls,
  getPolarClient,
} from '@/lib/polar/polar-service';
import { buildBillingUrls, getStripeClient } from '@/lib/stripe/stripe-service';

export async function POST() {
  try {
    const ctx = await requireAuthContext();
    const sub = await getUserSubscription(ctx.userId);

    const polar = getPolarClient();
    if (polar && sub?.polarCustomerId) {
      const { returnUrl } = buildPolarBillingUrls();
      const session = await polar.customerSessions.create({
        customer_id: sub.polarCustomerId,
        return_url: returnUrl,
      });
      return NextResponse.json({ url: session.customer_portal_url });
    }

    const stripe = getStripeClient();
    if (!stripe) {
      if (polar) {
        return NextResponse.json(
          { error: 'No Polar customer record exists yet for this account.' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          error:
            'Customer Portal requires POLAR_ACCESS_TOKEN or STRIPE_SECRET_KEY in .env.local.',
        },
        { status: 503 }
      );
    }

    if (!sub?.stripeCustomerId) {
      return NextResponse.json(
        { error: 'No customer billing record exists yet for this account.' },
        { status: 400 }
      );
    }

    const { returnUrl } = buildBillingUrls();
    const portal = await stripe.billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: returnUrl,
    });

    return NextResponse.json({ url: portal.url });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to create billing portal session.' }, { status: 500 });
  }
}
