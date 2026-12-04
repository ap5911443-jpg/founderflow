'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Loader2, Search } from 'lucide-react';
import { TaskDetailModal } from '@/components/dashboard/TaskDetailModal';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { formatDateShort } from '@/lib/utils';
import type { RoadmapPhase, SubscriptionPlan, UserTask } from '@/types/domain';

export default function MasterChecklistPage() {
  const [phases, setPhases] = useState<RoadmapPhase[]>([]);
  const [tasks, setTasks] = useState<UserTask[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<number | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTask, setActiveTask] = useState<UserTask | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/tasks')
      .then((res) => res.json())
      .then((data) => {
        setPhases(data.phases || []);
        setTasks(data.tasks || []);
        setEffectivePlan(data.effectivePlan || 'free');
      })
      .finally(() => setLoading(false));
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

  const filtered = tasks.filter((t) => {
    if (phaseFilter !== 'all' && t.phaseNumber !== phaseFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading master checklist...
      </div>
    );
  }

  if (effectivePlan === 'free') {
    return (
      <UpgradePromptCard
        featureTitle="Master Checklist"
        requiredPlan="starter"
        description="Subscribe to Starter ($5.99/mo) or Pro ($14.99/mo) to view, filter, and complete your startup launch checklist tasks."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Master Checklist</h1>
          <p className="text-xs text-zinc-500">
            {completedCount} of {tasks.length} tasks completed across all phases.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-full border border-zinc-200 bg-white pl-10 pr-3.5 py-2 text-xs text-zinc-900"
          />
        </div>
        <select
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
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
          className="rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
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
          className="rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
        >
          <option value="all">All Statuses</option>
          <option value="not_started">Not Started</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      <div className="ff-card rounded-2xl overflow-hidden">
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
              {filtered.map((task) => {
                const done = task.status === 'completed';
                return (
                  <tr key={task.id} className="hover:bg-zinc-50/80">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => updateTask(task.id, { status: done ? 'not_started' : 'completed' })}
                        className="text-zinc-400 hover:text-emerald-600 cursor-pointer"
                      >
                        {done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4" />}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setActiveTask(task)}
                        className={`text-left font-medium hover:text-[#ff5a00] cursor-pointer ${
                          done ? 'line-through text-zinc-400' : 'text-zinc-900'
                        }`}
                      >
                        {task.title}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-500">P{task.phaseNumber}</td>
                    <td className="py-3 px-4 capitalize text-zinc-600">{task.priority}</td>
                    <td className="py-3 px-4 capitalize text-zinc-600">{task.status.replace('_', ' ')}</td>
                    <td className="py-3 px-4 font-mono text-zinc-500">{formatDateShort(task.dueDate)}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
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
  );
}
