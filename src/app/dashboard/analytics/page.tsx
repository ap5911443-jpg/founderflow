'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Info, Loader2, Plus, Trash2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { ToolIntegrationsPanel } from '@/components/dashboard/ToolIntegrationsPanel';
import { PostHogOverviewSection } from '@/components/analytics/PostHogOverviewSection';
import { formatCurrencyCents, formatDateShort } from '@/lib/utils';
import type { AnalyticsSnapshot } from '@/types/domain';

export default function AnalyticsPage() {
  const [snapshots, setSnapshots] = useState<AnalyticsSnapshot[]>([]);
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [posthogRefreshKey, setPosthogRefreshKey] = useState(0);

  const [recordedDate, setRecordedDate] = useState(new Date().toISOString().slice(0, 10));
  const [totalCustomers, setTotalCustomers] = useState('0');
  const [activeUsers, setActiveUsers] = useState('0');
  const [newSignups, setNewSignups] = useState('0');
  const [mrrDollars, setMrrDollars] = useState('0');
  const [churnRate, setChurnRate] = useState('0');
  const [cacDollars, setCacDollars] = useState('0');
  const [ltvDollars, setLtvDollars] = useState('0');
  const [conversionRate, setConversionRate] = useState('0');
  const [retentionRate, setRetentionRate] = useState('100');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((data) => {
        setLocked(Boolean(data.locked));
        setSnapshots(data.snapshots || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recordedDate,
        sourceLabel: 'Manual founder entry',
        totalCustomers: Number(totalCustomers) || 0,
        activeUsers: Number(activeUsers) || 0,
        newSignups: Number(newSignups) || 0,
        mrrCents: Math.round((Number(mrrDollars) || 0) * 100),
        churnRate: Number(churnRate) || 0,
        cacCents: Math.round((Number(cacDollars) || 0) * 100),
        ltvCents: Math.round((Number(ltvDollars) || 0) * 100),
        conversionRate: Number(conversionRate) || 0,
        retentionRate: Number(retentionRate) || 0,
        notes,
      }),
    });
    const json = await res.json();
    if (res.ok && json.snapshot) {
      setSnapshots((prev) =>
        [...prev, json.snapshot].sort((a, b) => a.recordedDate.localeCompare(b.recordedDate))
      );
      setShowModal(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/analytics?id=${id}`, { method: 'DELETE' });
    if (res.ok) setSnapshots((prev) => prev.filter((s) => s.id !== id));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading analytics...
      </div>
    );
  }

  if (locked) {
    return (
      <UpgradePromptCard
        requiredPlan="pro"
        featureTitle="Analytics"
        description="Track MRR, ARR, churn, CAC, LTV, and retention snapshots."
      />
    );
  }

  const latest = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
  const chartSeries = snapshots.map((s) => ({
    date: s.recordedDate,
    mrr: Number((s.mrrCents / 100).toFixed(2)),
    customers: s.totalCustomers,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Analytics</h1>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Log Snapshot
        </button>
      </div>

      <ToolIntegrationsPanel
        scope="analytics"
        onDataSynced={(result) => {
          setPosthogRefreshKey((k) => k + 1);
          if (result.snapshot) {
            setSnapshots((prev) =>
              [...prev, result.snapshot!].sort((a, b) => a.recordedDate.localeCompare(b.recordedDate))
            );
          }
        }}
      />

      <PostHogOverviewSection refreshTrigger={posthogRefreshKey} />

      {latest && (
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-2.5 flex items-center justify-between text-xs text-zinc-600">
          <span className="inline-flex items-center gap-2">
            <Info className="h-3.5 w-3.5 text-zinc-400" />
            Source: <strong className="text-zinc-900">{latest.sourceLabel}</strong>
          </span>
          <span className="font-mono text-zinc-500">{formatDateShort(latest.recordedDate)}</span>
        </div>
      )}

      {!latest ? (
        <div className="rounded-xl border border-zinc-200/80 bg-white p-10 text-center space-y-3">
          <BarChart3 className="h-6 w-6 text-zinc-400 mx-auto" />
          <h2 className="text-sm font-semibold text-zinc-950">No snapshots yet</h2>
          <button type="button" onClick={() => setShowModal(true)} className="rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white cursor-pointer">
            Log Snapshot
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {[
              { label: 'Total Customers', value: String(latest.totalCustomers) },
              { label: 'Active Users', value: String(latest.activeUsers) },
              { label: 'New Signups', value: String(latest.newSignups) },
              { label: 'MRR', value: formatCurrencyCents(latest.mrrCents) },
              { label: 'ARR (MRR × 12)', value: formatCurrencyCents(latest.mrrCents * 12) },
              { label: 'Churn Rate', value: `${latest.churnRate}%` },
              { label: 'CAC', value: formatCurrencyCents(latest.cacCents) },
              { label: 'LTV', value: formatCurrencyCents(latest.ltvCents) },
              { label: 'Conversion Rate', value: `${latest.conversionRate}%` },
              { label: 'Retention Rate', value: `${latest.retentionRate}%` },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-zinc-200/80 bg-white p-4">
                <div className="text-[11px] text-zinc-500">{kpi.label}</div>
                <div className="mt-1.5 text-lg font-semibold text-zinc-950">{kpi.value}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-white p-5">
            <h2 className="text-sm font-semibold text-zinc-950 mb-4">MRR Progression ($)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSeries}>
                  <defs>
                    <linearGradient id="realMrrGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#18181b" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#18181b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(24,24,27,0.06)" />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                  <YAxis stroke="#71717a" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e4e4e7', borderRadius: '10px', fontSize: '12px', color: '#18181b' }} />
                  <Area type="monotone" dataKey="mrr" stroke="#18181b" strokeWidth={2} fill="url(#realMrrGrad)" name="MRR ($)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] uppercase text-zinc-500">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Customers</th>
                    <th className="py-3 px-4">MRR</th>
                    <th className="py-3 px-4">Churn</th>
                    <th className="py-3 px-4">Retention</th>
                    <th className="py-3 px-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/60">
                  {snapshots.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-mono text-zinc-900">{s.recordedDate}</td>
                      <td className="py-3 px-4 text-zinc-500">{s.sourceLabel}</td>
                      <td className="py-3 px-4 text-zinc-700">{s.totalCustomers}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-700">{formatCurrencyCents(s.mrrCents)}</td>
                      <td className="py-3 px-4 text-zinc-600">{s.churnRate}%</td>
                      <td className="py-3 px-4 text-zinc-900 font-semibold">{s.retentionRate}%</td>
                      <td className="py-3 px-4">
                        <button type="button" onClick={() => handleDelete(s.id)} className="text-zinc-400 hover:text-rose-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4" onClick={() => setShowModal(false)}>
          <form onSubmit={handleAdd} onClick={(e) => e.stopPropagation()} className="bg-white border border-zinc-200 shadow-2xl w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl p-6 space-y-3.5">
            <h2 className="text-lg font-semibold text-zinc-900">Record Business Metrics Snapshot</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Date</label>
                <input type="date" required value={recordedDate} onChange={(e) => setRecordedDate(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">MRR ($)</label>
                <input type="number" step="0.01" min="0" value={mrrDollars} onChange={(e) => setMrrDollars(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Total Customers</label>
                <input type="number" min="0" value={totalCustomers} onChange={(e) => setTotalCustomers(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Active Users</label>
                <input type="number" min="0" value={activeUsers} onChange={(e) => setActiveUsers(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">New Signups</label>
                <input type="number" min="0" value={newSignups} onChange={(e) => setNewSignups(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Churn Rate (%)</label>
                <input type="number" step="0.1" min="0" max="100" value={churnRate} onChange={(e) => setChurnRate(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">CAC ($)</label>
                <input type="number" step="0.01" min="0" value={cacDollars} onChange={(e) => setCacDollars(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">LTV ($)</label>
                <input type="number" step="0.01" min="0" value={ltvDollars} onChange={(e) => setLtvDollars(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Conversion Rate (%)</label>
                <input type="number" step="0.1" min="0" max="100" value={conversionRate} onChange={(e) => setConversionRate(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Retention Rate (%)</label>
                <input type="number" step="0.1" min="0" max="100" value={retentionRate} onChange={(e) => setRetentionRate(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              </div>
            </div>
            <textarea rows={2} placeholder="Optional notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-zinc-200 px-3.5 py-2 text-xs text-zinc-600">Cancel</button>
              <button type="submit" className="rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white cursor-pointer">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
