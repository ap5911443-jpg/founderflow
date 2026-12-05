export type UserRole = 'founder' | 'admin';

export type SubscriptionPlan = 'free' | 'starter' | 'pro';
export type BillingInterval = 'month' | 'year';
export type SubscriptionStatus = 'inactive' | 'trialing' | 'active' | 'past_due' | 'canceled' | 'paused';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'not_started' | 'in_progress' | 'completed' | 'blocked';

export type LaunchSubmissionStatus = 'not_submitted' | 'preparing' | 'submitted' | 'featured' | 'skipped';
export type ExperimentStatus = 'planned' | 'running' | 'completed' | 'paused';
export type LeadStatus = 'lead' | 'contacted' | 'replied' | 'demo_booked' | 'converted' | 'lost';
export type ContentPlatform = 'x' | 'linkedin' | 'reddit' | 'instagram' | 'youtube' | 'blog';
export type ContentStatus = 'idea' | 'draft' | 'scheduled' | 'published';
export type RetentionCategory = 'onboarding' | 'activation' | 'churn_prevention' | 'expansion';
export type RetentionStatus = 'planned' | 'active' | 'completed';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  onboardingCompleted: boolean;
  notificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StartupProfile {
  id: string;
  userId: string;
  name: string;
  websiteUrl: string;
  description: string;
  category: string;
  stage: string;
  goals: string[];
  marketingExperience: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSubscription {
  id: string;
  userId: string;
  plan: SubscriptionPlan;
  billingInterval: BillingInterval;
  status: SubscriptionStatus;
  paymentProvider?: 'polar' | 'stripe' | 'sandbox' | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  polarCustomerId?: string | null;
  polarSubscriptionId?: string | null;
  polarProductId?: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BillingEvent {
  id: string;
  userId: string;
  stripeEventId: string;
  eventType: string;
  plan: string | null;
  amountCents: number;
  currency: string;
  status: string;
  invoiceUrl: string | null;
  createdAt: string;
}

export interface RoadmapPhase {
  phaseNumber: number;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  expectedOutcome: string;
  accentColor: string;
}

export interface ExternalResourceLink {
  label: string;
  url: string;
}

export interface MasterTask {
  id: string;
  phaseNumber: number;
  title: string;
  explanation: string;
  whyItMatters: string;
  steps: string[];
  recommendedTools: string[];
  externalResources: ExternalResourceLink[];
  priority: TaskPriority;
  estimatedMinutes: number;
  dependencies: string[];
  completionCriteria: string;
  isOptional: boolean;
  sortOrder: number;
}

export interface UserTask {
  id: string;
  userId: string;
  startupId: string | null;
  masterTaskId: string | null;
  phaseNumber: number;
  title: string;
  explanation: string;
  whyItMatters: string;
  steps: string[];
  recommendedTools: string[];
  externalResources: ExternalResourceLink[];
  priority: TaskPriority;
  estimatedMinutes: number;
  status: TaskStatus;
  dueDate: string | null;
  dependencies: string[];
  completionCriteria: string;
  isOptional: boolean;
  isCustom: boolean;
  notes: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LaunchPlatform {
  id: string;
  slug: string;
  name: string;
  logoKey: string;
  description: string;
  websiteUrl: string;
  submissionUrl: string;
  category: string;
  pricingType: 'free' | 'paid' | 'freemium';
  pricingDetail: string;
  submissionRequirements: string;
  difficulty: 'easy' | 'medium' | 'hard';
  isVerifiedPolicy: boolean;
  verificationNote: string;
  sortOrder: number;
}

export interface LaunchSubmissionRecord {
  date: string;
  status: LaunchSubmissionStatus;
  note: string;
}

export interface UserLaunchSubmission {
  id: string;
  userId: string;
  platformId: string;
  status: LaunchSubmissionStatus;
  isFavorite: boolean;
  personalNotes: string;
  submittedAt: string | null;
  history: LaunchSubmissionRecord[];
  updatedAt: string;
}

export type LaunchPricingModel = 'free' | 'freemium' | 'paid' | 'open_source';

export interface LaunchKit {
  id: string;
  userId: string;
  startupId: string | null;
  productName: string;
  websiteUrl: string;
  tagline: string;
  description: string;
  category: string;
  pricingModel: LaunchPricingModel;
  features: string[];
  logoUrl: string;
  imageUrls: string[];
  videoUrl: string;
  makerName: string;
  makerEmail: string;
  twitterHandle: string;
  webhookUrl: string;
  lastBlastAt: string | null;
  updatedAt: string;
}

export interface DirectoryLaunchPacket {
  platformId: string;
  platformSlug: string;
  platformName: string;
  category: string;
  submissionUrl: string;
  trackedUrl: string;
  headlineTitle: string;
  tagline: string;
  shortPitch: string;
  fullBody: string;
  features: string[];
  logoUrl: string;
  imageUrls: string[];
  videoUrl: string;
  dispatchMode: 'portal_packet' | 'webhook_dispatched';
  dispatchStatus: 'ready' | 'submitted' | 'webhook_sent' | 'webhook_failed';
  statusNote: string;
}

export interface MarketingGuide {
  id: string;
  slug: string;
  channelName: string;
  category: string;
  overview: string;
  whoShouldUse: string;
  whyItWorks: string;
  steps: string[];
  estimatedCost: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  examples: string[];
  templates: { title: string; body: string }[];
  recommendedTools: string[];
  usefulLinks: ExternalResourceLink[];
  commonMistakes: string[];
  performanceMetrics: string[];
  tierRequired: 'starter' | 'pro';
  freeTools?: string[];
  paidTools?: string[];
  sevenDayPlan?: string[];
  creativeCampaignIdea?: string;
  importantNote?: string;
}

export interface MarketingExperiment {
  id: string;
  userId: string;
  startupId: string | null;
  title: string;
  channel: string;
  objective: string;
  hypothesis: string;
  budgetCents: number;
  startDate: string | null;
  endDate: string | null;
  visitors: number;
  signups: number;
  activatedUsers: number;
  payingCustomers: number;
  status: ExperimentStatus;
  resultSummary: string;
  lessonsLearned: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmLead {
  id: string;
  userId: string;
  startupId: string | null;
  name: string;
  company: string;
  website: string;
  contactSource: string;
  email: string;
  socialProfile: string;
  contactDate: string | null;
  followUpDate: string | null;
  status: LeadStatus;
  demoBooked: boolean;
  converted: boolean;
  revenueCents: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentItem {
  id: string;
  userId: string;
  startupId: string | null;
  title: string;
  platform: ContentPlatform;
  format: string;
  draft: string;
  publishDate: string | null;
  status: ContentStatus;
  campaign: string;
  performanceNotes: string;
  impressions: number;
  clicks: number;
  conversions: number;
  createdAt: string;
  updatedAt: string;
}

export interface Competitor {
  id: string;
  userId: string;
  startupId: string | null;
  name: string;
  website: string;
  category: string;
  pricing: string;
  features: string[];
  positioning: string;
  strengths: string[];
  weaknesses: string[];
  marketingChannels: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSnapshot {
  id: string;
  userId: string;
  startupId: string | null;
  recordedDate: string;
  sourceLabel: string;
  totalCustomers: number;
  activeUsers: number;
  newSignups: number;
  mrrCents: number;
  churnRate: number;
  cacCents: number;
  ltvCents: number;
  conversionRate: number;
  retentionRate: number;
  notes: string;
  createdAt: string;
}

export interface RetentionAction {
  id: string;
  userId: string;
  startupId: string | null;
  title: string;
  category: RetentionCategory;
  triggerCondition: string;
  actionPlan: string;
  status: RetentionStatus;
  impactNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
  resourceType: string;
  tierRequired: 'starter' | 'pro';
  createdAt: string;
}

export type IntegrationProvider =
  | 'stripe'
  | 'polar'
  | 'posthog'
  | 'ga4'
  | 'resend'
  | 'intercom';

export type IntegrationScope = 'analytics' | 'retention' | 'both';

export interface ToolIntegration {
  id: string;
  userId: string;
  startupId: string | null;
  provider: IntegrationProvider;
  scope: IntegrationScope;
  label: string;
  credentials: Record<string, string>;
  status: 'connected' | 'error';
  lastSyncedAt: string | null;
  lastSyncSummary: string;
  createdAt: string;
  updatedAt: string;
}

export interface ToolIntegrationPublic {
  id: string;
  provider: IntegrationProvider;
  scope: IntegrationScope;
  label: string;
  maskedFields: Record<string, string>;
  status: 'connected' | 'error';
  lastSyncedAt: string | null;
  lastSyncSummary: string;
  createdAt: string;
  updatedAt: string;
}
