import {
  createAnalyticsSnapshot,
  createRetentionAction,
  listRetentionActions,
} from '@/lib/db/repository';
import type { AnalyticsSnapshot, RetentionAction, ToolIntegration } from '@/types/domain';

export interface IntegrationSyncOutcome {
  ok: boolean;
  summary: string;
  snapshot?: AnalyticsSnapshot;
  retentionAction?: RetentionAction;
}

function toMonthlyCents(amountCents: number, interval: string, intervalCount = 1): number {
  const count = Math.max(1, intervalCount || 1);
  if (interval === 'year') return Math.round(amountCents / (12 * count));
  if (interval === 'week') return Math.round((amountCents * 52) / (12 * count));
  if (interval === 'day') return Math.round((amountCents * 30) / count);
  return Math.round(amountCents / count);
}

async function createDunningActionIfNeeded(
  userId: string,
  startupId: string | null,
  providerLabel: string,
  pastDueCount: number,
  canceledCount: number
): Promise<RetentionAction | undefined> {
  if (pastDueCount <= 0 && canceledCount <= 0) return undefined;
  const existing = await listRetentionActions(userId);
  const title =
    pastDueCount > 0
      ? `${providerLabel}: Recover ${pastDueCount} past-due subscription${pastDueCount === 1 ? '' : 's'}`
      : `${providerLabel}: Follow up with ${canceledCount} canceled subscription${canceledCount === 1 ? '' : 's'}`;

  const alreadyExists = existing.some(
    (a) => a.title.toLowerCase() === title.toLowerCase() && a.status !== 'completed'
  );
  if (alreadyExists) return undefined;

  return createRetentionAction(userId, {
    startupId,
    title,
    category: 'churn_prevention',
    triggerCondition:
      pastDueCount > 0
        ? `Detected ${pastDueCount} past_due subscription(s) via ${providerLabel} sync`
        : `Detected ${canceledCount} canceled subscription(s) via ${providerLabel} sync`,
    actionPlan:
      pastDueCount > 0
        ? `Send card-update reminder email and link subscribers to your ${providerLabel} billing portal within 24 hours.`
        : `Send a 2-sentence feedback email asking what caused the cancellation and offer a pause or lighter tier if relevant.`,
    status: 'active',
    impactNotes: `Synced ${new Date().toISOString().slice(0, 10)}`,
  });
}

async function syncStripe(
  integration: ToolIntegration,
  startupId: string | null
): Promise<IntegrationSyncOutcome> {
  const apiKey = (integration.credentials.apiKey || '').trim();
  if (!apiKey.startsWith('sk_') && !apiKey.startsWith('rk_')) {
    return { ok: false, summary: 'Invalid Stripe key format (expected sk_... or rk_...).' };
  }

  const headers = { Authorization: `Bearer ${apiKey}` };
  const [activeRes, pastDueRes, canceledRes] = await Promise.all([
    fetch('https://api.stripe.com/v1/subscriptions?status=active&limit=100', {
      headers,
      signal: AbortSignal.timeout(10000),
    }),
    fetch('https://api.stripe.com/v1/subscriptions?status=past_due&limit=100', {
      headers,
      signal: AbortSignal.timeout(10000),
    }),
    fetch('https://api.stripe.com/v1/subscriptions?status=canceled&limit=100', {
      headers,
      signal: AbortSignal.timeout(10000),
    }),
  ]);

  if (!activeRes.ok) {
    const errJson = (await activeRes.json().catch(() => ({}))) as { error?: { message?: string } };
    return {
      ok: false,
      summary: errJson.error?.message || `Stripe returned HTTP ${activeRes.status}.`,
    };
  }

  type StripeSubItem = {
    quantity?: number;
    plan?: { amount?: number; interval?: string; interval_count?: number };
    price?: { unit_amount?: number; recurring?: { interval?: string; interval_count?: number } };
  };
  type StripeSub = {
    customer?: string;
    items?: { data?: StripeSubItem[] };
  };

  const activeData = (await activeRes.json()) as { data?: StripeSub[] };
  const pastDueData = pastDueRes.ok ? ((await pastDueRes.json()) as { data?: StripeSub[] }) : { data: [] };
  const canceledData = canceledRes.ok ? ((await canceledRes.json()) as { data?: StripeSub[] }) : { data: [] };

  const activeSubs = activeData.data || [];
  const pastDueCount = (pastDueData.data || []).length;
  const canceledCount = (canceledData.data || []).length;

  let mrrCents = 0;
  const uniqueCustomers = new Set<string>();
  for (const sub of activeSubs) {
    if (sub.customer) uniqueCustomers.add(String(sub.customer));
    for (const item of sub.items?.data || []) {
      const qty = Math.max(1, item.quantity || 1);
      const amount = item.price?.unit_amount ?? item.plan?.amount ?? 0;
      const interval = item.price?.recurring?.interval ?? item.plan?.interval ?? 'month';
      const intervalCount =
        item.price?.recurring?.interval_count ?? item.plan?.interval_count ?? 1;
      mrrCents += toMonthlyCents(amount * qty, interval, intervalCount);
    }
  }

  const totalCustomers = uniqueCustomers.size || activeSubs.length;
  const totalBase = totalCustomers + canceledCount;
  const churnRate = totalBase > 0 ? Number(((canceledCount / totalBase) * 100).toFixed(2)) : 0;
  const retentionRate = Number(Math.max(0, 100 - churnRate).toFixed(2));

  const snapshot = await createAnalyticsSnapshot(integration.userId, {
    startupId,
    recordedDate: new Date().toISOString().slice(0, 10),
    sourceLabel: 'Stripe Live Sync',
    totalCustomers,
    activeUsers: totalCustomers,
    newSignups: totalCustomers,
    mrrCents,
    churnRate,
    cacCents: 0,
    ltvCents: totalCustomers > 0 ? Math.round((mrrCents / totalCustomers) * 12) : 0,
    conversionRate: 0,
    retentionRate,
    notes: `Synced from Stripe (${activeSubs.length} active, ${pastDueCount} past_due, ${canceledCount} canceled)`,
  });

  const retentionAction = await createDunningActionIfNeeded(
    integration.userId,
    startupId,
    'Stripe',
    pastDueCount,
    canceledCount
  );

  return {
    ok: true,
    summary: `Synced ${totalCustomers} active customer(s), $${(mrrCents / 100).toFixed(2)} MRR, ${pastDueCount} past due`,
    snapshot,
    retentionAction,
  };
}

async function syncPolar(
  integration: ToolIntegration,
  startupId: string | null
): Promise<IntegrationSyncOutcome> {
  const token = (integration.credentials.accessToken || '').trim();
  if (!token) return { ok: false, summary: 'Polar access token is required.' };
  const baseUrl =
    integration.credentials.environment === 'sandbox'
      ? 'https://sandbox-api.polar.sh/v1'
      : 'https://api.polar.sh/v1';

  const res = await fetch(`${baseUrl}/subscriptions/?limit=100`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    // Fallback to Polar orders endpoint if subscriptions:read was omitted but orders:read is granted
    if (res.status === 403) {
      const ordersRes = await fetch(`${baseUrl}/orders/?limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(10000),
      });
      if (ordersRes.ok) {
        type PolarOrder = { customer_id?: string; total_amount?: number; net_amount?: number };
        const ordersJson = (await ordersRes.json()) as { items?: PolarOrder[] };
        const orders = ordersJson.items || [];
        const uniqueCustomers = new Set(orders.map((o) => o.customer_id).filter(Boolean));
        const totalRevenueCents = orders.reduce(
          (sum, o) => sum + (typeof o.net_amount === 'number' ? o.net_amount : o.total_amount || 0),
          0
        );
        const totalCustomers = uniqueCustomers.size || orders.length;
        const snapshot = await createAnalyticsSnapshot(integration.userId, {
          startupId,
          recordedDate: new Date().toISOString().slice(0, 10),
          sourceLabel: 'Polar Orders Sync',
          totalCustomers,
          activeUsers: totalCustomers,
          newSignups: totalCustomers,
          mrrCents: totalRevenueCents,
          churnRate: 0,
          cacCents: 0,
          ltvCents: totalCustomers > 0 ? Math.round(totalRevenueCents / totalCustomers) : 0,
          conversionRate: 0,
          retentionRate: 100,
          notes: `Synced ${orders.length} order(s) from Polar (orders:read fallback)`,
        });
        return {
          ok: true,
          summary: `Synced ${orders.length} Polar order(s), $${(totalRevenueCents / 100).toFixed(2)} revenue`,
          snapshot,
        };
      }
    }

    let detail = '';
    try {
      const errJson = (await res.json()) as { detail?: unknown; error?: unknown };
      if (typeof errJson.detail === 'string') detail = errJson.detail;
      else if (typeof errJson.error === 'string') detail = errJson.error;
    } catch {
      // Ignore parse failures
    }

    if (res.status === 403) {
      const productsRes = await fetch(`${baseUrl}/products/?limit=1`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(10000),
      });
      if (productsRes.ok) {
        return {
          ok: false,
          summary:
            'Polar token is valid for Products, but missing "subscriptions:read" or "orders:read" scope in Polar Organization Settings -> Developers -> Access Tokens.',
        };
      }
      return {
        ok: false,
        summary: `Polar rejected token (HTTP 403${detail ? `: ${detail}` : ''}). Enable subscriptions:read (or orders:read) scope on the token and verify Production vs Sandbox.`,
      };
    }

    return {
      ok: false,
      summary: `Polar API returned HTTP ${res.status}${detail ? `: ${detail}` : ''}. Verify your token & environment.`,
    };
  }

  type PolarSub = {
    status?: string;
    customer_id?: string;
    amount?: number;
    recurring_interval?: string;
  };
  const json = (await res.json()) as { items?: PolarSub[] };
  const items = json.items || [];

  let activeCount = 0;
  let pastDueCount = 0;
  let canceledCount = 0;
  let mrrCents = 0;
  const activeCustomers = new Set<string>();

  for (const sub of items) {
    if (sub.status === 'active' || sub.status === 'trialing') {
      activeCount += 1;
      if (sub.customer_id) activeCustomers.add(sub.customer_id);
      if (sub.status === 'active' && typeof sub.amount === 'number') {
        mrrCents += toMonthlyCents(sub.amount, sub.recurring_interval || 'month', 1);
      }
    } else if (sub.status === 'past_due' || sub.status === 'unpaid') {
      pastDueCount += 1;
    } else if (sub.status === 'canceled' || sub.status === 'revoked') {
      canceledCount += 1;
    }
  }

  const totalCustomers = activeCustomers.size || activeCount;
  const denom = totalCustomers + canceledCount;
  const churnRate = denom > 0 ? Number(((canceledCount / denom) * 100).toFixed(2)) : 0;
  const retentionRate = Number(Math.max(0, 100 - churnRate).toFixed(2));

  const snapshot = await createAnalyticsSnapshot(integration.userId, {
    startupId,
    recordedDate: new Date().toISOString().slice(0, 10),
    sourceLabel: 'Polar Live Sync',
    totalCustomers,
    activeUsers: totalCustomers,
    newSignups: totalCustomers,
    mrrCents,
    churnRate,
    cacCents: 0,
    ltvCents: totalCustomers > 0 ? Math.round((mrrCents / totalCustomers) * 12) : 0,
    conversionRate: 0,
    retentionRate,
    notes: `Synced from Polar (${activeCount} active/trial, ${pastDueCount} past_due, ${canceledCount} canceled)`,
  });

  const retentionAction = await createDunningActionIfNeeded(
    integration.userId,
    startupId,
    'Polar',
    pastDueCount,
    canceledCount
  );

  return {
    ok: true,
    summary: `Synced ${totalCustomers} subscriber(s), $${(mrrCents / 100).toFixed(2)} MRR, ${pastDueCount} past due`,
    snapshot,
    retentionAction,
  };
}

async function syncPostHog(
  integration: ToolIntegration,
  startupId: string | null
): Promise<IntegrationSyncOutcome> {
  const apiKey = (integration.credentials.apiKey || '').trim();
  const projectId = (integration.credentials.projectId || '').trim();
  const host = (integration.credentials.host || 'https://us.posthog.com').replace(/\/$/, '');

  if (!apiKey) {
    return { ok: false, summary: 'PostHog API key is required.' };
  }

  if (apiKey.startsWith('phc_')) {
    const ingestHost = host.includes('eu.') ? 'https://eu.i.posthog.com' : 'https://us.i.posthog.com';
    const verifyRes = await fetch(`${ingestHost}/flags/?v=2`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        distinct_id: 'founderflow-integration-verify',
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!verifyRes.ok) {
      return {
        ok: false,
        summary: `PostHog Project Key check failed (HTTP ${verifyRes.status}). Verify key & US/EU Cloud host.`,
      };
    }

    return {
      ok: true,
      summary:
        'PostHog Project Key (phc_...) verified! Add a Personal API Key (phx_...) + Project ID to sync tracked person counts.',
    };
  }

  if (apiKey.startsWith('phs_')) {
    return {
      ok: false,
      summary:
        'Feature Flag Secret keys (phs_...) cannot query persons. Use a Personal API Key (phx_...) from PostHog Settings -> Personal API Keys, or a Project Key (phc_...).',
    };
  }

  if (!projectId) {
    return { ok: false, summary: 'PostHog Project ID is required when using a Personal API Key (phx_...).' };
  }

  const headers = { Authorization: `Bearer ${apiKey}` };
  const personsRes = await fetch(`${host}/api/projects/${encodeURIComponent(projectId)}/persons/?limit=100`, {
    headers,
    signal: AbortSignal.timeout(10000),
  });

  if (!personsRes.ok) {
    return { ok: false, summary: `PostHog returned HTTP ${personsRes.status}. Verify Personal API Key (phx_...) and Project ID.` };
  }

  const personsJson = (await personsRes.json()) as { count?: number; results?: unknown[] };
  const trackedPersons =
    typeof personsJson.count === 'number'
      ? personsJson.count
      : Array.isArray(personsJson.results)
      ? personsJson.results.length
      : 0;

  const snapshot = await createAnalyticsSnapshot(integration.userId, {
    startupId,
    recordedDate: new Date().toISOString().slice(0, 10),
    sourceLabel: 'PostHog Live Sync',
    totalCustomers: 0,
    activeUsers: trackedPersons,
    newSignups: trackedPersons,
    mrrCents: 0,
    churnRate: 0,
    cacCents: 0,
    ltvCents: 0,
    conversionRate: 0,
    retentionRate: 100,
    notes: `Synced tracked person count (${trackedPersons}) from PostHog project ${projectId}`,
  });

  return {
    ok: true,
    summary: `Verified PostHog project ${projectId} (${trackedPersons} tracked users)`,
    snapshot,
  };
}

async function syncGa4(integration: ToolIntegration): Promise<IntegrationSyncOutcome> {
  const measurementId = (integration.credentials.measurementId || '').trim();
  if (!/^G-[A-Z0-9]+$/i.test(measurementId)) {
    return { ok: false, summary: 'Invalid GA4 Measurement ID (expected format G-XXXXXXXXXX).' };
  }
  return {
    ok: true,
    summary: `GA4 Measurement ID ${measurementId.toUpperCase()} linked. Use GTM/GA4 events alongside billing sync.`,
  };
}

async function syncResend(integration: ToolIntegration): Promise<IntegrationSyncOutcome> {
  const apiKey = (integration.credentials.apiKey || '').trim();
  if (!apiKey.startsWith('re_')) {
    return { ok: false, summary: 'Invalid Resend API key format (expected re_...).' };
  }
  const res = await fetch('https://api.resend.com/domains', {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    return { ok: false, summary: `Resend returned HTTP ${res.status}. Verify your API key.` };
  }
  const json = (await res.json()) as { data?: { name: string; status: string }[] };
  const domains = json.data || [];
  const verifiedCount = domains.filter((d) => d.status === 'verified').length;
  return {
    ok: true,
    summary: `Connected to Resend (${domains.length} domain(s), ${verifiedCount} verified)`,
  };
}

async function syncIntercom(integration: ToolIntegration): Promise<IntegrationSyncOutcome> {
  const token = (integration.credentials.accessToken || '').trim();
  if (!token) return { ok: false, summary: 'Intercom access token is required.' };
  const res = await fetch('https://api.intercom.io/me', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    return { ok: false, summary: `Intercom returned HTTP ${res.status}. Verify your access token.` };
  }
  const json = (await res.json()) as { app?: { name?: string }; name?: string };
  const workspace = json.app?.name || json.name || 'Workspace';
  return {
    ok: true,
    summary: `Connected to Intercom (${workspace})`,
  };
}

export async function runToolIntegrationSync(
  integration: ToolIntegration,
  startupId: string | null
): Promise<IntegrationSyncOutcome> {
  try {
    switch (integration.provider) {
      case 'stripe':
        return await syncStripe(integration, startupId);
      case 'polar':
        return await syncPolar(integration, startupId);
      case 'posthog':
        return await syncPostHog(integration, startupId);
      case 'ga4':
        return await syncGa4(integration);
      case 'resend':
        return await syncResend(integration);
      case 'intercom':
        return await syncIntercom(integration);
      default:
        return { ok: false, summary: 'Unsupported integration provider.' };
    }
  } catch (err) {
    return {
      ok: false,
      summary: err instanceof Error ? err.message : 'Sync request failed.',
    };
  }
}
