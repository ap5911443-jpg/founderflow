'use client';

import React, { useState } from 'react';
import { Clock, ExternalLink, Loader2, Trash2, Wrench, X } from 'lucide-react';
import type { TaskPriority, TaskStatus, UserTask } from '@/types/domain';

export function TaskDetailModal({
  task,
  onClose,
  onSave,
  onDelete,
}: {
  task: UserTask;
  onClose: () => void;
  onSave: (taskId: string, updates: Partial<UserTask>) => Promise<void>;
  onDelete?: (taskId: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [notes, setNotes] = useState(task.notes || '');
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(task.id, {
        status,
        priority,
        dueDate: dueDate || null,
        notes,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-zinc-200 shadow-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200/70">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#ff5a00] font-mono">
              <span>Phase {task.phaseNumber}</span>
              {task.isOptional && (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-600">
                  Optional
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <Clock className="h-3 w-3" /> {task.estimatedMinutes}m
              </span>
            </div>
            <h2 className="mt-1 text-xl font-semibold text-zinc-900">{task.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-200 p-2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          {task.explanation && (
            <div>
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Explanation
              </div>
              <p className="mt-1 text-zinc-700 leading-relaxed">{task.explanation}</p>
            </div>
          )}

          {task.whyItMatters && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-3.5">
              <div className="text-xs font-semibold text-[#ff5a00]">Why it matters</div>
              <p className="mt-1 text-xs sm:text-sm text-zinc-700">{task.whyItMatters}</p>
            </div>
          )}

          {task.steps.length > 0 && (
            <div>
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Step-by-step instructions
              </div>
              <ol className="space-y-1.5">
                {task.steps.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-zinc-700">
                    <span className="font-mono font-semibold text-[#ff5a00]">{idx + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {task.recommendedTools.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                <Wrench className="h-3.5 w-3.5" /> Tools:
              </span>
              {task.recommendedTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700"
                >
                  {tool}
                </span>
              ))}
            </div>
          )}

          {task.externalResources.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {task.externalResources.map((r) => (
                <a
                  key={r.url}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-800 hover:bg-zinc-50"
                >
                  {r.label}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          )}

          {task.completionCriteria && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <strong>Completion Criteria:</strong> {task.completionCriteria}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4 pt-3 border-t border-zinc-200/70">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Due date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1">Personal notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add links, decisions, or notes..."
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              {task.isCustom && onDelete ? (
                <button
                  type="button"
                  onClick={() => onDelete(task.id).then(onClose)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete task
                </button>
              ) : (
                <span />
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
