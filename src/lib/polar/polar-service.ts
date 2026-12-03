import { createPolar } from '@polar-sh/sdk/2026-10';
import { getAppUrl } from '@/lib/config';
import type {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from '@/types/domain';

export function getPolarClient() {
  const accessToken = process.env.POLAR_ACCESS_TOKEN?.trim();
  if (!accessToken) return null;

  const environment =
    process.env.POLAR_ENVIRONMENT?.trim().toLowerCase() === 'sandbox'
      ? 'sandbox'
      : 'production';

  return createPolar({
    accessToken,
    environment,
  });
}

export function getPolarProductId(
  plan: Exclude<SubscriptionPlan, 'free'>,
  interval: BillingInterval
): string | null {
  if (plan === 'starter' && interval === 'month') {
    return process.env.POLAR_PRODUCT_STARTER_MONTHLY?.trim() || null;
  }
  if (plan === 'starter' && interval === 'year') {
    return process.env.POLAR_PRODUCT_STARTER_ANNUAL?.trim() || null;
  }
  if (plan === 'pro' && interval === 'month') {
    return process.env.POLAR_PRODUCT_PRO_MONTHLY?.trim() || null;
  }
  if (plan === 'pro' && interval === 'year') {
    return process.env.POLAR_PRODUCT_PRO_ANNUAL?.trim() || null;
  }
  return null;
}

export function buildPolarBillingUrls() {
  const appUrl = getAppUrl();
  return {
    successUrl: `${appUrl}/dashboard/billing?success=1&checkout_id={CHECKOUT_ID}`,
    returnUrl: `${appUrl}/dashboard/billing`,
  };
}

export function resolvePlanFromPolarProduct(input: {
  productId?: string | null;
  productName?: string | null;
  metadata?: Record<string, unknown> | null;
  recurringInterval?: string | null;
}): {
  plan: SubscriptionPlan;
  billingInterval: BillingInterval;
} {
  const starterMonthly = process.env.POLAR_PRODUCT_STARTER_MONTHLY?.trim();
  const starterAnnual = process.env.POLAR_PRODUCT_STARTER_ANNUAL?.trim();
  const proMonthly = process.env.POLAR_PRODUCT_PRO_MONTHLY?.trim();
  const proAnnual = process.env.POLAR_PRODUCT_PRO_ANNUAL?.trim();

  const productId = input.productId?.trim() || '';
  const metaPlan =
    typeof input.metadata?.plan === 'string'
      ? input.metadata.plan.trim().toLowerCase()
      : null;
  const metaInterval =
    typeof input.metadata?.billingInterval === 'string'
      ? input.metadata.billingInterval.trim().toLowerCase()
      : typeof input.metadata?.billing_interval === 'string'
        ? input.metadata.billing_interval.trim().toLowerCase()
        : null;

  let plan: SubscriptionPlan = 'starter';
  let billingInterval: BillingInterval =
    input.recurringInterval === 'year' ? 'year' : 'month';

  if (productId && proMonthly && productId === proMonthly) {
    plan = 'pro';
    billingInterval = 'month';
  } else if (productId && proAnnual && productId === proAnnual) {
    plan = 'pro';
    billingInterval = 'year';
  } else if (productId && starterMonthly && productId === starterMonthly) {
    plan = 'starter';
    billingInterval = 'month';
  } else if (productId && starterAnnual && productId === starterAnnual) {
    plan = 'starter';
    billingInterval = 'year';
  } else {
    if (metaPlan === 'pro' || metaPlan === 'starter' || metaPlan === 'free') {
      plan = metaPlan;
    } else if (input.productName?.toLowerCase().includes('pro')) {
      plan = 'pro';
    } else if (input.productName?.toLowerCase().includes('starter')) {
      plan = 'starter';
    }

    if (metaInterval === 'annual' || metaInterval === 'year') {
      billingInterval = 'year';
    } else if (metaInterval === 'monthly' || metaInterval === 'month') {
      billingInterval = 'month';
    }
  }

  return { plan, billingInterval };
}

export function mapPolarSubscriptionStatus(
  polarStatus?: string | null,
  eventType?: string
): SubscriptionStatus {
  if (eventType === 'subscription.revoked') return 'canceled';
  if (eventType === 'subscription.paused') return 'paused';
  if (eventType === 'subscription.past_due') return 'past_due';
  if (
    eventType === 'subscription.active' ||
    eventType === 'subscription.resumed' ||
    eventType === 'subscription.uncanceled'
  ) {
    return polarStatus === 'trialing' ? 'trialing' : 'active';
  }

  switch (polarStatus) {
    case 'active':
      return 'active';
    case 'trialing':
      return 'trialing';
    case 'past_due':
    case 'unpaid':
      return 'past_due';
    case 'paused':
      return 'paused';
    case 'canceled':
    case 'incomplete_expired':
    case 'trial_ended':
      return 'canceled';
    case 'incomplete':
    default:
      return 'inactive';
  }
}

export function toIsoStringOrNull(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  return null;
}
