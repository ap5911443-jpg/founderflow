'use client';

import React, { useEffect, useState } from 'react';
import { HeartHandshake, Loader2, Plus } from 'lucide-react';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { ToolIntegrationsPanel } from '@/components/dashboard/ToolIntegrationsPanel';
import type { RetentionAction, RetentionCategory, RetentionStatus } from '@/types/domain';

const DEFAULT_PLAYBOOKS = [
  {
    title: '24-Hour Non-Activated Signup Nudge',
    category: 'activation' as RetentionCategory,
    trigger: 'User signed up >24h ago without completing core setup',
    plan: 'Send a personal plain-text check-in offering a 5-minute setup Loom.',
  },
  {
    title: 'Failed Card Smart Dunning Flow',
    category: 'churn_prevention' as RetentionCategory,
    trigger: 'invoice.payment_failed webhook received',
    plan: 'Trigger 3 retry reminders over 10 days + in-app Billing Portal banner.',
  },
  {
    title: '60-Day Power User Annual Upgrade Offer',
    category: 'expansion' as RetentionCategory,
    trigger: 'Customer active >60 days with weekly logins',
    plan: 'Offer 2 months free to switch from monthly to annual billing.',
  },
];

export default function RetentionPage() {
  const [actions, setActions] = useState<RetentionAction[]>([]);
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RetentionCategory>('onboarding');
  const [triggerCondition, setTriggerCondition] = useState('');
  const [actionPlan, setActionPlan] = useState('');

  useEffect(() => {
    fetch('/api/retention')
      .then((res) => res.json())
      .then((data) => {
        setLocked(Boolean(data.locked));
        setActions(data.actions || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function createAction(payload: {
    title: string;
    category: RetentionCategory;
    triggerCondition: string;
    actionPlan: string;
  }) {
    const res = await fetch('/api/retention', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok && json.action) {
      setActions((prev) => [json.action, ...prev]);
    }
  }

  async function updateStatus(id: string, status: RetentionStatus) {
    const res = await fetch('/api/retention', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    const json = await res.json();
    if (res.ok && json.action) {
      setActions((prev) => prev.map((a) => (a.id === id ? json.action : a)));
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading retention...
      </div>
    );
  }

  if (locked) {
    return (
      <UpgradePromptCard
        requiredPlan="pro"
        featureTitle="Customer Retention"
        description="Deploy activation triggers, dunning, and cancellation save flows."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Retention</h1>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add Play
        </button>
      </div>

      <ToolIntegrationsPanel
        scope="retention"
        onDataSynced={(result) => {
          if (result.retentionAction) {
            setActions((prev) => [result.retentionAction!, ...prev]);
          }
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {DEFAULT_PLAYBOOKS.map((tpl) => (
          <div key={tpl.title} className="rounded-xl border border-zinc-200/80 bg-white p-4 flex flex-col justify-between gap-3">
            <div>
              <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] uppercase font-mono text-zinc-600">
                {tpl.category.replace('_', ' ')}
              </span>
              <h2 className="mt-2 text-sm font-semibold text-zinc-950">{tpl.title}</h2>
              <p className="mt-1 text-[11px] text-zinc-500">{tpl.plan}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                createAction({
                  title: tpl.title,
                  category: tpl.category,
                  triggerCondition: tpl.trigger,
                  actionPlan: tpl.plan,
                })
              }
              className="rounded-lg border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer"
            >
              + Add Play
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-950">Active Workflows</h2>
        {actions.length === 0 ? (
          <div className="rounded-xl border border-zinc-200/80 bg-white p-8 text-center text-xs text-zinc-500">
            <HeartHandshake className="h-6 w-6 text-zinc-400 mx-auto mb-2" />
            Add a play above or create a custom workflow.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actions.map((a) => (
              <div key={a.id} className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] uppercase font-mono text-zinc-700">
                      {a.category.replace('_', ' ')}
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold text-zinc-900">{a.title}</h3>
                  </div>
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a.id, e.target.value as RetentionStatus)}
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-900"
                  >
                    <option value="planned">Planned</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                {a.triggerCondition && (
                  <div className="text-xs text-zinc-500">
                    <strong className="text-zinc-800">Trigger:</strong> {a.triggerCondition}
                  </div>
                )}
                <p className="text-xs text-zinc-600">{a.actionPlan}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4" onClick={() => setShowModal(false)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createAction({ title, category, triggerCondition, actionPlan });
              setShowModal(false);
              setTitle('');
              setTriggerCondition('');
              setActionPlan('');
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-3.5"
          >
            <h2 className="text-lg font-semibold text-zinc-900">Create Retention Action</h2>
            <input required placeholder="Workflow Title *" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <select value={category} onChange={(e) => setCategory(e.target.value as RetentionCategory)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900">
              <option value="onboarding">Onboarding</option>
              <option value="activation">Activation</option>
              <option value="churn_prevention">Churn Prevention</option>
              <option value="expansion">Expansion</option>
            </select>
            <input placeholder="Trigger condition" value={triggerCondition} onChange={(e) => setTriggerCondition(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <textarea rows={3} placeholder="Action plan..." value={actionPlan} onChange={(e) => setActionPlan(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-full border border-zinc-200 px-4 py-2 text-xs text-zinc-600">Cancel</button>
              <button type="submit" className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">Save Workflow</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
