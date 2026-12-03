import Stripe from 'stripe';
import { getAppUrl } from '@/lib/config';
import type { BillingInterval, SubscriptionPlan, SubscriptionStatus } from '@/types/domain';

let stripeInstance: Stripe | null = null;

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!stripeInstance) {
    stripeInstance = new Stripe(key);
  }
  return stripeInstance;
}

export function getStripePriceId(
  plan: Exclude<SubscriptionPlan, 'free'>,
  interval: BillingInterval
): string | null {
  if (plan === 'starter' && interval === 'month') {
    return process.env.STRIPE_PRICE_STARTER_MONTHLY || null;
  }
  if (plan === 'starter' && interval === 'year') {
    return process.env.STRIPE_PRICE_STARTER_ANNUAL || null;
  }
  if (plan === 'pro' && interval === 'month') {
    return process.env.STRIPE_PRICE_PRO_MONTHLY || null;
  }
  if (plan === 'pro' && interval === 'year') {
    return process.env.STRIPE_PRICE_PRO_ANNUAL || null;
  }
  return null;
}

export function resolvePlanFromStripePriceId(priceId: string | undefined): {
  plan: SubscriptionPlan;
  interval: BillingInterval;
} {
  if (!priceId) return { plan: 'starter', interval: 'month' };
  if (priceId === process.env.STRIPE_PRICE_STARTER_MONTHLY) {
    return { plan: 'starter', interval: 'month' };
  }
  if (priceId === process.env.STRIPE_PRICE_STARTER_ANNUAL) {
    return { plan: 'starter', interval: 'year' };
  }
  if (priceId === process.env.STRIPE_PRICE_PRO_MONTHLY) {
    return { plan: 'pro', interval: 'month' };
  }
  if (priceId === process.env.STRIPE_PRICE_PRO_ANNUAL) {
    return { plan: 'pro', interval: 'year' };
  }
  return { plan: 'starter', interval: 'month' };
}

export function mapStripeStatus(status: string): SubscriptionStatus {
  switch (status) {
    case 'active':
      return 'active';
    case 'trialing':
      return 'trialing';
    case 'past_due':
    case 'unpaid':
      return 'past_due';
    case 'canceled':
    case 'incomplete_expired':
      return 'canceled';
    default:
      return 'inactive';
  }
}

export function buildBillingUrls() {
  const base = getAppUrl();
  return {
    successUrl: `${base}/dashboard/billing?checkout=success`,
    cancelUrl: `${base}/dashboard/billing?checkout=canceled`,
    returnUrl: `${base}/dashboard/billing`,
  };
}
