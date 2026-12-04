import type { webhooks } from '@polar-sh/sdk/2026-10';
import { captureServerEvent } from '@/lib/analytics/posthog-server';
import {
  claimWebhookEventIdempotency,
  completeWebhookEventIdempotency,
  findUserIdForPolarWebhook,
  getUserSubscription,
  recordBillingEvent,
  upsertSubscriptionFromServer,
} from '@/lib/db/repository';
import {
  mapPolarSubscriptionStatus,
  resolvePlanFromPolarProduct,
  toIsoStringOrNull,
} from '@/lib/polar/polar-service';

export const SUPPORTED_POLAR_WEBHOOK_EVENTS = new Set([
  'subscription.created',
  'subscription.active',
  'subscription.updated',
  'subscription.canceled',
  'subscription.revoked',
  'subscription.past_due',
  'subscription.uncanceled',
  'subscription.resumed',
  'subscription.paused',
  'subscription.cycled',
  'order.paid',
  'order.refunded',
] as const);

export interface PolarWebhookProcessResult {
  status: 'processed' | 'duplicate' | 'ignored';
  eventType: string;
  webhookId: string;
  userId?: string;
  reason?: string;
}

type WebhookPayload = webhooks.WebhookPayload;

function readStringMetadata(
  metadata: Record<string, unknown> | null | undefined,
  keys: string[]
): string | null {
  if (!metadata) return null;
  for (const key of keys) {
    const value = metadata[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

function getIdempotencyKey(event: WebhookPayload, webhookId?: string | null): string {
  const trimmed = webhookId?.trim();
  if (trimmed) return trimmed;
  const dataId =
    typeof (event.data as { id?: unknown } | undefined)?.id === 'string'
      ? (event.data as { id: string }).id
      : 'unknown';
  return `${event.type}:${dataId}:${event.timestamp}`;
}

async function handleSubscriptionEvent(
  event: Extract<
    WebhookPayload,
    {
      type:
        | 'subscription.created'
        | 'subscription.active'
        | 'subscription.updated'
        | 'subscription.canceled'
        | 'subscription.revoked'
        | 'subscription.past_due'
        | 'subscription.uncanceled'
        | 'subscription.resumed'
        | 'subscription.paused'
        | 'subscription.cycled';
    }
  >,
  idempotencyKey: string
): Promise<{ userId?: string; ignoredReason?: string }> {
  const sub = event.data;
  const customer = sub.customer as
    | {
        id?: string | null;
        external_id?: string | null;
        email?: string | null;
        metadata?: Record<string, unknown> | null;
      }
    | null
    | undefined;
  const product = sub.product as
    | { id?: string | null; name?: string | null; metadata?: Record<string, unknown> | null }
    | null
    | undefined;

  const userIdHint =
    readStringMetadata(sub.metadata, ['userId', 'user_id', 'supabaseUserId']) ||
    (typeof customer?.external_id === 'string' && customer.external_id.trim()
      ? customer.external_id.trim()
      : null) ||
    readStringMetadata(customer?.metadata, ['userId', 'user_id']);

  const polarCustomerId = sub.customer_id || customer?.id || null;
  const polarSubscriptionId = sub.id;

  const userId = await findUserIdForPolarWebhook({
    userIdHint,
    emailHint: customer?.email ?? null,
    polarCustomerId,
    polarSubscriptionId,
  });

  if (!userId) {
    console.warn(
      `[polar-webhook] Unable to match user for ${event.type} (subscription=${polarSubscriptionId}, customer=${polarCustomerId})`
    );
    return { ignoredReason: 'user_not_found' };
  }

  const { plan, billingInterval } = resolvePlanFromPolarProduct({
    productId: sub.product_id || product?.id || null,
    productName: product?.name ?? null,
    metadata: sub.metadata ?? product?.metadata ?? null,
    recurringInterval: sub.recurring_interval ?? null,
  });

  const status = mapPolarSubscriptionStatus(sub.status, event.type);

  const cancelAtPeriodEnd =
    event.type === 'subscription.uncanceled' || event.type === 'subscription.resumed'
      ? false
      : event.type === 'subscription.revoked'
        ? false
        : Boolean(sub.cancel_at_period_end);

  const currentPeriodEnd =
    event.type === 'subscription.revoked'
      ? toIsoStringOrNull(sub.ended_at ?? sub.current_period_end)
      : toIsoStringOrNull(sub.current_period_end);

  await upsertSubscriptionFromServer({
    userId,
    plan,
    billingInterval,
    status,
    paymentProvider: 'polar',
    polarCustomerId,
    polarSubscriptionId,
    polarProductId: sub.product_id || product?.id || null,
    currentPeriodEnd,
    cancelAtPeriodEnd,
  });

  await recordBillingEvent({
    userId,
    stripeEventId: `polar:${idempotencyKey}`,
    eventType: event.type,
    plan,
    amountCents: typeof sub.amount === 'number' ? sub.amount : 0,
    currency: sub.currency || 'usd',
    status,
  });

  await captureServerEvent({
    distinctId: userId,
    event: `polar_${event.type.replace('.', '_')}`,
    properties: {
      plan,
      billing_interval: billingInterval,
      status,
      amount_cents: typeof sub.amount === 'number' ? sub.amount : 0,
      currency: sub.currency || 'usd',
    },
  });

  return { userId };
}

async function handleOrderEvent(
  event: Extract<WebhookPayload, { type: 'order.paid' | 'order.refunded' }>,
  idempotencyKey: string
): Promise<{ userId?: string; ignoredReason?: string }> {
  const order = event.data as unknown as {
    id: string;
    status?: string | null;
    paid?: boolean;
    total_amount?: number;
    refunded_amount?: number;
    currency?: string | null;
    customer_id?: string | null;
    product_id?: string | null;
    subscription_id?: string | null;
    metadata?: Record<string, unknown> | null;
    customer?: {
      id?: string | null;
      external_id?: string | null;
      email?: string | null;
      metadata?: Record<string, unknown> | null;
    } | null;
    product?: {
      id?: string | null;
      name?: string | null;
      recurring_interval?: string | null;
      metadata?: Record<string, unknown> | null;
    } | null;
    subscription?: {
      current_period_end?: string | null;
      recurring_interval?: string | null;
      status?: string | null;
    } | null;
  };

  const userIdHint =
    readStringMetadata(order.metadata, ['userId', 'user_id', 'supabaseUserId']) ||
    (typeof order.customer?.external_id === 'string' && order.customer.external_id.trim()
      ? order.customer.external_id.trim()
      : null) ||
    readStringMetadata(order.customer?.metadata, ['userId', 'user_id']);

  const polarCustomerId = order.customer_id || order.customer?.id || null;
  const polarSubscriptionId = order.subscription_id ?? null;

  const userId = await findUserIdForPolarWebhook({
    userIdHint,
    emailHint: order.customer?.email ?? null,
    polarCustomerId,
    polarSubscriptionId,
  });

  if (!userId) {
    console.warn(
      `[polar-webhook] Unable to match user for ${event.type} (order=${order.id}, customer=${polarCustomerId})`
    );
    return { ignoredReason: 'user_not_found' };
  }

  const existingSub = await getUserSubscription(userId);
  const resolvedProduct = resolvePlanFromPolarProduct({
    productId: order.product_id || order.product?.id || existingSub?.polarProductId || null,
    productName: order.product?.name ?? null,
    metadata: order.metadata ?? order.product?.metadata ?? null,
    recurringInterval:
      order.subscription?.recurring_interval ?? order.product?.recurring_interval ?? null,
  });

  if (event.type === 'order.paid') {
    const planToPersist =
      existingSub &&
      existingSub.plan !== 'free' &&
      !order.product_id &&
      !readStringMetadata(order.metadata, ['plan'])
        ? existingSub.plan
        : resolvedProduct.plan;

    const intervalToPersist =
      existingSub &&
      !order.subscription?.recurring_interval &&
      !order.product?.recurring_interval &&
      !order.product_id
        ? existingSub.billingInterval
        : resolvedProduct.billingInterval;

    await upsertSubscriptionFromServer({
      userId,
      plan: planToPersist,
      billingInterval: intervalToPersist,
      status: 'active',
      paymentProvider: 'polar',
      polarCustomerId: polarCustomerId ?? existingSub?.polarCustomerId ?? null,
      polarSubscriptionId: polarSubscriptionId ?? existingSub?.polarSubscriptionId ?? null,
      polarProductId: order.product_id || order.product?.id || existingSub?.polarProductId || null,
      currentPeriodEnd:
        toIsoStringOrNull(order.subscription?.current_period_end) ??
        existingSub?.currentPeriodEnd ??
        null,
      cancelAtPeriodEnd: false,
    });

    await recordBillingEvent({
      userId,
      stripeEventId: `polar:${idempotencyKey}`,
      eventType: 'order.paid',
      plan: planToPersist,
      amountCents: typeof order.total_amount === 'number' ? order.total_amount : 0,
      currency: order.currency || 'usd',
      status: 'paid',
    });

    return { userId };
  }

  const totalAmount = typeof order.total_amount === 'number' ? order.total_amount : 0;
  const refundedAmount =
    typeof order.refunded_amount === 'number' ? order.refunded_amount : totalAmount;
  const isFullRefund =
    order.status === 'refunded' || (totalAmount > 0 && refundedAmount >= totalAmount);

  if (isFullRefund && existingSub) {
    const sameSubscription =
      !polarSubscriptionId ||
      !existingSub.polarSubscriptionId ||
      existingSub.polarSubscriptionId === polarSubscriptionId;

    if (sameSubscription) {
      await upsertSubscriptionFromServer({
        userId,
        plan: existingSub.plan,
        billingInterval: existingSub.billingInterval,
        status: 'canceled',
        paymentProvider: 'polar',
        polarCustomerId: polarCustomerId ?? existingSub.polarCustomerId ?? null,
        polarSubscriptionId: polarSubscriptionId ?? existingSub.polarSubscriptionId ?? null,
        polarProductId: order.product_id || existingSub.polarProductId || null,
        currentPeriodEnd: existingSub.currentPeriodEnd,
        cancelAtPeriodEnd: false,
      });
    }
  }

  await recordBillingEvent({
    userId,
    stripeEventId: `polar:${idempotencyKey}`,
    eventType: 'order.refunded',
    plan: existingSub?.plan ?? resolvedProduct.plan,
    amountCents: refundedAmount,
    currency: order.currency || 'usd',
    status: isFullRefund ? 'refunded' : 'partially_refunded',
  });

  return { userId };
}

export async function processPolarWebhookEvent(
  event: WebhookPayload,
  webhookId?: string | null
): Promise<PolarWebhookProcessResult> {
  const idempotencyKey = getIdempotencyKey(event, webhookId);

  if (!SUPPORTED_POLAR_WEBHOOK_EVENTS.has(event.type as never)) {
    return {
      status: 'ignored',
      eventType: event.type,
      webhookId: idempotencyKey,
      reason: 'unsupported_event_type',
    };
  }

  const claimResult = await claimWebhookEventIdempotency({
    provider: 'polar',
    webhookId: idempotencyKey,
    eventType: event.type,
    summary: {
      timestamp: event.timestamp,
      dataId: (event.data as { id?: unknown } | undefined)?.id ?? null,
    },
  });

  if (claimResult === 'duplicate') {
    return {
      status: 'duplicate',
      eventType: event.type,
      webhookId: idempotencyKey,
    };
  }

  try {
    let outcome: { userId?: string; ignoredReason?: string } = {};

    switch (event.type) {
      case 'subscription.created':
      case 'subscription.active':
      case 'subscription.updated':
      case 'subscription.canceled':
      case 'subscription.revoked':
      case 'subscription.past_due':
      case 'subscription.uncanceled':
      case 'subscription.resumed':
      case 'subscription.paused':
      case 'subscription.cycled':
        outcome = await handleSubscriptionEvent(event, idempotencyKey);
        break;

      case 'order.paid':
      case 'order.refunded':
        outcome = await handleOrderEvent(event, idempotencyKey);
        break;
    }

    await completeWebhookEventIdempotency('polar', idempotencyKey, 'processed');

    if (outcome.ignoredReason) {
      return {
        status: 'ignored',
        eventType: event.type,
        webhookId: idempotencyKey,
        reason: outcome.ignoredReason,
      };
    }

    return {
      status: 'processed',
      eventType: event.type,
      webhookId: idempotencyKey,
      userId: outcome.userId,
    };
  } catch (err) {
    await completeWebhookEventIdempotency('polar', idempotencyKey, 'failed');
    throw err;
  }
}
