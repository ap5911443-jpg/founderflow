import type {
  AnalyticsSnapshot,
  BillingEvent,
  Competitor,
  ContentItem,
  CrmLead,
  LaunchPlatform,
  MarketingExperiment,
  MarketingGuide,
  MasterTask,
  ResourceItem,
  RetentionAction,
  RoadmapPhase,
  StartupProfile,
  UserLaunchSubmission,
  UserProfile,
  UserSubscription,
  UserTask,
} from '@/types/domain';

export function parseJsonArray<T>(val: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(val)) return val as T[];
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function mapProfile(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    email: String(row.email || ''),
    fullName: String(row.full_name || ''),
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    role: row.role === 'admin' ? 'admin' : 'founder',
    onboardingCompleted: Boolean(row.onboarding_completed),
    notificationsEnabled: row.notifications_enabled === undefined ? true : Boolean(row.notifications_enabled),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapStartup(row: Record<string, unknown>): StartupProfile {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    name: String(row.name || ''),
    websiteUrl: String(row.website_url || ''),
    description: String(row.description || ''),
    category: String(row.category || 'AI SaaS'),
    stage: String(row.stage || 'Product development completed'),
    goals: parseJsonArray<string>(row.goals),
    marketingExperience: String(row.marketing_experience || 'Beginner'),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapSubscription(row: Record<string, unknown>): UserSubscription {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    plan: (row.plan as UserSubscription['plan']) || 'free',
    billingInterval: row.billing_interval === 'year' ? 'year' : 'month',
    status: (row.status as UserSubscription['status']) || 'inactive',
    paymentProvider: row.payment_provider ? (String(row.payment_provider) as UserSubscription['paymentProvider']) : null,
    stripeCustomerId: row.stripe_customer_id ? String(row.stripe_customer_id) : null,
    stripeSubscriptionId: row.stripe_subscription_id ? String(row.stripe_subscription_id) : null,
    polarCustomerId: row.polar_customer_id ? String(row.polar_customer_id) : null,
    polarSubscriptionId: row.polar_subscription_id ? String(row.polar_subscription_id) : null,
    polarProductId: row.polar_product_id ? String(row.polar_product_id) : null,
    currentPeriodEnd: row.current_period_end ? String(row.current_period_end) : null,
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapBillingEvent(row: Record<string, unknown>): BillingEvent {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    stripeEventId: String(row.stripe_event_id),
    eventType: String(row.event_type),
    plan: row.plan ? String(row.plan) : null,
    amountCents: Number(row.amount_cents || 0),
    currency: String(row.currency || 'usd'),
    status: String(row.status || 'succeeded'),
    invoiceUrl: row.invoice_url ? String(row.invoice_url) : null,
    createdAt: String(row.created_at || ''),
  };
}

export function mapPhase(row: Record<string, unknown>): RoadmapPhase {
  return {
    phaseNumber: Number(row.phase_number),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle),
    summary: String(row.summary),
    expectedOutcome: String(row.expected_outcome),
    accentColor: String(row.accent_color || '#8b5cf6'),
  };
}

export function mapMasterTask(row: Record<string, unknown>): MasterTask {
  return {
    id: String(row.id),
    phaseNumber: Number(row.phase_number),
    title: String(row.title),
    explanation: String(row.explanation || ''),
    whyItMatters: String(row.why_it_matters || ''),
    steps: parseJsonArray(row.steps),
    recommendedTools: parseJsonArray(row.recommended_tools),
    externalResources: parseJsonArray(row.external_resources),
    priority: (row.priority as MasterTask['priority']) || 'medium',
    estimatedMinutes: Number(row.estimated_minutes || 45),
    dependencies: parseJsonArray(row.dependencies),
    completionCriteria: String(row.completion_criteria || ''),
    isOptional: Boolean(row.is_optional),
    sortOrder: Number(row.sort_order || 0),
  };
}

export function mapUserTask(row: Record<string, unknown>): UserTask {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    masterTaskId: row.master_task_id ? String(row.master_task_id) : null,
    phaseNumber: Number(row.phase_number),
    title: String(row.title),
    explanation: String(row.explanation || ''),
    whyItMatters: String(row.why_it_matters || ''),
    steps: parseJsonArray(row.steps),
    recommendedTools: parseJsonArray(row.recommended_tools),
    externalResources: parseJsonArray(row.external_resources),
    priority: (row.priority as UserTask['priority']) || 'medium',
    estimatedMinutes: Number(row.estimated_minutes || 45),
    status: (row.status as UserTask['status']) || 'not_started',
    dueDate: row.due_date ? String(row.due_date) : null,
    dependencies: parseJsonArray(row.dependencies),
    completionCriteria: String(row.completion_criteria || ''),
    isOptional: Boolean(row.is_optional),
    isCustom: Boolean(row.is_custom),
    notes: String(row.notes || ''),
    completedAt: row.completed_at ? String(row.completed_at) : null,
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapLaunchPlatform(row: Record<string, unknown>): LaunchPlatform {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    logoKey: String(row.logo_key),
    description: String(row.description),
    websiteUrl: String(row.website_url),
    submissionUrl: String(row.submission_url),
    category: String(row.category),
    pricingType: (row.pricing_type as LaunchPlatform['pricingType']) || 'free',
    pricingDetail: String(row.pricing_detail || ''),
    submissionRequirements: String(row.submission_requirements || ''),
    difficulty: (row.difficulty as LaunchPlatform['difficulty']) || 'medium',
    isVerifiedPolicy: Boolean(row.is_verified_policy),
    verificationNote: String(row.verification_note || ''),
    sortOrder: Number(row.sort_order || 0),
  };
}

export function mapLaunchSubmission(row: Record<string, unknown>): UserLaunchSubmission {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    platformId: String(row.platform_id),
    status: (row.status as UserLaunchSubmission['status']) || 'not_submitted',
    isFavorite: Boolean(row.is_favorite),
    personalNotes: String(row.personal_notes || ''),
    submittedAt: row.submitted_at ? String(row.submitted_at) : null,
    history: parseJsonArray(row.history),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapMarketingGuide(row: Record<string, unknown>): MarketingGuide {
  return {
    id: String(row.id),
    slug: String(row.slug),
    channelName: String(row.channel_name),
    category: String(row.category),
    overview: String(row.overview),
    whoShouldUse: String(row.who_should_use),
    whyItWorks: String(row.why_it_works),
    steps: parseJsonArray(row.steps),
    estimatedCost: String(row.estimated_cost),
    difficulty: (row.difficulty as MarketingGuide['difficulty']) || 'beginner',
    examples: parseJsonArray(row.examples),
    templates: parseJsonArray(row.templates),
    recommendedTools: parseJsonArray(row.recommended_tools),
    usefulLinks: parseJsonArray(row.useful_links),
    commonMistakes: parseJsonArray(row.common_mistakes),
    performanceMetrics: parseJsonArray(row.performance_metrics),
    tierRequired: row.tier_required === 'pro' ? 'pro' : 'starter',
  };
}

export function mapExperiment(row: Record<string, unknown>): MarketingExperiment {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    title: String(row.title),
    channel: String(row.channel),
    objective: String(row.objective || ''),
    hypothesis: String(row.hypothesis || ''),
    budgetCents: Number(row.budget_cents || 0),
    startDate: row.start_date ? String(row.start_date) : null,
    endDate: row.end_date ? String(row.end_date) : null,
    visitors: Number(row.visitors || 0),
    signups: Number(row.signups || 0),
    activatedUsers: Number(row.activated_users || 0),
    payingCustomers: Number(row.paying_customers || 0),
    status: (row.status as MarketingExperiment['status']) || 'planned',
    resultSummary: String(row.result_summary || ''),
    lessonsLearned: String(row.lessons_learned || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapCrmLead(row: Record<string, unknown>): CrmLead {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    name: String(row.name),
    company: String(row.company || ''),
    website: String(row.website || ''),
    contactSource: String(row.contact_source || ''),
    email: String(row.email || ''),
    socialProfile: String(row.social_profile || ''),
    contactDate: row.contact_date ? String(row.contact_date) : null,
    followUpDate: row.follow_up_date ? String(row.follow_up_date) : null,
    status: (row.status as CrmLead['status']) || 'lead',
    demoBooked: Boolean(row.demo_booked),
    converted: Boolean(row.converted),
    revenueCents: Number(row.revenue_cents || 0),
    notes: String(row.notes || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapContentItem(row: Record<string, unknown>): ContentItem {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    title: String(row.title),
    platform: (row.platform as ContentItem['platform']) || 'x',
    format: String(row.format || 'Post'),
    draft: String(row.draft || ''),
    publishDate: row.publish_date ? String(row.publish_date) : null,
    status: (row.status as ContentItem['status']) || 'idea',
    campaign: String(row.campaign || ''),
    performanceNotes: String(row.performance_notes || ''),
    impressions: Number(row.impressions || 0),
    clicks: Number(row.clicks || 0),
    conversions: Number(row.conversions || 0),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapCompetitor(row: Record<string, unknown>): Competitor {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    name: String(row.name),
    website: String(row.website || ''),
    category: String(row.category || ''),
    pricing: String(row.pricing || ''),
    features: parseJsonArray(row.features),
    positioning: String(row.positioning || ''),
    strengths: parseJsonArray(row.strengths),
    weaknesses: parseJsonArray(row.weaknesses),
    marketingChannels: parseJsonArray(row.marketing_channels),
    notes: String(row.notes || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapAnalyticsSnapshot(row: Record<string, unknown>): AnalyticsSnapshot {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    recordedDate: String(row.recorded_date),
    sourceLabel: String(row.source_label || 'Manual entry'),
    totalCustomers: Number(row.total_customers || 0),
    activeUsers: Number(row.active_users || 0),
    newSignups: Number(row.new_signups || 0),
    mrrCents: Number(row.mrr_cents || 0),
    churnRate: Number(row.churn_rate || 0),
    cacCents: Number(row.cac_cents || 0),
    ltvCents: Number(row.ltv_cents || 0),
    conversionRate: Number(row.conversion_rate || 0),
    retentionRate: Number(row.retention_rate || 0),
    notes: String(row.notes || ''),
    createdAt: String(row.created_at || ''),
  };
}

export function mapRetentionAction(row: Record<string, unknown>): RetentionAction {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    title: String(row.title),
    category: (row.category as RetentionAction['category']) || 'onboarding',
    triggerCondition: String(row.trigger_condition || ''),
    actionPlan: String(row.action_plan || ''),
    status: (row.status as RetentionAction['status']) || 'planned',
    impactNotes: String(row.impact_notes || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function mapResource(row: Record<string, unknown>): ResourceItem {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    category: String(row.category),
    url: String(row.url || ''),
    resourceType: String(row.resource_type || 'Template'),
    tierRequired: row.tier_required === 'pro' ? 'pro' : 'starter',
    createdAt: String(row.created_at || ''),
  };
}
