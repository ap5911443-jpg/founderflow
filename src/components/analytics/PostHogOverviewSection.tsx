'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Calendar,
  Clock,
  Info,
  Loader2,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  PostHogMetricCard,
  PostHogOverviewData,
  PostHogOverviewRange,
  PostHogTopItem,
} from '@/lib/analytics/posthog-overview';

const BAR_PALETTE = [
  '#1d4ed8',
  '#7e22ce',
  '#0f766e',
  '#c2410c',
  '#be185d',
  '#4338ca',
  '#0369a1',
  '#047857',
];

function KpiSparkCard({
  title,
  hint,
  metric,
  displayValue,
  displayPrior,
}: {
  title: string;
  hint: string;
  metric: PostHogMetricCard;
  displayValue: string;
  displayPrior: string;
}) {
  const positive = metric.deltaPct >= 0;
  const stroke = positive ? '#16a34a' : '#ea580c';
  const fillId = `ph-spark-${title.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const sparkSeries = metric.sparkline.map((v, i) => ({ i, v }));

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white p-4 flex flex-col justify-between gap-2">
      <div>
        <div className="flex items-center justify-between gap-1 text-xs font-medium text-zinc-700">
          <span className="inline-flex items-center gap-1 truncate">
            {title}
            <span title={hint} className="text-zinc-400 cursor-help">
              <Info className="h-3.5 w-3.5" />
            </span>
          </span>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
            {displayValue}
          </span>
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
              positive
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                : 'bg-rose-50 text-rose-700 border border-rose-200/80'
            }`}
          >
            {positive ? (
              <TrendingUp className="h-2.5 w-2.5" />
            ) : (
              <TrendingDown className="h-2.5 w-2.5" />
            )}
            {positive ? '+' : ''}
            {metric.deltaPct}%
          </span>
        </div>

        <div className="mt-0.5 text-[11px] text-zinc-500">vs. {displayPrior} prior</div>
      </div>

      <div className="h-11 w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparkSeries} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={stroke} stopOpacity={0.28} />
                <stop offset="95%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={stroke}
              strokeWidth={1.75}
              fill={`url(#${fillId})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function HorizontalBarCard({
  title,
  subtitle,
  items,
  emptyLabel,
}: {
  title: string;
  subtitle: string;
  items: PostHogTopItem[];
  emptyLabel: string;
}) {
  const maxCount = Math.max(1, ...items.map((item) => item.count));

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-zinc-950">{title}</h3>
        <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center text-xs text-zinc-400">{emptyLabel}</div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const pct = Math.max(6, Math.round((item.count / maxCount) * 100));
            const color = BAR_PALETTE[idx % BAR_PALETTE.length];
            return (
              <div key={`${item.name}-${idx}`} className="grid grid-cols-12 items-center gap-3 text-xs">
                <div
                  title={item.name}
                  className="col-span-4 sm:col-span-4 truncate font-mono text-[11px] text-zinc-700 text-right"
                >
                  {item.name}
                </div>
                <div className="col-span-6 sm:col-span-6 h-6 bg-zinc-50 rounded-md overflow-hidden flex items-center">
                  <div
                    className="h-full rounded-r-md transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
                <div className="col-span-2 text-right font-mono text-[11px] font-medium text-zinc-700 tabular-nums">
                  {item.count.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PostHogOverviewSection({ refreshTrigger = 0 }: { refreshTrigger?: number }) {
  const [range, setRange] = useState<PostHogOverviewRange>('today');
  const [comparePrior, setComparePrior] = useState(true);
  const [chartMetric, setChartMetric] = useState<'activeUsers' | 'sessions'>('activeUsers');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PostHogOverviewData | null>(null);

  const loadOverview = useCallback(async (targetRange: PostHogOverviewRange) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/posthog?range=${targetRange}`);
      const json = await res.json();
      if (res.ok && json.overview) {
        setData(json.overview);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview(range);
  }, [range, refreshTrigger, loadOverview]);

  const seriesKey = chartMetric === 'activeUsers' ? 'currentUsers' : 'currentSessions';
  const priorKey = chartMetric === 'activeUsers' ? 'priorUsers' : 'priorSessions';

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200/90 bg-zinc-50/40 p-4 sm:p-5">
      {/* Header Controls matching PostHog Overview */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-white">
            <Activity className="h-4 w-4 text-[#ff5a00]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-zinc-950">
                Product Analytics Overview
              </h2>
              <span className="rounded-md bg-orange-50 border border-orange-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#c2410c]">
                PostHog
              </span>
              {data?.projectId && (
                <span className="hidden sm:inline-flex rounded-md bg-white border border-zinc-200 px-2 py-0.5 font-mono text-[10px] text-zinc-600">
                  Project #{data.projectId}
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500">
              Live product usage, hourly active users, top pages, and event volume from your connected PostHog project.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as PostHogOverviewRange)}
              className="bg-transparent text-xs font-medium text-zinc-900 focus:outline-none cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setComparePrior((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              comparePrior
                ? 'border-zinc-900 bg-zinc-950 text-white'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Compare to previous period
          </button>

          <button
            type="button"
            aria-label="Refresh PostHog overview"
            onClick={() => loadOverview(range)}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 hover:bg-zinc-50 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="flex items-center justify-center rounded-xl border border-zinc-200/80 bg-white py-14 text-xs text-zinc-500">
          <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" />
          Querying live PostHog product analytics...
        </div>
      ) : !data?.connected || !data.hasPersonalKey || !data.projectId || data.error ? (
        <div className="rounded-xl border border-zinc-200/80 bg-white p-5 flex items-start gap-3">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-semibold text-zinc-900">
              {data?.error
                ? 'PostHog Product Analytics Setup Needed'
                : 'Connect PostHog to view live Product Analytics Overview'}
            </div>
            <p className="text-zinc-600 leading-relaxed">
              {data?.error ||
                'In Connected Tools above, connect PostHog with a Personal API Key (phx_... with query:read scope) and your Project ID to load live Active Users, Sessions, First-Time Users, Session Duration, Avg. DAU, Top Pages, and Top Events.'}
            </p>
          </div>
        </div>
      ) : data.kpis ? (
        <>
          {/* 5 KPI Sparkline Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <KpiSparkCard
              title="Active users"
              hint="Unique distinct users active in this time range."
              metric={data.kpis.activeUsers}
              displayValue={data.kpis.activeUsers.value.toLocaleString()}
              displayPrior={data.kpis.activeUsers.priorValue.toLocaleString()}
            />
            <KpiSparkCard
              title="Sessions"
              hint="Unique $session_id count recorded in PostHog."
              metric={data.kpis.sessions}
              displayValue={data.kpis.sessions.value.toLocaleString()}
              displayPrior={data.kpis.sessions.priorValue.toLocaleString()}
            />
            <KpiSparkCard
              title="First-time users"
              hint="Users whose profile creation falls inside this period."
              metric={data.kpis.firstTimeUsers}
              displayValue={data.kpis.firstTimeUsers.value.toLocaleString()}
              displayPrior={data.kpis.firstTimeUsers.priorValue.toLocaleString()}
            />
            <KpiSparkCard
              title="Session duration"
              hint="Average active session span between first and last event."
              metric={data.kpis.sessionDurationSec}
              displayValue={data.kpis.sessionDurationSec.formatted || '0s'}
              displayPrior={data.kpis.sessionDurationSec.priorFormatted || '0s'}
            />
            <KpiSparkCard
              title="Avg. DAU"
              hint="Average daily active unique users."
              metric={data.kpis.avgDau}
              displayValue={data.kpis.avgDau.value.toLocaleString()}
              displayPrior={data.kpis.avgDau.priorValue.toLocaleString()}
            />
          </div>

          {/* Primary Active Users / Sessions Trend Chart */}
          <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <select
                  value={chartMetric}
                  onChange={(e) =>
                    setChartMetric(e.target.value as 'activeUsers' | 'sessions')
                  }
                  className="text-sm font-semibold text-zinc-950 bg-transparent border-b border-dashed border-zinc-300 pb-0.5 focus:outline-none cursor-pointer"
                >
                  <option value="activeUsers">Active users</option>
                  <option value="sessions">Sessions</option>
                </select>
                <p className="text-xs text-zinc-500 mt-1">
                  {chartMetric === 'activeUsers'
                    ? `Unique people who viewed a page or triggered an event ${range === 'today' ? 'each hour' : 'each day'}.`
                    : `Session count recorded ${range === 'today' ? 'each hour' : 'each day'}.`}
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-600" /> Current
                </span>
                {comparePrior && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-3 bg-blue-300" /> Previous period
                  </span>
                )}
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.series} margin={{ top: 6, right: 12, bottom: 0, left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(24,24,27,0.06)" vertical={false} />
                  <XAxis dataKey="label" stroke="#71717a" fontSize={11} />
                  <YAxis stroke="#71717a" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e4e4e7',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#18181b',
                    }}
                  />
                  {comparePrior && (
                    <Line
                      type="monotone"
                      dataKey={priorKey}
                      stroke="#93c5fd"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      dot={false}
                      name="Previous period"
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey={seriesKey}
                    stroke="#2563eb"
                    strokeWidth={2.25}
                    dot={false}
                    activeDot={{ r: 4 }}
                    name={chartMetric === 'activeUsers' ? 'Active users' : 'Sessions'}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* What People Do: Top Pages + Top Events */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-950">What people do</h3>
              <span className="text-[11px] text-zinc-500">Most common content and events in this period</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <HorizontalBarCard
                title="Top pages"
                subtitle="Pages with the most views."
                items={data.topPages}
                emptyLabel="No $pageview events recorded in this period."
              />
              <HorizontalBarCard
                title="Top events"
                subtitle="The most frequent event names in this period."
                items={data.topEvents}
                emptyLabel="No events recorded in this period."
              />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
