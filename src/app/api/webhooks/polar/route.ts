import { NextResponse } from 'next/server';
import { webhooks } from '@polar-sh/sdk/2026-10';
import { processPolarWebhookEvent } from '@/lib/polar/webhook-processor';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const webhookSecret = process.env.POLAR_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: 'POLAR_WEBHOOK_SECRET is not configured.' },
      { status: 503 }
    );
  }

  const webhookId = req.headers.get('webhook-id');
  const webhookTimestamp = req.headers.get('webhook-timestamp');
  const webhookSignature = req.headers.get('webhook-signature');

  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return NextResponse.json(
      { error: 'Missing required Polar webhook signature headers.' },
      { status: 400 }
    );
  }

  const rawBody = await req.text();
  if (!rawBody) {
    return NextResponse.json({ error: 'Empty webhook payload.' }, { status: 400 });
  }

  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    headers[key] = value;
  });

  let event: webhooks.WebhookPayload;
  try {
    event = await webhooks.validateEvent(rawBody, headers, webhookSecret);
  } catch (err) {
    if (err instanceof webhooks.PolarWebhookUnknownTypeError) {
      return NextResponse.json(
        {
          received: true,
          status: 'ignored',
          reason: 'unknown_polar_event_type',
        },
        { status: 200 }
      );
    }

    if (err instanceof webhooks.PolarWebhookVerificationError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }

    const message =
      err instanceof Error ? err.message : 'Invalid Polar webhook signature.';
    return NextResponse.json({ error: message }, { status: 403 });
  }

  try {
    const result = await processPolarWebhookEvent(event, webhookId);
    return NextResponse.json({
      received: true,
      ...result,
    });
  } catch (err) {
    console.error('[polar-webhook] Processing failed:', err);
    return NextResponse.json(
      { error: 'Failed to process Polar webhook event.' },
      { status: 500 }
    );
  }
}
