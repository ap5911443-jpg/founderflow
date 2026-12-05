import crypto from 'node:crypto';
import Stripe from 'stripe';
import { beforeEach, describe, expect, it } from 'vitest';
import { POST as polarWebhookPOST } from '@/app/api/webhooks/polar/route';
import {
  localAuthenticateUser,
  localCompletePasswordReset,
  localCreateEmailOtp,
  localCreatePasswordResetToken,
  localSignUpUser,
  localVerifyEmailOtp,
  localVerifyEmailToken,
  signSessionToken,
  verifySessionToken,
} from '@/lib/auth/session';
import { resetLocalDbForTests } from '@/lib/db/local-sqlite';
import {
  createCrmLead,
  createExperiment,
  createUserTask,
  deleteUserTask,
  getUserSubscription,
  listBillingEvents,
  listCrmLeads,
  listUserTasks,
  updateUserTask,
  upsertStartupAndSeedRoadmap,
  upsertSubscriptionFromServer,
} from '@/lib/db/repository';
import { getAdminOverview } from '@/lib/db/admin-repository';
import {
  deleteToolIntegration,
  listToolIntegrations,
  toPublicIntegration,
  upsertToolIntegration,
} from '@/lib/db/integrations-repository';
import {
  calcDeltaPct,
  fetchPostHogProductOverview,
  formatDurationSeconds,
} from '@/lib/analytics/posthog-overview';
import {
  buildDirectoryPackets,
  getLaunchKitByUserId,
  isSafeWebhookUrl,
  upsertLaunchKit,
} from '@/lib/db/launch-kit-repository';
import { LAUNCH_PLATFORMS } from '@/lib/seed-data';
import {
  getPlatformReadinessMap,
  listLaunchChecklistCompletedIds,
  setLaunchChecklistItemCompleted,
} from '@/lib/db/launch-checklist-repository';
import {
  LAUNCH_CHECKLIST_CATEGORIES,
  ULTIMATE_LAUNCH_CHECKLIST_ITEMS,
} from '@/lib/launch-checklist';
import { getEffectivePlan, hasFeatureAccess } from '@/lib/entitlements';
import { signUnsubscribeToken, verifyUnsubscribeToken } from '@/lib/email/mailer';
import { processStripeWebhookEvent } from '@/lib/stripe/webhook-processor';

describe('FounderFlow Core Platform Tests', () => {
  beforeEach(() => {
    process.env.FOUNDERFLOW_SQLITE_PATH = ':memory:';
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    resetLocalDbForTests();
  });

  it('handles signup, email verification, login, session signing, and password reset', () => {
    const { profile, verificationToken } = localSignUpUser({
      email: 'alice@saas.io',
      password: 'Password123!',
      fullName: 'Alice Founder',
    });

    expect(profile.email).toBe('alice@saas.io');
    expect(profile.role).toBe('admin'); // First user bootstrapped as admin in local dev
    expect(localVerifyEmailToken(verificationToken)).toBe(true);

    const auth = localAuthenticateUser('alice@saas.io', 'Password123!');
    expect(auth.emailVerified).toBe(true);

    expect(() => localAuthenticateUser('alice@saas.io', 'WrongPass')).toThrow();

    const token = signSessionToken({
      uid: profile.id,
      email: profile.email,
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const verifiedPayload = verifySessionToken(token);
    expect(verifiedPayload?.uid).toBe(profile.id);
    expect(verifySessionToken(`${token}tampered`)).toBeNull();

    const resetToken = localCreatePasswordResetToken('alice@saas.io');
    expect(resetToken).toBeTruthy();
    expect(localCompletePasswordReset(resetToken!, 'NewStrongPass99!')).toBe(true);
    expect(() => localAuthenticateUser('alice@saas.io', 'NewStrongPass99!')).not.toThrow();

    const otpCode = localCreateEmailOtp('otpfounder@founderflow.test');
    expect(otpCode).toMatch(/^\d{6}$/);
    expect(() => localVerifyEmailOtp('otpfounder@founderflow.test', '000000')).toThrow();
    const otpUser = localVerifyEmailOtp('otpfounder@founderflow.test', otpCode);
    expect(otpUser.email).toBe('otpfounder@founderflow.test');
    expect(otpUser.onboardingCompleted).toBe(false);
  });

  it('seeds 14-phase roadmap on onboarding, supports task creation/completion, and enforces user data isolation', async () => {
    const alice = localSignUpUser({
      email: 'alice@founderflow.test',
      password: 'Password123!',
      fullName: 'Alice',
    }).profile;

    const bob = localSignUpUser({
      email: 'bob@founderflow.test',
      password: 'Password123!',
      fullName: 'Bob',
    }).profile;

    expect(alice.role).toBe('admin');
    expect(bob.role).toBe('founder');

    const { startup, seededTasksCount } = await upsertStartupAndSeedRoadmap(alice.id, {
      name: 'PulseAI',
      websiteUrl: 'https://pulse.ai',
      description: 'AI analytics for SaaS founders.',
      category: 'AI SaaS',
      stage: 'Product development completed',
      goals: ['Get first 10 customers'],
      marketingExperience: 'Beginner',
    });

    expect(startup.name).toBe('PulseAI');
    expect(seededTasksCount).toBe(42);

    const customTask = await createUserTask(alice.id, {
      startupId: startup.id,
      phaseNumber: 1,
      title: 'Interview 5 target users',
      priority: 'high',
    });

    const completed = await updateUserTask(alice.id, customTask.id, { status: 'completed' });
    expect(completed?.status).toBe('completed');
    expect(completed?.completedAt).toBeTruthy();

    // User isolation: Bob cannot read, update, or delete Alice's tasks or CRM leads
    const bobTasks = await listUserTasks(bob.id);
    expect(bobTasks.length).toBe(0);
    expect(await updateUserTask(bob.id, customTask.id, { status: 'not_started' })).toBeNull();
    expect(await deleteUserTask(bob.id, customTask.id)).toBe(false);

    await createCrmLead(alice.id, {
      startupId: startup.id,
      name: 'Sam Buyer',
      company: 'Acme Inc',
      website: '',
      contactSource: 'Cold Email',
      email: 'sam@acme.io',
      socialProfile: '',
      contactDate: null,
      followUpDate: null,
      status: 'converted',
      demoBooked: true,
      converted: true,
      revenueCents: 9900,
      notes: 'Closed starter deal',
    });

    const bobLeads = await listCrmLeads(bob.id);
    expect(bobLeads.length).toBe(0);
  });

  it('enforces subscription entitlements and processes signed Stripe webhooks accurately', async () => {
    const user = localSignUpUser({
      email: 'billing@saas.io',
      password: 'Password123!',
      fullName: 'Billing Tester',
    }).profile;

    // Inactive free user has no Starter or Pro access
    let sub = await getUserSubscription(user.id);
    expect(getEffectivePlan(sub)).toBe('free');
    expect(hasFeatureAccess(sub, 'launch_directory')).toBe(false);
    expect(hasFeatureAccess(sub, 'competitor_tracker')).toBe(false);

    // Verify Stripe webhook signature construction & parsing
    const stripe = new Stripe('sk_test_mock_key_1234567890');
    const webhookSecret = 'whsec_test_secret_12345';
    const payload = JSON.stringify({
      id: 'evt_checkout_1',
      object: 'event',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_test_1',
          object: 'checkout.session',
          customer: 'cus_test_123',
          subscription: 'sub_test_123',
          amount_total: 2499,
          currency: 'usd',
          metadata: {
            userId: user.id,
            plan: 'pro',
            interval: 'month',
          },
        },
      },
    });

    const header = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: webhookSecret,
    });

    const verifiedEvent = stripe.webhooks.constructEvent(payload, header, webhookSecret);
    await processStripeWebhookEvent(verifiedEvent);

    sub = await getUserSubscription(user.id);
    expect(getEffectivePlan(sub)).toBe('pro');
    expect(hasFeatureAccess(sub, 'launch_directory')).toBe(true);
    expect(hasFeatureAccess(sub, 'competitor_tracker')).toBe(true);
    expect(hasFeatureAccess(sub, 'analytics_advanced')).toBe(true);

    // Downgrade to starter and check Pro gating
    await upsertSubscriptionFromServer({
      userId: user.id,
      plan: 'starter',
      billingInterval: 'month',
      status: 'active',
    });
    sub = await getUserSubscription(user.id);
    expect(getEffectivePlan(sub)).toBe('starter');
    expect(hasFeatureAccess(sub, 'launch_directory')).toBe(true);
    expect(hasFeatureAccess(sub, 'competitor_tracker')).toBe(false);

    // Simulate failed invoice webhook -> past_due revokes active entitlement
    const failedPayload = JSON.stringify({
      id: 'evt_fail_1',
      object: 'event',
      type: 'invoice.payment_failed',
      data: {
        object: {
          id: 'in_fail_1',
          object: 'invoice',
          customer: 'cus_test_123',
          amount_due: 999,
          currency: 'usd',
        },
      },
    });
    const failedHeader = stripe.webhooks.generateTestHeaderString({
      payload: failedPayload,
      secret: webhookSecret,
    });
    const failedEvt = stripe.webhooks.constructEvent(failedPayload, failedHeader, webhookSecret);
    // Attach stripeCustomerId so lookup matches
    await upsertSubscriptionFromServer({
      userId: user.id,
      plan: 'starter',
      billingInterval: 'month',
      status: 'active',
      stripeCustomerId: 'cus_test_123',
    });
    await processStripeWebhookEvent(failedEvt);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('past_due');
    expect(getEffectivePlan(sub)).toBe('free');
  });

  it('aggregates admin metrics accurately and stores experiments', async () => {
    const admin = localSignUpUser({
      email: 'admin@founderflow.test',
      password: 'Password123!',
      fullName: 'Admin',
    }).profile;
    const starterUser = localSignUpUser({
      email: 'starter@founderflow.test',
      password: 'Password123!',
      fullName: 'Starter User',
    }).profile;

    await upsertSubscriptionFromServer({
      userId: admin.id,
      plan: 'pro',
      billingInterval: 'month',
      status: 'active',
    });
    await upsertSubscriptionFromServer({
      userId: starterUser.id,
      plan: 'starter',
      billingInterval: 'month',
      status: 'active',
    });

    const exp = await createExperiment(starterUser.id, {
      startupId: null,
      title: 'Reddit r/SaaS breakdown',
      channel: 'Reddit',
      objective: 'Get 20 beta signups',
      hypothesis: 'Founder breakdown drives high-intent trials',
      budgetCents: 0,
      startDate: null,
      endDate: null,
      visitors: 240,
      signups: 18,
      activatedUsers: 11,
      payingCustomers: 3,
      status: 'completed',
      resultSummary: 'Strong organic traction',
      lessonsLearned: 'Include workflow GIF in comments',
    });
    expect(exp.payingCustomers).toBe(3);

    const overview = await getAdminOverview();
    expect(overview.totalUsers).toBe(2);
    expect(overview.activeSubscriptions).toBe(2);
    expect(overview.proSubscribers).toBe(1);
    expect(overview.starterSubscribers).toBe(1);
    expect(overview.estimatedMrrCents).toBe(1499 + 599);
  });

  it('verifies Polar webhook signatures, handles all 12 lifecycle events, enforces idempotency, and syncs entitlements', async () => {
    const polarSecret = 'whsec_cG9sYXJfdGVzdF9zZWNyZXRfa2V5XzEyMzQ1Njc4OTA=';
    process.env.POLAR_WEBHOOK_SECRET = polarSecret;
    process.env.POLAR_PRODUCT_STARTER_MONTHLY = 'prod_starter_mo';
    process.env.POLAR_PRODUCT_STARTER_ANNUAL = 'prod_starter_yr';
    process.env.POLAR_PRODUCT_PRO_MONTHLY = 'prod_pro_mo';

    const user = localSignUpUser({
      email: 'polarfounder@founderflow.test',
      password: 'Password123!',
      fullName: 'Polar Founder',
    }).profile;

    const signStandardWebhook = (
      webhookId: string,
      rawBody: string,
      secretValue = polarSecret,
      timestampSec = Math.floor(Date.now() / 1000)
    ) => {
      const signedContent = `${webhookId}.${timestampSec}.${rawBody}`;
      const base64Part = secretValue.startsWith('whsec_')
        ? Buffer.from(secretValue.slice('whsec_'.length), 'base64')
        : Buffer.from(secretValue, 'utf8');
      const sig = crypto
        .createHmac('sha256', base64Part)
        .update(signedContent)
        .digest('base64');

      return {
        'content-type': 'application/json',
        'webhook-id': webhookId,
        'webhook-timestamp': String(timestampSec),
        'webhook-signature': `v1,${sig}`,
      };
    };

    const sendSignedWebhook = async (
      webhookId: string,
      type: string,
      data: Record<string, unknown>
    ) => {
      const rawBody = JSON.stringify({
        type,
        timestamp: new Date().toISOString(),
        api_version: '2026-10',
        data,
      });
      const req = new Request('http://localhost:3000/api/webhooks/polar', {
        method: 'POST',
        headers: signStandardWebhook(webhookId, rawBody),
        body: rawBody,
      });
      return polarWebhookPOST(req);
    };

    // 1. Missing headers -> 400
    const missingHeadersRes = await polarWebhookPOST(
      new Request('http://localhost:3000/api/webhooks/polar', {
        method: 'POST',
        body: '{}',
      })
    );
    expect(missingHeadersRes.status).toBe(400);

    // 2. Invalid signature -> 403
    const badSigRes = await polarWebhookPOST(
      new Request('http://localhost:3000/api/webhooks/polar', {
        method: 'POST',
        headers: {
          'webhook-id': 'msg_bad_sig',
          'webhook-timestamp': String(Math.floor(Date.now() / 1000)),
          'webhook-signature': 'v1,invalid_signature_base64',
        },
        body: JSON.stringify({ type: 'subscription.created', data: {} }),
      })
    );
    expect(badSigRes.status).toBe(403);

    const baseSub = {
      id: 'polar_sub_1',
      status: 'trialing',
      recurring_interval: 'month',
      current_period_end: '2026-12-31T00:00:00.000Z',
      cancel_at_period_end: false,
      ended_at: null,
      customer_id: 'polar_cus_1',
      product_id: 'prod_starter_mo',
      amount: 599,
      currency: 'usd',
      metadata: { userId: user.id },
      customer: {
        id: 'polar_cus_1',
        external_id: user.id,
        email: user.email,
        metadata: {},
      },
      product: { id: 'prod_starter_mo', name: 'FounderFlow Starter', metadata: {} },
    };

    // subscription.created -> starter trialing
    let res = await sendSignedWebhook('msg_1_created', 'subscription.created', baseSub);
    expect(res.status).toBe(200);
    let sub = await getUserSubscription(user.id);
    expect(sub?.paymentProvider).toBe('polar');
    expect(sub?.status).toBe('trialing');
    expect(getEffectivePlan(sub)).toBe('starter');

    // Duplicate delivery with identical webhook-id -> duplicate, no duplicate billing event
    const dupRes = await sendSignedWebhook('msg_1_created', 'subscription.created', baseSub);
    expect(dupRes.status).toBe(200);
    const dupJson = (await dupRes.json()) as { received: boolean; status: string };
    expect(dupJson).toMatchObject({ received: true, status: 'duplicate' });
    expect((await listBillingEvents(user.id)).length).toBe(1);

    // subscription.active -> Pro monthly
    res = await sendSignedWebhook('msg_2_active', 'subscription.active', {
      ...baseSub,
      status: 'active',
      product_id: 'prod_pro_mo',
      amount: 1499,
      product: { id: 'prod_pro_mo', name: 'FounderFlow Pro', metadata: {} },
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('active');
    expect(getEffectivePlan(sub)).toBe('pro');
    expect(hasFeatureAccess(sub, 'competitor_tracker')).toBe(true);

    // subscription.paused -> paused revokes active paid entitlements
    res = await sendSignedWebhook('msg_3_paused', 'subscription.paused', {
      ...baseSub,
      status: 'paused',
      product_id: 'prod_pro_mo',
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('paused');
    expect(getEffectivePlan(sub)).toBe('free');
    expect(hasFeatureAccess(sub, 'competitor_tracker')).toBe(false);

    // subscription.resumed -> active Pro restored
    res = await sendSignedWebhook('msg_4_resumed', 'subscription.resumed', {
      ...baseSub,
      status: 'active',
      product_id: 'prod_pro_mo',
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('active');
    expect(getEffectivePlan(sub)).toBe('pro');

    // subscription.past_due -> past_due revokes paid entitlements
    res = await sendSignedWebhook('msg_5_past_due', 'subscription.past_due', {
      ...baseSub,
      status: 'past_due',
      product_id: 'prod_pro_mo',
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('past_due');
    expect(getEffectivePlan(sub)).toBe('free');

    // subscription.cycled -> renewal restores active Pro with new period end
    res = await sendSignedWebhook('msg_6_cycled', 'subscription.cycled', {
      ...baseSub,
      status: 'active',
      product_id: 'prod_pro_mo',
      current_period_end: '2027-01-31T00:00:00.000Z',
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('active');
    expect(sub?.currentPeriodEnd).toBe('2027-01-31T00:00:00.000Z');

    // subscription.updated -> switches to starter annual
    res = await sendSignedWebhook('msg_7_updated', 'subscription.updated', {
      ...baseSub,
      status: 'active',
      recurring_interval: 'year',
      product_id: 'prod_starter_yr',
      amount: 5999,
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.plan).toBe('starter');
    expect(sub?.billingInterval).toBe('year');

    // subscription.canceled -> period-end cancellation keeps access active until revocation
    res = await sendSignedWebhook('msg_8_canceled', 'subscription.canceled', {
      ...baseSub,
      status: 'active',
      product_id: 'prod_starter_yr',
      cancel_at_period_end: true,
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('active');
    expect(sub?.cancelAtPeriodEnd).toBe(true);

    // subscription.uncanceled -> clears cancelAtPeriodEnd
    res = await sendSignedWebhook('msg_9_uncanceled', 'subscription.uncanceled', {
      ...baseSub,
      status: 'active',
      product_id: 'prod_starter_yr',
      cancel_at_period_end: false,
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('active');
    expect(sub?.cancelAtPeriodEnd).toBe(false);

    // subscription.revoked -> immediately cancels access
    res = await sendSignedWebhook('msg_10_revoked', 'subscription.revoked', {
      ...baseSub,
      status: 'canceled',
      product_id: 'prod_starter_yr',
      ended_at: '2026-12-15T00:00:00.000Z',
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('canceled');
    expect(getEffectivePlan(sub)).toBe('free');

    // order.paid -> reactivates plan + logs order.paid billing event
    res = await sendSignedWebhook('msg_11_order_paid', 'order.paid', {
      id: 'polar_ord_1',
      status: 'paid',
      paid: true,
      total_amount: 1499,
      refunded_amount: 0,
      currency: 'usd',
      customer_id: 'polar_cus_1',
      product_id: 'prod_pro_mo',
      subscription_id: 'polar_sub_1',
      metadata: {},
      customer: { id: 'polar_cus_1', email: user.email },
      product: { id: 'prod_pro_mo', name: 'FounderFlow Pro' },
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('active');
    expect(getEffectivePlan(sub)).toBe('pro');

    // order.refunded -> full refund revokes active access + logs refund
    res = await sendSignedWebhook('msg_12_order_refunded', 'order.refunded', {
      id: 'polar_ord_1',
      status: 'refunded',
      paid: true,
      total_amount: 1499,
      refunded_amount: 1499,
      currency: 'usd',
      customer_id: 'polar_cus_1',
      product_id: 'prod_pro_mo',
      subscription_id: 'polar_sub_1',
      metadata: {},
      customer: { id: 'polar_cus_1', email: user.email },
    });
    expect(res.status).toBe(200);
    sub = await getUserSubscription(user.id);
    expect(sub?.status).toBe('canceled');
    expect(getEffectivePlan(sub)).toBe('free');

    const history = await listBillingEvents(user.id);
    expect(history.length).toBe(12);
    expect(history.map((e) => e.eventType)).toContain('order.refunded');
    expect(history.map((e) => e.eventType)).toContain('order.paid');

    delete process.env.POLAR_WEBHOOK_SECRET;
    delete process.env.POLAR_PRODUCT_STARTER_MONTHLY;
    delete process.env.POLAR_PRODUCT_STARTER_ANNUAL;
    delete process.env.POLAR_PRODUCT_PRO_MONTHLY;
  });

  it('persists external tool integrations safely with masked secrets and user isolation', async () => {
    const alice = localSignUpUser({
      email: 'alice-int@founderflow.test',
      password: 'Password123!',
      fullName: 'Alice Integrations',
    }).profile;

    const bob = localSignUpUser({
      email: 'bob-int@founderflow.test',
      password: 'Password123!',
      fullName: 'Bob Integrations',
    }).profile;

    const saved = await upsertToolIntegration(alice.id, {
      startupId: null,
      provider: 'stripe',
      scope: 'both',
      label: 'Stripe',
      credentials: { apiKey: 'rk_live_secret_1234567890abcd' },
      status: 'connected',
      lastSyncedAt: null,
      lastSyncSummary: 'Synced 12 subscribers',
    });

    const publicView = toPublicIntegration(saved);
    expect(publicView.maskedFields.apiKey).toBe('rk_l••••abcd');
    expect(JSON.stringify(publicView)).not.toContain('1234567890');

    expect((await listToolIntegrations(alice.id)).length).toBe(1);
    expect((await listToolIntegrations(bob.id)).length).toBe(0);
    expect(await deleteToolIntegration(bob.id, saved.id)).toBe(false);
    expect(await deleteToolIntegration(alice.id, saved.id)).toBe(true);
    expect((await listToolIntegrations(alice.id)).length).toBe(0);
  });

  it('provides all launch checklist items across 10 categories and persists per-user completion', async () => {
    expect(LAUNCH_CHECKLIST_CATEGORIES.length).toBe(10);
    expect(ULTIMATE_LAUNCH_CHECKLIST_ITEMS.length).toBe(67);
    expect(
      ULTIMATE_LAUNCH_CHECKLIST_ITEMS.filter((i) => i.priority === 'must_have').length
    ).toBe(31);

    const alice = localSignUpUser({
      email: 'alice-lc@founderflow.test',
      password: 'Password123!',
      fullName: 'Alice Launch',
    }).profile;

    const bob = localSignUpUser({
      email: 'bob-lc@founderflow.test',
      password: 'Password123!',
      fullName: 'Bob Launch',
    }).profile;

    await setLaunchChecklistItemCompleted(alice.id, 'lc-analytics-1', true);
    await setLaunchChecklistItemCompleted(alice.id, 'lc-seo-1', true);

    expect(await listLaunchChecklistCompletedIds(alice.id)).toEqual([
      'lc-analytics-1',
      'lc-seo-1',
    ]);
    expect(await listLaunchChecklistCompletedIds(bob.id)).toEqual([]);

    await setLaunchChecklistItemCompleted(alice.id, 'lc-seo-1', false);
    expect(await listLaunchChecklistCompletedIds(alice.id)).toEqual(['lc-analytics-1']);

    const readiness = getPlatformReadinessMap();
    expect(readiness.sitemap_xml.ready).toBe(true);
    expect(readiness.security_headers.ready).toBe(true);
    expect(readiness.cookie_banner.ready).toBe(true);
    expect(readiness.status_page.ready).toBe(true);
    expect(readiness.help_center.ready).toBe(true);

    const unsubToken = signUnsubscribeToken(alice.id);
    expect(verifyUnsubscribeToken(unsubToken)).toBe(alice.id);
    expect(verifyUnsubscribeToken(`${unsubToken}tamper`)).toBeNull();
  });

  it('persists launch kit details, generates per-directory launch packets, and validates webhook safety', async () => {
    const maker = localSignUpUser({
      email: 'maker-blast@founderflow.test',
      password: 'Password123!',
      fullName: 'Maker Launch',
    }).profile;

    const initialKit = await getLaunchKitByUserId(maker.id);
    expect(initialKit.makerEmail).toBe('maker-blast@founderflow.test');

    const saved = await upsertLaunchKit(maker.id, {
      productName: 'MetricPulse AI',
      websiteUrl: 'https://metricpulse.example.com',
      tagline: 'Turn shipped SaaS builds into recurring revenue',
      description: 'Automated growth OS for indie founders after shipping code.',
      category: 'AI SaaS',
      pricingModel: 'freemium',
      features: ['14-phase roadmap', '1-click directory packets', 'MRR analytics'],
      logoUrl: 'https://metricpulse.example.com/logo.png',
      imageUrls: ['https://metricpulse.example.com/shot1.png'],
      videoUrl: 'https://www.loom.com/share/demo123',
      makerName: 'Maker Launch',
      makerEmail: 'maker@metricpulse.example.com',
      twitterHandle: '@metricpulse',
      webhookUrl: 'https://hooks.zapier.com/hooks/catch/123/abc',
      lastBlastAt: '2026-12-05T12:00:00Z',
    });

    expect(saved.productName).toBe('MetricPulse AI');
    expect(saved.features.length).toBe(3);
    expect(saved.imageUrls.length).toBe(1);

    const reloaded = await getLaunchKitByUserId(maker.id);
    expect(reloaded.videoUrl).toBe('https://www.loom.com/share/demo123');
    expect(reloaded.lastBlastAt).toBe('2026-12-05T12:00:00Z');

    const packets = buildDirectoryPackets(reloaded, LAUNCH_PLATFORMS, 'submitted');
    expect(packets.length).toBe(LAUNCH_PLATFORMS.length);

    const hnPacket = packets.find((p) => p.platformSlug === 'hacker-news');
    expect(hnPacket?.headlineTitle).toContain('Show HN: MetricPulse AI');
    expect(hnPacket?.trackedUrl).toContain('utm_source=hacker-news');

    const phPacket = packets.find((p) => p.platformSlug === 'product-hunt');
    expect(phPacket?.fullBody).toContain('Hey Product Hunt!');
    expect(phPacket?.videoUrl).toBe('https://www.loom.com/share/demo123');

    expect(isSafeWebhookUrl('https://hooks.zapier.com/hooks/catch/1/2').ok).toBe(true);
    expect(isSafeWebhookUrl('http://localhost:3000/hook').ok).toBe(false);
    expect(isSafeWebhookUrl('http://127.0.0.1/hook').ok).toBe(false);
    expect(isSafeWebhookUrl('http://169.254.169.254/latest').ok).toBe(false);
    expect(isSafeWebhookUrl('https://10.0.0.5/hook').ok).toBe(false);
  });

  it('computes PostHog overview helpers and handles unconfigured/project-key-only states honestly', async () => {
    expect(formatDurationSeconds(1540)).toBe('25m 40s');
    expect(formatDurationSeconds(45)).toBe('45s');
    expect(formatDurationSeconds(3720)).toBe('1h 2m');

    expect(calcDeltaPct(5, 28)).toBe(-82.1);
    expect(calcDeltaPct(1540, 260)).toBe(492.3);
    expect(calcDeltaPct(5, 0)).toBe(100);
    expect(calcDeltaPct(0, 0)).toBe(0);

    const user = localSignUpUser({
      email: 'ph-overview@founderflow.test',
      password: 'Password123!',
      fullName: 'PostHog User',
    }).profile;

    delete process.env.POSTHOG_PERSONAL_API_KEY;
    delete process.env.POSTHOG_PROJECT_ID;

    const emptyOverview = await fetchPostHogProductOverview(user.id, 'today');
    expect(emptyOverview.connected).toBe(false);
    expect(emptyOverview.series).toEqual([]);

    await upsertToolIntegration(user.id, {
      startupId: null,
      provider: 'posthog',
      scope: 'analytics',
      label: 'PostHog',
      credentials: { apiKey: 'phc_test_project_token_1234', host: 'https://us.posthog.com' },
      status: 'connected',
      lastSyncedAt: null,
      lastSyncSummary: '',
    });

    const phcOverview = await fetchPostHogProductOverview(user.id, '7d');
    expect(phcOverview.connected).toBe(true);
    expect(phcOverview.hasProjectKeyOnly).toBe(true);
    expect(phcOverview.error).toContain('phx_...');
  });
});
