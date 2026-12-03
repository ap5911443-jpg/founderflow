import crypto from 'node:crypto';
import { isSupabaseConfigured } from '@/lib/config';
import { getLocalDb } from '@/lib/db/local-sqlite';
import {
  mapLaunchPlatform,
  mapMarketingGuide,
  mapProfile,
  mapResource,
  mapSubscription,
} from '@/lib/db/mappers';
import { PLAN_CONFIGS } from '@/lib/entitlements';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type {
  LaunchPlatform,
  MarketingGuide,
  ResourceItem,
  UserProfile,
  UserRole,
  UserSubscription,
} from '@/types/domain';

export interface AdminOverviewMetrics {
  totalUsers: number;
  activeSubscriptions: number;
  starterSubscribers: number;
  proSubscribers: number;
  canceledSubscriptions: number;
  estimatedMrrCents: number;
  recentSignupsCount: number;
  users: (UserProfile & { subscription: UserSubscription | null })[];
}

export async function getAdminOverview(): Promise<AdminOverviewMetrics> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  let profiles: UserProfile[] = [];
  let subscriptions: UserSubscription[] = [];

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required for admin panel.');
    const [{ data: pRows }, { data: sRows }] = await Promise.all([
      admin.from('profiles').select('*').order('created_at', { ascending: false }),
      admin.from('subscriptions').select('*'),
    ]);
    profiles = (pRows || []).map(mapProfile);
    subscriptions = (sRows || []).map(mapSubscription);
  } else {
    const db = getLocalDb();
    const pRows = db.prepare('SELECT * FROM profiles ORDER BY created_at DESC').all() as Record<string, unknown>[];
    const sRows = db.prepare('SELECT * FROM subscriptions').all() as Record<string, unknown>[];
    profiles = pRows.map(mapProfile);
    subscriptions = sRows.map(mapSubscription);
  }

  const subByUser = new Map<string, UserSubscription>();
  for (const sub of subscriptions) {
    subByUser.set(sub.userId, sub);
  }

  let activeSubscriptions = 0;
  let starterSubscribers = 0;
  let proSubscribers = 0;
  let canceledSubscriptions = 0;
  let estimatedMrrCents = 0;

  for (const sub of subscriptions) {
    const isActive = sub.status === 'active' || sub.status === 'trialing';
    if (sub.status === 'canceled') {
      canceledSubscriptions += 1;
    }
    if (isActive && sub.plan === 'starter') {
      activeSubscriptions += 1;
      starterSubscribers += 1;
      estimatedMrrCents +=
        sub.billingInterval === 'year'
          ? Math.round(PLAN_CONFIGS.starter.annualPriceCents / 12)
          : PLAN_CONFIGS.starter.monthlyPriceCents;
    } else if (isActive && sub.plan === 'pro') {
      activeSubscriptions += 1;
      proSubscribers += 1;
      estimatedMrrCents +=
        sub.billingInterval === 'year'
          ? Math.round(PLAN_CONFIGS.pro.annualPriceCents / 12)
          : PLAN_CONFIGS.pro.monthlyPriceCents;
    }
  }

  const recentSignupsCount = profiles.filter((p) => p.createdAt >= sevenDaysAgo).length;

  return {
    totalUsers: profiles.length,
    activeSubscriptions,
    starterSubscribers,
    proSubscribers,
    canceledSubscriptions,
    estimatedMrrCents,
    recentSignupsCount,
    users: profiles.map((p) => ({
      ...p,
      subscription: subByUser.get(p.id) || null,
    })),
  };
}

export async function adminUpdateUserRole(targetUserId: string, role: UserRole): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required.');
    const { error } = await admin
      .from('profiles')
      .update({ role, updated_at: now })
      .eq('id', targetUserId);
    if (error) throw error;
    return;
  }
  const db = getLocalDb();
  db.prepare('UPDATE profiles SET role = ?, updated_at = ? WHERE id = ?').run(role, now, targetUserId);
}

export async function adminCreateLaunchPlatform(
  input: Omit<LaunchPlatform, 'id' | 'sortOrder'>
): Promise<LaunchPlatform> {
  const id = `lp-${crypto.randomUUID().slice(0, 8)}`;
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required.');
    const { data, error } = await admin
      .from('launch_platforms')
      .insert({
        id,
        slug: input.slug,
        name: input.name,
        logo_key: input.logoKey,
        description: input.description,
        website_url: input.websiteUrl,
        submission_url: input.submissionUrl,
        category: input.category,
        pricing_type: input.pricingType,
        pricing_detail: input.pricingDetail,
        submission_requirements: input.submissionRequirements,
        difficulty: input.difficulty,
        is_verified_policy: input.isVerifiedPolicy,
        verification_note: input.verificationNote,
        sort_order: 99,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapLaunchPlatform(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO launch_platforms (id, slug, name, logo_key, description, website_url, submission_url, category, pricing_type, pricing_detail, submission_requirements, difficulty, is_verified_policy, verification_note, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 99)`
  ).run(
    id,
    input.slug,
    input.name,
    input.logoKey,
    input.description,
    input.websiteUrl,
    input.submissionUrl,
    input.category,
    input.pricingType,
    input.pricingDetail,
    input.submissionRequirements,
    input.difficulty,
    input.isVerifiedPolicy ? 1 : 0,
    input.verificationNote
  );
  const row = db.prepare('SELECT * FROM launch_platforms WHERE id = ?').get(id) as Record<string, unknown>;
  return mapLaunchPlatform(row);
}

export async function adminDeleteLaunchPlatform(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required.');
    await admin.from('launch_platforms').delete().eq('id', id);
    return;
  }
  const db = getLocalDb();
  db.prepare('DELETE FROM launch_platforms WHERE id = ?').run(id);
}

export async function adminCreateMarketingGuide(
  input: Omit<MarketingGuide, 'id'>
): Promise<MarketingGuide> {
  const id = `mg-${crypto.randomUUID().slice(0, 8)}`;
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required.');
    const { data, error } = await admin
      .from('marketing_guides')
      .insert({
        id,
        slug: input.slug,
        channel_name: input.channelName,
        category: input.category,
        overview: input.overview,
        who_should_use: input.whoShouldUse,
        why_it_works: input.whyItWorks,
        steps: input.steps,
        estimated_cost: input.estimatedCost,
        difficulty: input.difficulty,
        examples: input.examples,
        templates: input.templates,
        recommended_tools: input.recommendedTools,
        useful_links: input.usefulLinks,
        common_mistakes: input.commonMistakes,
        performance_metrics: input.performanceMetrics,
        tier_required: input.tierRequired,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapMarketingGuide(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO marketing_guides (id, slug, channel_name, category, overview, who_should_use, why_it_works, steps, estimated_cost, difficulty, examples, templates, recommended_tools, useful_links, common_mistakes, performance_metrics, tier_required)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.slug,
    input.channelName,
    input.category,
    input.overview,
    input.whoShouldUse,
    input.whyItWorks,
    JSON.stringify(input.steps),
    input.estimatedCost,
    input.difficulty,
    JSON.stringify(input.examples),
    JSON.stringify(input.templates),
    JSON.stringify(input.recommendedTools),
    JSON.stringify(input.usefulLinks),
    JSON.stringify(input.commonMistakes),
    JSON.stringify(input.performanceMetrics),
    input.tierRequired
  );
  const row = db.prepare('SELECT * FROM marketing_guides WHERE id = ?').get(id) as Record<string, unknown>;
  return mapMarketingGuide(row);
}

export async function adminCreateResource(
  input: Omit<ResourceItem, 'id' | 'createdAt'>
): Promise<ResourceItem> {
  const id = `res-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required.');
    const { data, error } = await admin
      .from('resources')
      .insert({
        id,
        title: input.title,
        description: input.description,
        category: input.category,
        url: input.url,
        resource_type: input.resourceType,
        tier_required: input.tierRequired,
        created_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapResource(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO resources (id, title, description, category, url, resource_type, tier_required, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, input.title, input.description, input.category, input.url, input.resourceType, input.tierRequired, now);
  const row = db.prepare('SELECT * FROM resources WHERE id = ?').get(id) as Record<string, unknown>;
  return mapResource(row);
}

export async function adminDeleteResource(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required.');
    await admin.from('resources').delete().eq('id', id);
    return;
  }
  const db = getLocalDb();
  db.prepare('DELETE FROM resources WHERE id = ?').run(id);
}
