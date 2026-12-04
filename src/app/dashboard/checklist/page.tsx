'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  Lock,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { TaskDetailModal } from '@/components/dashboard/TaskDetailModal';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { captureEvent } from '@/lib/analytics/posthog-client';
import type {
  LaunchChecklistCategory,
  LaunchChecklistCategoryId,
  LaunchChecklistItem,
  LaunchChecklistPriority,
} from '@/lib/launch-checklist';
import { formatDateShort } from '@/lib/utils';
import type { RoadmapPhase, SubscriptionPlan, UserTask } from '@/types/domain';

type ChecklistTab = 'preship' | 'roadmap';

type ReadinessMap = Record<string, { ready: boolean; detail: string }>;

const PRIORITY_BADGES: Record<
  LaunchChecklistPriority,
  { label: string; className: string }
> = {
  must_have: {
    label: 'Must have',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  should_have: {
    label: 'Should have',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  nice_to_have: {
    label: 'Nice to have',
    className: 'border-zinc-200 bg-zinc-50 text-zinc-600',
  },
};

export default function MasterChecklistPage() {
  const [activeTab, setActiveTab] = useState<ChecklistTab>('preship');

  // Roadmap tasks state
  const [phases, setPhases] = useState<RoadmapPhase[]>([]);
  const [tasks, setTasks] = useState<UserTask[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<number | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTask, setActiveTask] = useState<UserTask | null>(null);

  // 68-point pre-ship checklist state
  const [launchCategories, setLaunchCategories] = useState<LaunchChecklistCategory[]>([]);
  const [launchItems, setLaunchItems] = useState<LaunchChecklistItem[]>([]);
  const [completedLaunchIds, setCompletedLaunchIds] = useState<string[]>([]);
  const [readiness, setReadiness] = useState<ReadinessMap>({});
  const [launchCategoryFilter, setLaunchCategoryFilter] = useState<
    LaunchChecklistCategoryId | 'all'
  >('all');
  const [launchPriorityFilter, setLaunchPriorityFilter] = useState<
    LaunchChecklistPriority | 'all'
  >('all');
  const [launchStatusFilter, setLaunchStatusFilter] = useState<'all' | 'done' | 'remaining'>('all');
  const [launchSearch, setLaunchSearch] = useState('');
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadAll() {
    const [tasksRes, launchRes] = await Promise.all([
      fetch('/api/tasks'),
      fetch('/api/checklist/launch'),
    ]);
    const [tasksJson, launchJson] = await Promise.all([
      tasksRes.json(),
      launchRes.json(),
    ]);

    setPhases(tasksJson.phases || []);
    setTasks(tasksJson.tasks || []);
    setEffectivePlan(launchJson.effectivePlan || tasksJson.effectivePlan || 'free');
    setLaunchCategories(launchJson.categories || []);
    setLaunchItems(launchJson.items || []);
    setCompletedLaunchIds(launchJson.completedIds || []);
    setReadiness(launchJson.readiness || {});
  }

  useEffect(() => {
    loadAll().finally(() => setLoading(false));
  }, []);

  async function updateTask(taskId: string, updates: Partial<UserTask>) {
    setError('');
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || 'Could not update task.');
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === taskId ? json.task : t)));
  }

  async function deleteTask(taskId: string) {
    const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
    if (res.ok) setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }

  async function toggleLaunchItem(item: LaunchChecklistItem) {
    setError('');
    setNotice('');
    const nextDone = !completedLaunchIds.includes(item.id);
    // Optimistic update
    setCompletedLaunchIds((prev) =>
      nextDone ? [...prev, item.id] : prev.filter((id) => id !== item.id)
    );

    const res = await fetch('/api/checklist/launch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'toggle',
        itemId: item.id,
        completed: nextDone,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      // Revert optimistic update
      setCompletedLaunchIds((prev) =>
        nextDone ? prev.filter((id) => id !== item.id) : [...prev, item.id]
      );
      setError(json.error || 'Could not update checklist item.');
      return;
    }
    setCompletedLaunchIds(json.completedIds || []);
    captureEvent('launch_checklist_toggled', {
      item_id: item.id,
      category: item.category,
      priority: item.priority,
      completed: nextDone,
    });
  }

  async function runBulkLaunchAction(action: 'apply_verified' | 'sync_to_roadmap') {
    setError('');
    setNotice('');
    setBusyAction(action);
    try {
      const res = await fetch('/api/checklist/launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Action failed.');
        return;
      }
      if (action === 'apply_verified') {
        setCompletedLaunchIds(json.completedIds || []);
        setNotice(`Marked ${json.appliedCount || 0} FounderFlow-verified items complete.`);
      } else {
        setNotice(json.message || 'Must-Have items synced to Roadmap.');
        await loadAll();
      }
    } finally {
      setBusyAction(null);
    }
  }

  const completedLaunchSet = new Set(completedLaunchIds);
  const totalLaunchCount = launchItems.length;
  const completedLaunchCount = launchItems.filter((i) => completedLaunchSet.has(i.id)).length;
  const mustHaveItems = launchItems.filter((i) => i.priority === 'must_have');
  const completedMustHaves = mustHaveItems.filter((i) => completedLaunchSet.has(i.id)).length;
  const isFreePlan = effectivePlan === 'free';

  const filteredLaunchItems = launchItems.filter((item) => {
    if (launchCategoryFilter !== 'all' && item.category !== launchCategoryFilter) return false;
    if (launchPriorityFilter !== 'all' && item.priority !== launchPriorityFilter) return false;
    const isDone = completedLaunchSet.has(item.id);
    if (launchStatusFilter === 'done' && !isDone) return false;
    if (launchStatusFilter === 'remaining' && isDone) return false;
    if (
      launchSearch &&
      !item.title.toLowerCase().includes(launchSearch.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredTasks = tasks.filter((t) => {
    if (phaseFilter !== 'all' && t.phaseNumber !== phaseFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const completedTaskCount = tasks.filter((t) => t.status === 'completed').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading checklist...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Segmented View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Checklist</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {activeTab === 'preship'
              ? `${totalLaunchCount} pre-ship SaaS launch checks across ${launchCategories.length} categories.`
              : 'All tasks generated across your 14-phase roadmap.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('preship')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'preship'
                ? 'bg-zinc-950 text-white'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Pre-Ship Launch ({completedLaunchCount}/{totalLaunchCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('roadmap')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'roadmap'
                ? 'bg-zinc-950 text-white'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Roadmap Tasks ({completedTaskCount}/{tasks.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {activeTab === 'preship' ? (
        <div className="space-y-5">
          {isFreePlan && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2.5 text-xs text-zinc-600">
                <span className="rounded-md bg-zinc-950 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  Free Sample
                </span>
                <span>
                  Analytics & Tracking unlocked. Unlock all {launchCategories.length} categories ({totalLaunchCount} items) &amp; Roadmap sync.
                </span>
              </div>
              <Link
                href="/dashboard/billing?highlight=starter"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
              >
                Unlock All ($5.99/mo)
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Launch Readiness Summary + Quick Sync Actions */}
          <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Rocket className="h-4 w-4 text-[#ff5a00]" />
                  <span className="text-sm font-semibold text-zinc-950">
                    Launch Readiness
                  </span>
                  <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-medium text-rose-700">
                    Must-Haves: {completedMustHaves}/{mustHaveItems.length}
                  </span>
                </div>
                <p className="text-xs text-zinc-500">
                  Clear all {mustHaveItems.length} Must-Have checks before shipping.
                </p>
              </div>

              {!isFreePlan && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => runBulkLaunchAction('apply_verified')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
                  >
                    {busyAction === 'apply_verified' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    Auto-check app setup
                  </button>
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => runBulkLaunchAction('sync_to_roadmap')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                  >
                    {busyAction === 'sync_to_roadmap' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Push Must-Haves to Roadmap
                  </button>
                </div>
              )}
            </div>

            <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-zinc-950 transition-all duration-300"
                style={{
                  width: `${
                    totalLaunchCount > 0
                      ? Math.round((completedLaunchCount / totalLaunchCount) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setLaunchCategoryFilter('all')}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                launchCategoryFilter === 'all'
                  ? 'border-zinc-950 bg-zinc-950 text-white'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-950'
              }`}
            >
              All ({totalLaunchCount})
            </button>
            {launchCategories.map((cat) => {
              const catItems = launchItems.filter((i) => i.category === cat.id);
              const catDone = catItems.filter((i) => completedLaunchSet.has(i.id)).length;
              const locked = isFreePlan && cat.id !== 'analytics';
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setLaunchCategoryFilter(cat.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    launchCategoryFilter === cat.id
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {locked && <Lock className="h-3 w-3 opacity-60" />}
                  <span>{cat.title}</span>
                  <span className="font-mono text-[10px] opacity-70">
                    {catDone}/{catItems.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={launchSearch}
                onChange={(e) => setLaunchSearch(e.target.value)}
                placeholder="Search launch checks..."
                className="w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3.5 py-2 text-xs text-zinc-900"
              />
            </div>
            <select
              value={launchPriorityFilter}
              onChange={(e) =>
                setLaunchPriorityFilter(e.target.value as LaunchChecklistPriority | 'all')
              }
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
            >
              <option value="all">All Priorities</option>
              <option value="must_have">Must have ({mustHaveItems.length})</option>
              <option value="should_have">Should have</option>
              <option value="nice_to_have">Nice to have</option>
            </select>
            <select
              value={launchStatusFilter}
              onChange={(e) =>
                setLaunchStatusFilter(e.target.value as 'all' | 'done' | 'remaining')
              }
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
            >
              <option value="all">All Statuses</option>
              <option value="remaining">Remaining</option>
              <option value="done">Completed</option>
            </select>
          </div>

          {/* Categorized Checklist Table */}
          <div className="space-y-4">
            {launchCategories
              .filter(
                (cat) => launchCategoryFilter === 'all' || cat.id === launchCategoryFilter
              )
              .map((cat) => {
                const items = filteredLaunchItems.filter((i) => i.category === cat.id);
                if (items.length === 0) return null;
                const locked = isFreePlan && cat.id !== 'analytics';
                const catDone = items.filter((i) => completedLaunchSet.has(i.id)).length;

                return (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-zinc-200/80 bg-white overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-4 border-b border-zinc-200/70 bg-zinc-50/70 px-4 py-3">
                      <div>
                        <h2 className="text-xs font-semibold text-zinc-950">{cat.title}</h2>
                        <p className="text-[11px] text-zinc-500">{cat.description}</p>
                      </div>
                      <span className="font-mono text-xs text-zinc-500">
                        {catDone} / {items.length}
                      </span>
                    </div>

                    {locked ? (
                      <div className="px-4 py-6 flex flex-wrap items-center justify-between gap-3 bg-zinc-50/40">
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                          <Lock className="h-3.5 w-3.5 text-zinc-400" />
                          <span>
                            {items.length} launch checks locked on Free preview.
                          </span>
                        </div>
                        <Link
                          href="/dashboard/billing?highlight=starter"
                          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50"
                        >
                          Unlock with Starter
                        </Link>
                      </div>
                    ) : (
                      <div className="divide-y divide-zinc-200/60">
                        {items.map((item) => {
                          const done = completedLaunchSet.has(item.id);
                          const badge = PRIORITY_BADGES[item.priority];
                          const autoState = item.autoCheckKey
                            ? readiness[item.autoCheckKey]
                            : undefined;

                          return (
                            <div
                              key={item.id}
                              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3 hover:bg-zinc-50/70 transition-colors"
                            >
                              <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleLaunchItem(item)}
                                  aria-label={`Toggle ${item.title}`}
                                  className="mt-0.5 sm:mt-0 text-zinc-400 hover:text-emerald-600 cursor-pointer shrink-0"
                                >
                                  {done ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Circle className="h-4 w-4" />
                                  )}
                                </button>
                                <div className="min-w-0">
                                  <div
                                    className={`text-xs font-medium ${
                                      done ? 'line-through text-zinc-400' : 'text-zinc-900'
                                    }`}
                                  >
                                    {item.title}
                                  </div>
                                  {autoState && (
                                    <div className="text-[11px] text-zinc-500 mt-0.5">
                                      {autoState.detail}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                                {autoState && (
                                  <span
                                    className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                                      autoState.ready
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-amber-200 bg-amber-50 text-amber-700'
                                    }`}
                                  >
                                    {autoState.ready ? 'Configured' : 'Needs key/URL'}
                                  </span>
                                )}
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                                {item.actionHref && (
                                  <Link
                                    href={item.actionHref}
                                    className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-700 hover:bg-zinc-50"
                                  >
                                    {item.actionLabel || 'Open'}
                                  </Link>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

            {filteredLaunchItems.length === 0 && (
              <div className="rounded-xl border border-zinc-200/80 bg-white py-10 text-center text-xs text-zinc-400">
                No launch checks match your filters.
              </div>
            )}
          </div>
        </div>
      ) : isFreePlan ? (
        <UpgradePromptCard
          featureTitle="Roadmap Master Checklist"
          requiredPlan="starter"
          description="Subscribe to Starter or Pro to manage all 42+ roadmap tasks in a unified table."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3.5 py-2 text-xs text-zinc-900"
              />
            </div>
            <select
              value={phaseFilter}
              onChange={(e) =>
                setPhaseFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
            >
              <option value="all">All Phases</option>
              {phases.map((p) => (
                <option key={p.phaseNumber} value={p.phaseNumber}>
                  P{p.phaseNumber}: {p.title}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
            >
              <option value="all">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
            >
              <option value="all">All Statuses</option>
              <option value="not_started">Not Started</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] uppercase tracking-wider text-zinc-500">
                    <th className="py-3 px-4">Done</th>
                    <th className="py-3 px-4">Task</th>
                    <th className="py-3 px-4">Phase</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/60 text-xs">
                  {filteredTasks.map((task) => {
                    const done = task.status === 'completed';
                    return (
                      <tr key={task.id} className="hover:bg-zinc-50/80">
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() =>
                              updateTask(task.id, { status: done ? 'not_started' : 'completed' })
                            }
                            className="text-zinc-400 hover:text-emerald-600 cursor-pointer"
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => setActiveTask(task)}
                            className={`text-left font-medium hover:text-zinc-950 hover:underline cursor-pointer ${
                              done ? 'line-through text-zinc-400' : 'text-zinc-900'
                            }`}
                          >
                            {task.title}
                          </button>
                        </td>
                        <td className="py-3 px-4 font-mono text-zinc-500">P{task.phaseNumber}</td>
                        <td className="py-3 px-4 capitalize text-zinc-600">{task.priority}</td>
                        <td className="py-3 px-4 capitalize text-zinc-600">
                          {task.status.replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4 font-mono text-zinc-500">
                          {formatDateShort(task.dueDate)}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-zinc-400">
                        No tasks match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {activeTask && (
            <TaskDetailModal
              task={activeTask}
              onClose={() => setActiveTask(null)}
              onSave={updateTask}
              onDelete={deleteTask}
            />
          )}
        </div>
      )}
    </div>
  );
}
