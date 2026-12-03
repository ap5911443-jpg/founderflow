'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FlaskConical, Loader2, Plus, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { formatCurrencyCents } from '@/lib/utils';
import type { ExperimentStatus, MarketingExperiment, SubscriptionPlan } from '@/types/domain';

export default function MarketingExperimentsPage() {
  const [experiments, setExperiments] = useState<MarketingExperiment[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [limit, setLimit] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState('Cold Email');
  const [objective, setObjective] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const [budgetDollars, setBudgetDollars] = useState('0');
  const [visitors, setVisitors] = useState('0');
  const [signups, setSignups] = useState('0');
  const [activatedUsers, setActivatedUsers] = useState('0');
  const [payingCustomers, setPayingCustomers] = useState('0');
  const [status, setStatus] = useState<ExperimentStatus>('running');
  const [lessonsLearned, setLessonsLearned] = useState('');

  useEffect(() => {
    fetch('/api/experiments')
      .then((res) => res.json())
      .then((data) => {
        setExperiments(data.experiments || []);
        setEffectivePlan(data.effectivePlan || 'free');
        setLimit(data.limit ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    const res = await fetch('/api/experiments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        channel,
        objective,
        hypothesis,
        budgetCents: Math.round((Number(budgetDollars) || 0) * 100),
        visitors: Number(visitors) || 0,
        signups: Number(signups) || 0,
        activatedUsers: Number(activatedUsers) || 0,
        payingCustomers: Number(payingCustomers) || 0,
        status,
        lessonsLearned,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || 'Unable to create experiment.');
      return;
    }
    setExperiments((prev) => [json.experiment, ...prev]);
    setShowModal(false);
    setTitle('');
    setObjective('');
    setHypothesis('');
    setLessonsLearned('');
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/experiments/${id}`, { method: 'DELETE' });
    if (res.ok) setExperiments((prev) => prev.filter((e) => e.id !== id));
  }

  async function handleStatusChange(id: string, nextStatus: ExperimentStatus) {
    const res = await fetch(`/api/experiments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (res.ok && json.experiment) {
      setExperiments((prev) => prev.map((e) => (e.id === id ? json.experiment : e)));
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading experiments...
      </div>
    );
  }

  if (effectivePlan === 'free') {
    return (
      <UpgradePromptCard
        requiredPlan="starter"
        featureTitle="Marketing Experiment Tracker"
        description="Form hypotheses, track budgets, visitors, signups, CAC, and lessons learned across every marketing channel."
      />
    );
  }

  const chartData = experiments.map((ex) => ({
    name: ex.title.slice(0, 18),
    signups: ex.signups,
    paying: ex.payingCustomers,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Marketing Experiments</h1>
          <p className="text-xs text-zinc-500">
            {limit ? `Starter plan: ${experiments.length}/${limit} experiments used.` : 'Pro plan: Unlimited experiments.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-[#ff5a00]" /> New Experiment
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          <Link href="/dashboard/billing?highlight=pro" className="underline font-semibold text-zinc-900">
            Upgrade to Pro
          </Link>
        </div>
      )}

      {experiments.length > 0 && (
        <div className="ff-card rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-zinc-900 mb-4">Signups vs Paying Customers by Experiment</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(24,24,27,0.08)" />
                <XAxis dataKey="name" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e4e4e7', borderRadius: '12px', fontSize: '12px', color: '#18181b' }} />
                <Bar dataKey="signups" fill="#18181b" radius={[6, 6, 0, 0]} name="Signups" />
                <Bar dataKey="paying" fill="#ff5a00" radius={[6, 6, 0, 0]} name="Paying Customers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {experiments.length === 0 ? (
        <div className="ff-card rounded-2xl p-10 text-center space-y-3">
          <FlaskConical className="h-8 w-8 text-[#ff5a00] mx-auto" />
          <h2 className="text-lg font-semibold text-zinc-900">No marketing experiments logged yet</h2>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            Start tracking your channel tests with hypotheses, spend, signups, and real CAC calculations.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Log First Experiment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {experiments.map((ex) => {
            const costPerSignup = ex.signups > 0 ? Math.round(ex.budgetCents / ex.signups) : 0;
            const cac = ex.payingCustomers > 0 ? Math.round(ex.budgetCents / ex.payingCustomers) : 0;
            return (
              <div key={ex.id} className="ff-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-mono text-zinc-700">
                      {ex.channel}
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold text-zinc-900">{ex.title}</h3>
                    {ex.hypothesis && <p className="mt-1 text-xs text-zinc-500">{ex.hypothesis}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={ex.status}
                      onChange={(e) => handleStatusChange(ex.id, e.target.value as ExperimentStatus)}
                      className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] text-zinc-900"
                    >
                      <option value="planned">Planned</option>
                      <option value="running">Running</option>
                      <option value="completed">Completed</option>
                      <option value="paused">Paused</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(ex.id)}
                      className="rounded-lg p-1 text-zinc-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2 border-t border-zinc-200/70 text-center">
                  <div className="rounded-lg bg-zinc-50 p-2">
                    <div className="text-[10px] text-zinc-500">Budget</div>
                    <div className="text-xs font-semibold text-zinc-900">{formatCurrencyCents(ex.budgetCents)}</div>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2">
                    <div className="text-[10px] text-zinc-500">Visitors</div>
                    <div className="text-xs font-semibold text-zinc-900">{ex.visitors}</div>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2">
                    <div className="text-[10px] text-zinc-500">Signups</div>
                    <div className="text-xs font-semibold text-zinc-900">{ex.signups}</div>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2">
                    <div className="text-[10px] text-zinc-500">Paid</div>
                    <div className="text-xs font-semibold text-emerald-700">{ex.payingCustomers}</div>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2">
                    <div className="text-[10px] text-zinc-500">$/Signup</div>
                    <div className="text-xs font-semibold text-zinc-900">{formatCurrencyCents(costPerSignup)}</div>
                  </div>
                  <div className="rounded-lg bg-orange-50 p-2">
                    <div className="text-[10px] text-[#ff5a00]">CAC</div>
                    <div className="text-xs font-semibold text-[#ff5a00]">{formatCurrencyCents(cac)}</div>
                  </div>
                </div>

                {ex.lessonsLearned && (
                  <p className="text-xs text-zinc-600 bg-zinc-50 rounded-xl p-2.5">
                    <strong className="text-zinc-900">Lessons:</strong> {ex.lessonsLearned}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200 shadow-2xl w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold text-zinc-900">Log Marketing Experiment</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Title *</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Channel *</label>
                <input required value={channel} onChange={(e) => setChannel(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-600 mb-1">Objective</label>
              <input value={objective} onChange={(e) => setObjective(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <div>
              <label className="block text-xs text-zinc-600 mb-1">Hypothesis</label>
              <textarea rows={2} value={hypothesis} onChange={(e) => setHypothesis(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Budget ($)</label>
                <input type="number" min="0" value={budgetDollars} onChange={(e) => setBudgetDollars(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Visitors</label>
                <input type="number" min="0" value={visitors} onChange={(e) => setVisitors(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Signups</label>
                <input type="number" min="0" value={signups} onChange={(e) => setSignups(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Activated</label>
                <input type="number" min="0" value={activatedUsers} onChange={(e) => setActivatedUsers(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Paying Customers</label>
                <input type="number" min="0" value={payingCustomers} onChange={(e) => setPayingCustomers(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 mb-1">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as ExperimentStatus)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900">
                  <option value="planned">Planned</option>
                  <option value="running">Running</option>
                  <option value="completed">Completed</option>
                  <option value="paused">Paused</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-600 mb-1">Lessons learned</label>
              <textarea rows={2} value={lessonsLearned} onChange={(e) => setLessonsLearned(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-full border border-zinc-200 px-4 py-2 text-xs text-zinc-600">Cancel</button>
              <button type="submit" className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">Save Experiment</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
