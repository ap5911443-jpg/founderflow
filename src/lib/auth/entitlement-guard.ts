import { NextResponse } from 'next/server';
import { getUserSubscription } from '@/lib/db/repository';
import {
  getEffectivePlan,
  getRequiredPlanForFeature,
  hasFeatureAccess,
  type FeatureKey,
} from '@/lib/entitlements';
import type { SubscriptionPlan, UserSubscription } from '@/types/domain';

export class EntitlementError extends Error {
  status: number;
  requiredPlan: 'starter' | 'pro';
  constructor(message: string, requiredPlan: 'starter' | 'pro') {
    super(message);
    this.status = 403;
    this.requiredPlan = requiredPlan;
  }
}

export async function getSubscriptionAndPlan(userId: string): Promise<{
  subscription: UserSubscription | null;
  effectivePlan: SubscriptionPlan;
}> {
  const subscription = await getUserSubscription(userId);
  return {
    subscription,
    effectivePlan: getEffectivePlan(subscription),
  };
}

export async function requireFeatureEntitlement(
  userId: string,
  feature: FeatureKey,
  customMessage?: string
): Promise<{ subscription: UserSubscription | null; effectivePlan: SubscriptionPlan }> {
  const { subscription, effectivePlan } = await getSubscriptionAndPlan(userId);
  if (!hasFeatureAccess(subscription, feature)) {
    const requiredPlan = getRequiredPlanForFeature(feature);
    throw new EntitlementError(
      customMessage ||
        `This feature requires an active ${requiredPlan === 'pro' ? 'Pro' : 'Starter'} subscription.`,
      requiredPlan
    );
  }
  return { subscription, effectivePlan };
}

export function entitlementErrorResponse(err: EntitlementError) {
  return NextResponse.json(
    {
      error: err.message,
      upgradeRequired: true,
      requiredPlan: err.requiredPlan,
    },
    { status: err.status }
  );
}
