import type { SubscriptionPlan, UserSubscription } from '@/types/domain';

export type FeatureKey =
  | 'roadmap_core'
  | 'checklist_core'
  | 'launch_directory'
  | 'playbook_starter'
  | 'content_calendar_basic'
  | 'crm_basic'
  | 'dashboard_overview'
  | 'resources_essential'
  | 'playbook_advanced'
  | 'crm_advanced'
  | 'experiments_unlimited'
  | 'competitor_tracker'
  | 'analytics_advanced'
  | 'retention_tools'
  | 'resources_pro';

export interface PlanConfig {
  id: Exclude<SubscriptionPlan, 'free'>;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  monthlyPriceCents: number;
  annualPriceCents: number;
  recommended?: boolean;
  badge?: string;
  features: string[];
}

export const PLAN_CONFIGS: Record<'starter' | 'pro', PlanConfig> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    tagline: 'For first-time founders launching their SaaS.',
    monthlyPrice: 5.99,
    annualPrice: 59.99,
    monthlyPriceCents: 599,
    annualPriceCents: 5999,
    features: [
      'Full 14-phase startup roadmap',
      'Core chronological checklists',
      '1-Click Multi-Directory Launch Kit across 15+ directories',
      'Core marketing playbooks',
      'Basic content calendar (up to 15 items)',
      'Basic customer lead tracker (up to 25 leads)',
      'Founder progress dashboard',
      'Essential startup templates & resources',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    tagline: 'For founders actively growing revenue & acquisition.',
    monthlyPrice: 14.99,
    annualPrice: 149.99,
    monthlyPriceCents: 1499,
    annualPriceCents: 14999,
    recommended: true,
    badge: 'Recommended',
    features: [
      'Everything in Starter',
      'All 17 advanced marketing playbooks & templates',
      'Unlimited Customer Acquisition CRM & revenue tracking',
      'Unlimited marketing experiments & CAC analytics',
      'Competitor research & side-by-side comparison',
      'Advanced SaaS analytics (MRR, ARR, Churn, LTV)',
      'Customer retention playbooks & churn alerts',
      'Unlimited content calendar & campaign tracking',
      'Premium templates, calculators & advanced resources',
    ],
  },
};

export const STARTER_LIMITS = {
  maxExperiments: 3,
  maxCrmLeads: 25,
  maxContentItems: 15,
};

const FEATURE_REQUIRED_PLAN: Record<FeatureKey, 'starter' | 'pro'> = {
  roadmap_core: 'starter',
  checklist_core: 'starter',
  launch_directory: 'starter',
  playbook_starter: 'starter',
  content_calendar_basic: 'starter',
  crm_basic: 'starter',
  dashboard_overview: 'starter',
  resources_essential: 'starter',
  playbook_advanced: 'pro',
  crm_advanced: 'pro',
  experiments_unlimited: 'pro',
  competitor_tracker: 'pro',
  analytics_advanced: 'pro',
  retention_tools: 'pro',
  resources_pro: 'pro',
};

export function isSubscriptionEntitled(subscription: Pick<UserSubscription, 'plan' | 'status'> | null | undefined): boolean {
  if (!subscription) return false;
  if (subscription.plan === 'free') return false;
  return subscription.status === 'active' || subscription.status === 'trialing';
}

export function getEffectivePlan(subscription: Pick<UserSubscription, 'plan' | 'status'> | null | undefined): SubscriptionPlan {
  if (!isSubscriptionEntitled(subscription)) {
    return 'free';
  }
  return subscription!.plan;
}

export function hasFeatureAccess(
  subscription: Pick<UserSubscription, 'plan' | 'status'> | null | undefined,
  feature: FeatureKey
): boolean {
  const effective = getEffectivePlan(subscription);
  if (effective === 'free') return false;
  const required = FEATURE_REQUIRED_PLAN[feature];
  if (required === 'starter') {
    return effective === 'starter' || effective === 'pro';
  }
  return effective === 'pro';
}

export function getRequiredPlanForFeature(feature: FeatureKey): 'starter' | 'pro' {
  return FEATURE_REQUIRED_PLAN[feature];
}
