'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  FlaskConical,
  Loader2,
  Lock,
  Rocket,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrencyCents, formatDateShort } from '@/lib/utils';
import type {
  AnalyticsSnapshot,
  RoadmapPhase,
  StartupProfile,
  SubscriptionPlan,
  UserProfile,
  UserTask,
} from '@/types/domain';

interface OverviewResponse {
  profile: UserProfile;
  startup: StartupProfile | null;
  effectivePlan: SubscriptionPlan;
  stats: {
    totalTasks: number;
    completedTasks: number;
    completionPct: number;
    dueTodayCount: number;
    overdueCount: number;
    upcomingCount: number;
    currentPhase: RoadmapPhase | null;
    experimentsCount: number;
    activeExperimentsCount: number;
    experimentVisitors: number;
    experimentSignups: number;
    experimentPaying: number;
    totalLeads: number;
    demosBooked: number;
    convertedCustomers: number;
    crmRevenueCents: number;
    scheduledContentCount: number;
    submittedPlatformsCount: number;
  };
  dueToday: UserTask[];
  overdue: UserTask[];
  upcoming: UserTask[];
  phaseProgress: {
    phaseNumber: number;
    title: string;
    total: number;
    completed: number;
    percent: number;
    accentColor: string;
  }[];
  latestAnalytics: AnalyticsSnapshot | null;
}

export default function DashboardOverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/dashboard/overview')
      .then((res) => res.json())
      .then((json) => {
        if (json.error) setError(json.error);
        else setData(json);
      })
      .catch(() => setError('Failed to load dashboard overview.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin text-zinc-900 mr-2" />
        Loading overview...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  const { profile, startup, effectivePlan, stats, dueToday, overdue, upcoming, phaseProgress } = data;
  const isPreview = effectivePlan === 'free';
  const visibleTasks = (dueToday.length > 0 ? dueToday : upcoming).filter((t) =>
    isPreview ? t.phaseNumber === 1 : true
  );

  return (
    <div className="space-y-6">
      {isPreview && (
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-700">
            <Sparkles className="h-3.5 w-3.5 text-zinc-900 shrink-0" />
            <span>
              <strong className="font-semibold text-zinc-950">Starter Taste:</strong> Phase 1, 1 marketing playbook &amp; 3 launch directories are unlocked.
            </span>
          </div>
          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            Unlock All 14 Phases ($5.99/mo)
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}

      {/* Clean Overview Header */}
      <div className="rounded-xl border border-zinc-200/80 bg-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span>{startup?.name || 'Your SaaS'}</span>
            <span>·</span>
            <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
              {startup?.stage || 'Post-build'}
            </span>
          </div>
          <h1 className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">
            Overview
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Phase {stats.currentPhase?.phaseNumber ?? 1}: {stats.currentPhase?.title ?? 'Business Foundation'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 w-full sm:w-auto sm:min-w-[200px]">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>Roadmap</span>
              <span className="font-mono font-semibold text-zinc-950">{stats.completionPct}%</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-zinc-200 overflow-hidden">
              <div
                className="h-full bg-zinc-950 transition-all duration-500"
                style={{ width: `${stats.completionPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-zinc-500">
              {stats.completedTasks} / {stats.totalTasks} tasks
            </div>
          </div>

          <Link
            href="/dashboard/roadmap"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            <Compass className="h-3.5 w-3.5" />
            Roadmap
          </Link>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Due Today</span>
            <CalendarClock className="h-4 w-4 text-zinc-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{stats.dueTodayCount}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.overdueCount > 0 ? (
              <span className="text-rose-600 font-medium">{stats.overdueCount} overdue</span>
            ) : (
              <span>{stats.upcomingCount} upcoming</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Experiments</span>
            <FlaskConical className="h-4 w-4 text-zinc-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{stats.experimentsCount}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.activeExperimentsCount} running · {stats.experimentSignups} signups
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Leads</span>
            <Users className="h-4 w-4 text-zinc-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{stats.totalLeads}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.convertedCustomers} converted · {formatCurrencyCents(stats.crmRevenueCents)}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Directories</span>
            <Rocket className="h-4 w-4 text-zinc-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{stats.submittedPlatformsCount}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.scheduledContentCount} posts scheduled
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-zinc-200/80 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-950">Roadmap Progress</h2>
            <Link href="/dashboard/checklist" className="text-xs font-medium text-zinc-600 hover:text-zinc-950 flex items-center gap-1">
              Checklist <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(24,24,27,0.06)" />
                <XAxis
                  dataKey="phaseNumber"
                  tickFormatter={(v) => `P${v}`}
                  stroke="#71717a"
                  fontSize={11}
                />
                <YAxis domain={[0, 100]} stroke="#71717a" fontSize={11} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e4e4e7',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#18181b',
                  }}
                  formatter={(value: unknown) => [`${value}%`, 'Completed']}
                  labelFormatter={(label) => {
                    const found = phaseProgress.find((p) => p.phaseNumber === Number(label));
                    return found ? `Phase ${found.phaseNumber}: ${found.title}` : `Phase ${label}`;
                  }}
                />
                <Bar dataKey="percent" radius={[5, 5, 0, 0]}>
                  {phaseProgress.map((entry) => (
                    <Cell
                      key={entry.phaseNumber}
                      fill={entry.percent > 0 ? '#18181b' : '#e4e4e7'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-zinc-200/80 bg-white p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-zinc-950">Next Tasks</h2>
              <Link href="/dashboard/roadmap" className="text-xs font-medium text-zinc-600 hover:text-zinc-950">
                View all
              </Link>
            </div>

            {overdue.length > 0 && (
              <div className="mb-3 space-y-1.5">
                {overdue.map((t) => (
                  <Link
                    key={t.id}
                    href="/dashboard/checklist"
                    className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                      <span className="truncate">{t.title}</span>
                    </span>
                    <span className="font-mono text-[10px] shrink-0">{formatDateShort(t.dueDate)}</span>
                  </Link>
                ))}
              </div>
            )}

            <div className="space-y-2">
              {visibleTasks.slice(0, 4).map((task) => (
                <Link
                  key={task.id}
                  href="/dashboard/roadmap"
                  className="flex items-center justify-between rounded-lg border border-zinc-200/70 bg-zinc-50/70 px-3 py-2 text-xs hover:bg-zinc-100/80"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                    <span className="text-zinc-800 font-medium truncate">{task.title}</span>
                  </div>
                  <span className="rounded-md bg-white border border-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 shrink-0">
                    P{task.phaseNumber}
                  </span>
                </Link>
              ))}
              {visibleTasks.length === 0 && (
                <p className="text-xs text-zinc-500 py-2">All unlocked tasks completed.</p>
              )}
              {isPreview && (
                <Link
                  href="/dashboard/billing"
                  className="flex items-center justify-between rounded-lg border border-dashed border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-600 hover:border-zinc-400 hover:text-zinc-950"
                >
                  <span className="inline-flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-zinc-400" />
                    Phases 2–14 ({Math.max(0, stats.totalTasks - 3)} more tasks)
                  </span>
                  <span className="font-medium text-zinc-950">Unlock ›</span>
                </Link>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-4 w-4 text-zinc-400" />
              <h2 className="text-sm font-semibold text-zinc-950">Goals</h2>
            </div>
            {startup?.goals && startup.goals.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {startup.goals.map((g) => (
                  <span
                    key={g}
                    className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700"
                  >
                    {g}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500">
                Set goals in <Link href="/dashboard/startup" className="text-zinc-900 underline">My Startup</Link>.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
