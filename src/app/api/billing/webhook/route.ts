import { NextResponse } from 'next/server';
import { getStripeClient } from '@/lib/stripe/stripe-service';
import { processStripeWebhookEvent } from '@/lib/stripe/webhook-processor';

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = getStripeClient();

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: 'Stripe webhook secret or API key is not configured.' },
      { status: 503 }
    );
  }

  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header.' }, { status: 400 });
  }

  const rawBody = await req.text();

  try {
    const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    await processStripeWebhookEvent(event);
    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid webhook signature.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
