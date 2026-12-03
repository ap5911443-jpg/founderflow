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
        <Loader2 className="h-6 w-6 animate-spin text-[#ff5a00] mr-2.5" />
        Loading your FounderFlow command center...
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

  return (
    <div className="space-y-6">
      {/* Dark Contrast Header Banner (matching design.md high-contrast band) */}
      <div className="ff-dark-panel rounded-3xl p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
            <span>Welcome back, {profile.fullName || 'Founder'}</span>
            <span>·</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white">
              {startup?.stage || 'Post-build growth'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            {startup?.name || 'Your SaaS'} Growth Command Center
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Current Roadmap Focus:{' '}
            <strong className="text-[#ff5a00]">
              Phase {stats.currentPhase?.phaseNumber ?? 1} — {stats.currentPhase?.title ?? 'Business Foundation'}
            </strong>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="rounded-2xl border border-white/10 bg-zinc-900 px-5 py-3.5 w-full sm:w-auto sm:min-w-[210px]">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Overall Roadmap</span>
              <span className="font-mono font-bold text-[#ff5a00]">{stats.completionPct}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-[#ff5a00] transition-all duration-500"
                style={{ width: `${stats.completionPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-zinc-400">
              {stats.completedTasks} of {stats.totalTasks} tasks completed
            </div>
          </div>

          <Link
            href="/dashboard/roadmap"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-zinc-950 hover:bg-zinc-200 transition-colors"
          >
            <Compass className="h-4 w-4 text-[#ff5a00]" />
            Open Roadmap
          </Link>
        </div>
      </div>

      {effectivePlan === 'free' && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-zinc-800">
            <strong className="text-zinc-900">Preview Mode Active:</strong> Phase 1 tasks are unlocked. Activate{' '}
            <span className="font-semibold text-[#ff5a00]">Starter ($5.99/mo)</span> or{' '}
            <span className="font-semibold text-zinc-900">Pro ($14.99/mo)</span> to unlock all 14 phases, directory tracking, CRM, experiments, and analytics.
          </div>
          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#ff5a00]" /> View Plans
          </Link>
        </div>
      )}

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ff-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Tasks Due Today</span>
            <CalendarClock className="h-4 w-4 text-[#ff5a00]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900">{stats.dueTodayCount}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.overdueCount > 0 ? (
              <span className="text-rose-600 font-medium">{stats.overdueCount} overdue</span>
            ) : (
              <span>{stats.upcomingCount} remaining</span>
            )}
          </div>
        </div>

        <div className="ff-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Marketing Experiments</span>
            <FlaskConical className="h-4 w-4 text-zinc-900" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900">{stats.experimentsCount}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.activeExperimentsCount} running · {stats.experimentSignups} signups
          </div>
        </div>

        <div className="ff-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Customer Leads (CRM)</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900">{stats.totalLeads}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.convertedCustomers} converted · {formatCurrencyCents(stats.crmRevenueCents)}
          </div>
        </div>

        <div className="ff-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Directories Launched</span>
            <Rocket className="h-4 w-4 text-[#ff5a00]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900">{stats.submittedPlatformsCount}</div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {stats.scheduledContentCount} content items scheduled
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ff-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-zinc-900">14-Phase Roadmap Progress</h2>
              <p className="text-xs text-zinc-500">Live task completion percentage across every startup stage</p>
            </div>
            <Link href="/dashboard/checklist" className="text-xs font-medium text-[#ff5a00] hover:underline flex items-center gap-1">
              Checklist <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(24,24,27,0.08)" />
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
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#18181b',
                  }}
                  formatter={(value: unknown) => [`${value}%`, 'Completed']}
                  labelFormatter={(label) => {
                    const found = phaseProgress.find((p) => p.phaseNumber === Number(label));
                    return found ? `Phase ${found.phaseNumber}: ${found.title}` : `Phase ${label}`;
                  }}
                />
                <Bar dataKey="percent" radius={[6, 6, 0, 0]}>
                  {phaseProgress.map((entry) => (
                    <Cell
                      key={entry.phaseNumber}
                      fill={entry.percent > 0 ? '#ff5a00' : '#e4e4e7'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="ff-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-zinc-900">Next Priority Tasks</h2>
              <Link href="/dashboard/roadmap" className="text-xs font-medium text-[#ff5a00] hover:underline">
                View all
              </Link>
            </div>

            {overdue.length > 0 && (
              <div className="mb-3 space-y-1.5">
                {overdue.map((t) => (
                  <Link
                    key={t.id}
                    href="/dashboard/checklist"
                    className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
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
              {(dueToday.length > 0 ? dueToday : upcoming).slice(0, 4).map((task) => (
                <Link
                  key={task.id}
                  href="/dashboard/roadmap"
                  className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-3 py-2.5 text-xs hover:bg-zinc-100/80"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#ff5a00] shrink-0" />
                    <span className="text-zinc-800 font-medium truncate">{task.title}</span>
                  </div>
                  <span className="rounded-full bg-white border border-zinc-200 px-2 py-0.5 font-mono text-[10px] text-zinc-500 shrink-0">
                    P{task.phaseNumber}
                  </span>
                </Link>
              ))}
              {dueToday.length === 0 && upcoming.length === 0 && (
                <p className="text-xs text-zinc-500 py-2">All current roadmap tasks are completed.</p>
              )}
            </div>
          </div>

          <div className="ff-card rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-4 w-4 text-[#ff5a00]" />
              <h2 className="text-base font-semibold text-zinc-900">Your Growth Goals</h2>
            </div>
            {startup?.goals && startup.goals.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {startup.goals.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-800"
                  >
                    {g}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500">
                Set your growth goals inside <Link href="/dashboard/startup" className="text-[#ff5a00] underline">My Startup</Link>.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
