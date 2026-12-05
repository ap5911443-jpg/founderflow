import { listToolIntegrations } from '@/lib/db/integrations-repository';
import { isSafeWebhookUrl } from '@/lib/db/launch-kit-repository';

export type PostHogOverviewRange = 'today' | '7d' | '30d';

export interface PostHogMetricCard {
  value: number;
  priorValue: number;
  deltaPct: number;
  sparkline: number[];
  formatted?: string;
  priorFormatted?: string;
}

export interface PostHogSeriesPoint {
  label: string;
  currentUsers: number;
  priorUsers: number;
  currentSessions: number;
  priorSessions: number;
}

export interface PostHogTopItem {
  name: string;
  count: number;
  users: number;
}

export interface PostHogOverviewData {
  connected: boolean;
  hasPersonalKey: boolean;
  hasProjectKeyOnly: boolean;
  projectId: string | null;
  host: string | null;
  range: PostHogOverviewRange;
  error?: string;
  kpis?: {
    activeUsers: PostHogMetricCard;
    sessions: PostHogMetricCard;
    firstTimeUsers: PostHogMetricCard;
    sessionDurationSec: PostHogMetricCard;
    avgDau: PostHogMetricCard;
  };
  series: PostHogSeriesPoint[];
  topPages: PostHogTopItem[];
  topEvents: PostHogTopItem[];
  fetchedAt: string;
}

export function formatDurationSeconds(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins < 60) return `${mins}m ${secs}s`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m`;
}

export function calcDeltaPct(current: number, prior: number): number {
  if (!Number.isFinite(prior) || prior <= 0) {
    return current > 0 ? 100 : 0;
  }
  return Number((((current - prior) / prior) * 100).toFixed(1));
}

function sanitizePostHogHost(rawHost: string | undefined): string {
  const fallback = 'https://us.posthog.com';
  const candidate = (rawHost || fallback).trim().replace(/\/$/, '');
  const check = isSafeWebhookUrl(candidate);
  if (!check.ok) return fallback;
  return candidate;
}

interface HogQLResponse {
  results?: unknown[][];
  columns?: string[];
  detail?: string;
  error?: string;
}

async function runHogQL(
  host: string,
  projectId: string,
  apiKey: string,
  query: string
): Promise<{ ok: true; rows: unknown[][] } | { ok: false; status: number; message: string }> {
  try {
    const res = await fetch(`${host}/api/projects/${encodeURIComponent(projectId)}/query/`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: {
          kind: 'HogQLQuery',
          query,
        },
      }),
      signal: AbortSignal.timeout(12000),
    });

    const json = (await res.json().catch(() => ({}))) as HogQLResponse;
    if (!res.ok) {
      const msg =
        json.detail ||
        json.error ||
        `PostHog Query API returned HTTP ${res.status}.`;
      return { ok: false, status: res.status, message: msg };
    }

    return { ok: true, rows: Array.isArray(json.results) ? json.results : [] };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      message: err instanceof Error ? err.message : 'PostHog query failed.',
    };
  }
}

function getRangeSqlWindows(range: PostHogOverviewRange): {
  currentStartExpr: string;
  priorStartExpr: string;
  priorEndExpr: string;
  isHourly: boolean;
  bucketCount: number;
} {
  if (range === 'today') {
    return {
      currentStartExpr: 'toStartOfDay(now())',
      priorStartExpr: 'subtractDays(toStartOfDay(now()), 1)',
      priorEndExpr: 'toStartOfDay(now())',
      isHourly: true,
      bucketCount: 24,
    };
  }
  const days = range === '30d' ? 30 : 7;
  return {
    currentStartExpr: `subtractDays(toStartOfDay(now()), ${days - 1})`,
    priorStartExpr: `subtractDays(toStartOfDay(now()), ${days * 2 - 1})`,
    priorEndExpr: `subtractDays(toStartOfDay(now()), ${days - 1})`,
    isHourly: false,
    bucketCount: days,
  };
}

function buildBucketLabels(range: PostHogOverviewRange): string[] {
  if (range === 'today') {
    return Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`);
  }
  const days = range === '30d' ? 30 : 7;
  const labels: string[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    labels.push(d.toISOString().slice(5, 10)); // MM-DD
  }
  return labels;
}

export async function fetchPostHogProductOverview(
  userId: string,
  range: PostHogOverviewRange = 'today'
): Promise<PostHogOverviewData> {
  const integrations = await listToolIntegrations(userId);
  const phIntegration = integrations.find((i) => i.provider === 'posthog');

  let apiKey = (phIntegration?.credentials.apiKey || '').trim();
  let projectId = (phIntegration?.credentials.projectId || '').trim();
  let host = sanitizePostHogHost(
    phIntegration?.credentials.host || process.env.NEXT_PUBLIC_POSTHOG_HOST
  );

  // Server environment fallback when founder configured Personal API Key + Project ID in env
  if (!apiKey && process.env.POSTHOG_PERSONAL_API_KEY) {
    apiKey = process.env.POSTHOG_PERSONAL_API_KEY.trim();
    projectId = projectId || (process.env.POSTHOG_PROJECT_ID || '').trim();
  }

  const fetchedAt = new Date().toISOString();

  if (!apiKey) {
    return {
      connected: false,
      hasPersonalKey: false,
      hasProjectKeyOnly: false,
      projectId: null,
      host: null,
      range,
      series: [],
      topPages: [],
      topEvents: [],
      fetchedAt,
    };
  }

  if (apiKey.startsWith('phc_') || apiKey.startsWith('phs_')) {
    return {
      connected: true,
      hasPersonalKey: false,
      hasProjectKeyOnly: true,
      projectId: projectId || null,
      host,
      range,
      error:
        'Connect a PostHog Personal API Key (phx_...) with query:read scope + your Project ID in Connected Tools above to load live charts and top pages.',
      series: [],
      topPages: [],
      topEvents: [],
      fetchedAt,
    };
  }

  if (!projectId) {
    return {
      connected: true,
      hasPersonalKey: true,
      hasProjectKeyOnly: false,
      projectId: null,
      host,
      range,
      error: 'Enter your PostHog Project ID alongside your Personal API Key (phx_...) to query analytics.',
      series: [],
      topPages: [],
      topEvents: [],
      fetchedAt,
    };
  }

  const win = getRangeSqlWindows(range);

  // 1. Summary KPIs + average session duration + avg DAU for current & prior window
  const buildSummarySql = (startExpr: string, endExpr: string | null, includeFirstTime: boolean) => {
    const endClause = endExpr ? `AND timestamp < ${endExpr}` : '';
    const firstTimeExpr = includeFirstTime
      ? `uniqExactIf(distinct_id, person.created_at >= ${startExpr} ${endExpr ? `AND person.created_at < ${endExpr}` : ''})`
      : '0';
    return `
      SELECT
        uniqExact(distinct_id) AS active_users,
        uniqExact(properties.$session_id) AS sessions,
        ${firstTimeExpr} AS first_time_users
      FROM events
      WHERE timestamp >= ${startExpr} ${endClause}
    `;
  };

  const buildDurationAndDauSql = (startExpr: string, endExpr: string | null) => {
    const endClause = endExpr ? `AND timestamp < ${endExpr}` : '';
    return `
      SELECT
        ifNull(avg(dur_sec), 0) AS avg_session_sec
      FROM (
        SELECT
          properties.$session_id AS sid,
          dateDiff('second', min(timestamp), max(timestamp)) AS dur_sec
        FROM events
        WHERE timestamp >= ${startExpr} ${endClause}
          AND properties.$session_id IS NOT NULL
          AND properties.$session_id != ''
        GROUP BY sid
      )
    `;
  };

  const buildDauSql = (startExpr: string, endExpr: string | null) => {
    const endClause = endExpr ? `AND timestamp < ${endExpr}` : '';
    return `
      SELECT ifNull(avg(dau), 0) AS avg_dau
      FROM (
        SELECT toStartOfDay(timestamp) AS day_bucket, uniqExact(distinct_id) AS dau
        FROM events
        WHERE timestamp >= ${startExpr} ${endClause}
        GROUP BY day_bucket
      )
    `;
  };

  // 2. Bucketed series (hourly for today, daily for 7d/30d)
  const buildSeriesSql = (startExpr: string, endExpr: string | null, includeFirstTime: boolean) => {
    const endClause = endExpr ? `AND timestamp < ${endExpr}` : '';
    const bucketExpr = win.isHourly
      ? `toHour(timestamp)`
      : `dateDiff('day', ${startExpr}, toStartOfDay(timestamp))`;
    const firstTimeExpr = includeFirstTime
      ? `uniqExactIf(distinct_id, person.created_at >= ${startExpr} ${endExpr ? `AND person.created_at < ${endExpr}` : ''})`
      : '0';
    return `
      SELECT
        ${bucketExpr} AS b_idx,
        uniqExact(distinct_id) AS active_users,
        uniqExact(properties.$session_id) AS sessions,
        ${firstTimeExpr} AS first_time_users
      FROM events
      WHERE timestamp >= ${startExpr} ${endClause}
      GROUP BY b_idx
      ORDER BY b_idx ASC
    `;
  };

  // 3. Top pages
  const topPagesSql = `
    SELECT
      coalesce(nullIf(properties.$pathname, ''), properties.$current_url, '/') AS page,
      count() AS views,
      uniqExact(distinct_id) AS users
    FROM events
    WHERE event = '$pageview' AND timestamp >= ${win.currentStartExpr}
    GROUP BY page
    ORDER BY views DESC
    LIMIT 8
  `;

  // 4. Top events
  const topEventsSql = `
    SELECT
      event AS name,
      count() AS total,
      uniqExact(distinct_id) AS users
    FROM events
    WHERE timestamp >= ${win.currentStartExpr}
    GROUP BY name
    ORDER BY total DESC
    LIMIT 8
  `;

  // Execute core queries in parallel
  let curSummaryRes = await runHogQL(host, projectId, apiKey, buildSummarySql(win.currentStartExpr, null, true));
  const usePersonJoin = curSummaryRes.ok;
  if (!usePersonJoin && curSummaryRes.status === 400) {
    // Fallback cleanly when person properties aren't queryable with strict schema
    curSummaryRes = await runHogQL(host, projectId, apiKey, buildSummarySql(win.currentStartExpr, null, false));
  }

  if (!curSummaryRes.ok) {
    const authHint =
      curSummaryRes.status === 401 || curSummaryRes.status === 403
        ? ' Verify your Personal API Key (phx_...) includes "query:read" permission and matches your Project ID.'
        : '';
    return {
      connected: true,
      hasPersonalKey: true,
      hasProjectKeyOnly: false,
      projectId,
      host,
      range,
      error: `${curSummaryRes.message}${authHint}`,
      series: [],
      topPages: [],
      topEvents: [],
      fetchedAt,
    };
  }

  const [
    priorSummaryRes,
    curDurRes,
    priorDurRes,
    curDauRes,
    priorDauRes,
    curSeriesRes,
    priorSeriesRes,
    topPagesRes,
    topEventsRes,
  ] = await Promise.all([
    runHogQL(host, projectId, apiKey, buildSummarySql(win.priorStartExpr, win.priorEndExpr, usePersonJoin)),
    runHogQL(host, projectId, apiKey, buildDurationAndDauSql(win.currentStartExpr, null)),
    runHogQL(host, projectId, apiKey, buildDurationAndDauSql(win.priorStartExpr, win.priorEndExpr)),
    runHogQL(host, projectId, apiKey, buildDauSql(win.currentStartExpr, null)),
    runHogQL(host, projectId, apiKey, buildDauSql(win.priorStartExpr, win.priorEndExpr)),
    runHogQL(host, projectId, apiKey, buildSeriesSql(win.currentStartExpr, null, usePersonJoin)),
    runHogQL(host, projectId, apiKey, buildSeriesSql(win.priorStartExpr, win.priorEndExpr, usePersonJoin)),
    runHogQL(host, projectId, apiKey, topPagesSql),
    runHogQL(host, projectId, apiKey, topEventsSql),
  ]);

  const curRow = curSummaryRes.rows[0] || [0, 0, 0];
  const priorRow = priorSummaryRes.ok && priorSummaryRes.rows[0] ? priorSummaryRes.rows[0] : [0, 0, 0];

  const activeUsersVal = Number(curRow[0]) || 0;
  const sessionsVal = Number(curRow[1]) || 0;
  const firstTimeVal = Number(curRow[2]) || 0;

  const priorActiveUsersVal = Number(priorRow[0]) || 0;
  const priorSessionsVal = Number(priorRow[1]) || 0;
  const priorFirstTimeVal = Number(priorRow[2]) || 0;

  const curDurVal = curDurRes.ok && curDurRes.rows[0] ? Math.round(Number(curDurRes.rows[0][0]) || 0) : 0;
  const priorDurVal = priorDurRes.ok && priorDurRes.rows[0] ? Math.round(Number(priorDurRes.rows[0][0]) || 0) : 0;

  const curDauVal = curDauRes.ok && curDauRes.rows[0] ? Math.round(Number(curDauRes.rows[0][0]) || 0) : activeUsersVal;
  const priorDauVal = priorDauRes.ok && priorDauRes.rows[0] ? Math.round(Number(priorDauRes.rows[0][0]) || 0) : priorActiveUsersVal;

  const labels = buildBucketLabels(range);
  const curBucketMap = new Map<number, { users: number; sessions: number; first: number }>();
  const priorBucketMap = new Map<number, { users: number; sessions: number; first: number }>();

  if (curSeriesRes.ok) {
    for (const r of curSeriesRes.rows) {
      const idx = Number(r[0]);
      if (Number.isInteger(idx) && idx >= 0 && idx < win.bucketCount) {
        curBucketMap.set(idx, {
          users: Number(r[1]) || 0,
          sessions: Number(r[2]) || 0,
          first: Number(r[3]) || 0,
        });
      }
    }
  }

  if (priorSeriesRes.ok) {
    for (const r of priorSeriesRes.rows) {
      const idx = Number(r[0]);
      if (Number.isInteger(idx) && idx >= 0 && idx < win.bucketCount) {
        priorBucketMap.set(idx, {
          users: Number(r[1]) || 0,
          sessions: Number(r[2]) || 0,
          first: Number(r[3]) || 0,
        });
      }
    }
  }

  const usersSpark: number[] = [];
  const sessionsSpark: number[] = [];
  const firstTimeSpark: number[] = [];
  const series: PostHogSeriesPoint[] = labels.map((label, idx) => {
    const curB = curBucketMap.get(idx) || { users: 0, sessions: 0, first: 0 };
    const preB = priorBucketMap.get(idx) || { users: 0, sessions: 0, first: 0 };
    usersSpark.push(curB.users);
    sessionsSpark.push(curB.sessions);
    firstTimeSpark.push(curB.first);
    return {
      label,
      currentUsers: curB.users,
      priorUsers: preB.users,
      currentSessions: curB.sessions,
      priorSessions: preB.sessions,
    };
  });

  const topPages: PostHogTopItem[] = topPagesRes.ok
    ? topPagesRes.rows.map((r) => ({
        name: String(r[0] || '/'),
        count: Number(r[1]) || 0,
        users: Number(r[2]) || 0,
      }))
    : [];

  const topEvents: PostHogTopItem[] = topEventsRes.ok
    ? topEventsRes.rows.map((r) => ({
        name: String(r[0] || '$pageview'),
        count: Number(r[1]) || 0,
        users: Number(r[2]) || 0,
      }))
    : [];

  return {
    connected: true,
    hasPersonalKey: true,
    hasProjectKeyOnly: false,
    projectId,
    host,
    range,
    kpis: {
      activeUsers: {
        value: activeUsersVal,
        priorValue: priorActiveUsersVal,
        deltaPct: calcDeltaPct(activeUsersVal, priorActiveUsersVal),
        sparkline: usersSpark,
      },
      sessions: {
        value: sessionsVal,
        priorValue: priorSessionsVal,
        deltaPct: calcDeltaPct(sessionsVal, priorSessionsVal),
        sparkline: sessionsSpark,
      },
      firstTimeUsers: {
        value: firstTimeVal,
        priorValue: priorFirstTimeVal,
        deltaPct: calcDeltaPct(firstTimeVal, priorFirstTimeVal),
        sparkline: firstTimeSpark,
      },
      sessionDurationSec: {
        value: curDurVal,
        priorValue: priorDurVal,
        deltaPct: calcDeltaPct(curDurVal, priorDurVal),
        formatted: formatDurationSeconds(curDurVal),
        priorFormatted: formatDurationSeconds(priorDurVal),
        sparkline: sessionsSpark,
      },
      avgDau: {
        value: curDauVal,
        priorValue: priorDauVal,
        deltaPct: calcDeltaPct(curDauVal, priorDauVal),
        sparkline: usersSpark,
      },
    },
    series,
    topPages,
    topEvents,
    fetchedAt,
  };
}
