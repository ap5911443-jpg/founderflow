'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Clock,
  Kanban,
  List,
  Loader2,
  Lock,
  Plus,
  Search,
} from 'lucide-react';
import { TaskDetailModal } from '@/components/dashboard/TaskDetailModal';
import type { RoadmapPhase, SubscriptionPlan, TaskPriority, TaskStatus, UserTask } from '@/types/domain';

export default function RoadmapPage() {
  const [phases, setPhases] = useState<RoadmapPhase[]>([]);
  const [tasks, setTasks] = useState<UserTask[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'timeline' | 'kanban'>('timeline');
  const [selectedPhase, setSelectedPhase] = useState<number | 'all'>('all');
  const [search, setSearch] = useState('');
  const [activeTask, setActiveTask] = useState<UserTask | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newPhase, setNewPhase] = useState(1);
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newDueDate, setNewDueDate] = useState('');
  const [newExplanation, setNewExplanation] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch('/api/tasks');
      const json = await res.json();
      setPhases(json.phases || []);
      setTasks(json.tasks || []);
      setEffectivePlan(json.effectivePlan || 'free');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateTask(taskId: string, updates: Partial<UserTask>) {
    setErrorMsg('');
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || 'Could not update task.');
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === taskId ? json.task : t)));
  }

  async function deleteTask(taskId: string) {
    const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
    if (res.ok) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        phaseNumber: newPhase,
        priority: newPriority,
        dueDate: newDueDate || null,
        explanation: newExplanation,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || 'Could not create task.');
      return;
    }
    setTasks((prev) => [...prev, json.task]);
    setShowNewModal(false);
    setNewTitle('');
    setNewExplanation('');
    setNewDueDate('');
  }

  const filteredTasks = tasks.filter((t) => {
    const matchesPhase = selectedPhase === 'all' || t.phaseNumber === selectedPhase;
    const matchesSearch =
      !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.explanation.toLowerCase().includes(search.toLowerCase());
    return matchesPhase && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading 14-phase roadmap...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Startup Roadmap</h1>
          <p className="text-xs text-zinc-500">
            14 chronological phases taking your SaaS from finished code to scalable revenue.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full border border-zinc-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setView('timeline')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                view === 'timeline' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Timeline
            </button>
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                view === 'kanban' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#ff5a00]" /> Add Custom Task
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          <Link href="/dashboard/billing" className="underline font-semibold text-zinc-900">Upgrade Plan</Link>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roadmap tasks..."
            className="w-full rounded-full border border-zinc-200 bg-white pl-10 pr-4 py-2 text-xs text-zinc-900 placeholder:text-zinc-400"
          />
        </div>
        <select
          value={selectedPhase}
          onChange={(e) => setSelectedPhase(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-900"
        >
          <option value="all">All 14 Phases</option>
          {phases.map((p) => (
            <option key={p.phaseNumber} value={p.phaseNumber}>
              Phase {p.phaseNumber}: {p.title}
            </option>
          ))}
        </select>
      </div>

      {view === 'timeline' ? (
        <div className="space-y-6">
          {phases
            .filter((p) => selectedPhase === 'all' || p.phaseNumber === selectedPhase)
            .map((phase) => {
              const pTasks = filteredTasks.filter((t) => t.phaseNumber === phase.phaseNumber);
              if (search && pTasks.length === 0) return null;
              const doneCount = pTasks.filter((t) => t.status === 'completed').length;
              const isLocked = effectivePlan === 'free' && phase.phaseNumber > 1;

              return (
                <section key={phase.phaseNumber} className="ff-card rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200/70">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 font-mono text-xs font-bold text-white">
                        {phase.phaseNumber}
                      </span>
                      <div>
                        <h2 className="text-base font-semibold text-zinc-900 flex items-center gap-2">
                          {phase.title}
                          {isLocked && <Lock className="h-3.5 w-3.5 text-[#ff5a00]" />}
                        </h2>
                        <p className="text-xs text-zinc-500">{phase.summary}</p>
                      </div>
                    </div>
                    <div className="text-xs font-mono font-semibold text-[#ff5a00]">
                      {doneCount}/{pTasks.length} completed
                    </div>
                  </div>

                  {isLocked ? (
                    <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-zinc-700">
                        Phase {phase.phaseNumber} ({pTasks.length} guided tasks) is included in Starter ($5.99/mo) &amp; Pro ($14.99/mo).
                      </div>
                      <Link
                        href="/dashboard/billing"
                        className="rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 shrink-0"
                      >
                        Unlock All 14 Phases
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {pTasks.map((task) => {
                        const completed = task.status === 'completed';
                        return (
                          <div
                            key={task.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-4 py-3 hover:bg-white transition-colors"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <button
                                type="button"
                                aria-label={`Toggle ${task.title}`}
                                onClick={() =>
                                  updateTask(task.id, {
                                    status: completed ? 'not_started' : 'completed',
                                  })
                                }
                                className="mt-0.5 text-zinc-400 hover:text-emerald-600 cursor-pointer shrink-0"
                              >
                                {completed ? (
                                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                ) : (
                                  <Circle className="h-5 w-5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveTask(task)}
                                className="text-left min-w-0 cursor-pointer"
                              >
                                <div
                                  className={`text-sm font-medium ${
                                    completed ? 'line-through text-zinc-400' : 'text-zinc-900'
                                  }`}
                                >
                                  {task.title}
                                </div>
                                <div className="text-xs text-zinc-500 line-clamp-1 mt-0.5">
                                  {task.explanation}
                                </div>
                              </button>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                              {task.isOptional && (
                                <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] text-zinc-600">
                                  Optional
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500">
                                <Clock className="h-3 w-3" /> {task.estimatedMinutes}m
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveTask(task)}
                                className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] font-medium text-zinc-700 hover:text-zinc-900 cursor-pointer"
                              >
                                Details
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {(
            [
              { key: 'not_started', label: 'Not Started', color: 'text-zinc-600' },
              { key: 'in_progress', label: 'In Progress', color: 'text-[#ff5a00]' },
              { key: 'completed', label: 'Completed', color: 'text-emerald-600' },
              { key: 'blocked', label: 'Blocked', color: 'text-rose-600' },
            ] as { key: TaskStatus; label: string; color: string }[]
          ).map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className="ff-card rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold uppercase tracking-wider ${col.color}`}>
                    {col.label}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-[10px] text-zinc-600">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setActiveTask(t)}
                      className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 hover:border-zinc-400 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 mb-1">
                        <span>Phase {t.phaseNumber}</span>
                        <span className="capitalize">{t.priority}</span>
                      </div>
                      <div className="text-xs font-semibold text-zinc-900">{t.title}</div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <div className="text-xs text-zinc-400 py-4 text-center">No tasks</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTask && (
        <TaskDetailModal
          task={activeTask}
          onClose={() => setActiveTask(null)}
          onSave={updateTask}
          onDelete={deleteTask}
        />
      )}

      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
          onClick={() => setShowNewModal(false)}
        >
          <form
            onSubmit={handleCreateTask}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold text-zinc-900">Add Custom Roadmap Task</h2>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Task title *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Reach out to 10 DevOps influencers"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Phase</label>
                <select
                  value={newPhase}
                  onChange={(e) => setNewPhase(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
                >
                  {phases.map((p) => (
                    <option key={p.phaseNumber} value={p.phaseNumber}>
                      P{p.phaseNumber}: {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Due date</label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-full border border-zinc-200 px-4 py-2 text-xs text-zinc-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
