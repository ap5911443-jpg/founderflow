'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Kanban, Loader2, Plus, Table2, Trash2, Users } from 'lucide-react';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { formatCurrencyCents, formatDateShort } from '@/lib/utils';
import type { CrmLead, LeadStatus, SubscriptionPlan } from '@/types/domain';

const LEAD_STATUSES: { key: LeadStatus; label: string; color: string }[] = [
  { key: 'lead', label: 'Lead', color: 'text-zinc-600' },
  { key: 'contacted', label: 'Contacted', color: 'text-sky-700' },
  { key: 'replied', label: 'Replied', color: 'text-zinc-900' },
  { key: 'demo_booked', label: 'Demo Booked', color: 'text-[#ff5a00]' },
  { key: 'converted', label: 'Converted', color: 'text-emerald-700' },
  { key: 'lost', label: 'Lost', color: 'text-rose-600' },
];

export default function CustomerCrmPage() {
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [limit, setLimit] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [contactSource, setContactSource] = useState('Cold Email');
  const [followUpDate, setFollowUpDate] = useState('');
  const [revenueDollars, setRevenueDollars] = useState('0');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetch('/api/crm')
      .then((res) => res.json())
      .then((data) => {
        setLeads(data.leads || []);
        setEffectivePlan(data.effectivePlan || 'free');
        setLimit(data.limit ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    const res = await fetch('/api/crm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        company,
        email,
        contactSource,
        followUpDate: followUpDate || null,
        revenueCents: Math.round((Number(revenueDollars) || 0) * 100),
        notes,
        status: 'lead',
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || 'Could not add lead.');
      return;
    }
    setLeads((prev) => [json.lead, ...prev]);
    setShowModal(false);
    setName('');
    setCompany('');
    setEmail('');
    setNotes('');
  }

  async function updateLeadStatus(id: string, status: LeadStatus) {
    const res = await fetch(`/api/crm/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        demoBooked: status === 'demo_booked',
        converted: status === 'converted',
      }),
    });
    const json = await res.json();
    if (res.ok && json.lead) {
      setLeads((prev) => prev.map((l) => (l.id === id ? json.lead : l)));
    }
  }

  async function deleteLead(id: string) {
    const res = await fetch(`/api/crm/${id}`, { method: 'DELETE' });
    if (res.ok) setLeads((prev) => prev.filter((l) => l.id !== id));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading Customer CRM...
      </div>
    );
  }

  if (effectivePlan === 'free') {
    return (
      <UpgradePromptCard
        requiredPlan="starter"
        featureTitle="Customer Acquisition CRM"
        description="Manage outreach contacts, follow-up reminders, booked demos, and converted customer revenue."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Customer Acquisition CRM</h1>
          <p className="text-xs text-zinc-500">
            {limit ? `Starter plan: ${leads.length}/${limit} leads.` : 'Pro plan: Unlimited leads & revenue tracking.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-full border border-zinc-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                view === 'kanban' ? 'bg-zinc-900 text-white' : 'text-zinc-500'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" /> Pipeline
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                view === 'table' ? 'bg-zinc-900 text-white' : 'text-zinc-500'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" /> Table
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#ff5a00]" /> Add Lead
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          <Link href="/dashboard/billing?highlight=pro" className="underline font-semibold text-zinc-900">
            Upgrade to Pro
          </Link>
        </div>
      )}

      {leads.length === 0 ? (
        <div className="ff-card rounded-2xl p-10 text-center space-y-3">
          <Users className="h-8 w-8 text-[#ff5a00] mx-auto" />
          <h2 className="text-lg font-semibold text-zinc-900">Your CRM pipeline is ready</h2>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            Add your first prospect from cold email, LinkedIn, Reddit, or beta invites to track outreach and conversions.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add First Lead
          </button>
        </div>
      ) : view === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {LEAD_STATUSES.map((col) => {
            const colLeads = leads.filter((l) => l.status === col.key);
            return (
              <div key={col.key} className="ff-card rounded-2xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className={`text-[11px] font-bold uppercase ${col.color}`}>{col.label}</span>
                  <span className="text-[10px] font-mono text-zinc-400">{colLeads.length}</span>
                </div>
                <div className="space-y-2">
                  {colLeads.map((l) => (
                    <div key={l.id} className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 space-y-2">
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 truncate">{l.name}</div>
                          <div className="text-[10px] text-zinc-500 truncate">{l.company || l.contactSource}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteLead(l.id)}
                          className="text-zinc-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      {l.revenueCents > 0 && (
                        <div className="text-[10px] font-mono font-semibold text-emerald-700">
                          {formatCurrencyCents(l.revenueCents)}
                        </div>
                      )}
                      <select
                        value={l.status}
                        onChange={(e) => updateLeadStatus(l.id, e.target.value as LeadStatus)}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[10px] text-zinc-800"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="ff-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] uppercase text-zinc-500">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Follow-up</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Revenue</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-zinc-50/80">
                    <td className="py-3 px-4 font-semibold text-zinc-900">{l.name}</td>
                    <td className="py-3 px-4 text-zinc-600">{l.company || '—'}</td>
                    <td className="py-3 px-4 text-zinc-500">{l.contactSource}</td>
                    <td className="py-3 px-4 font-mono text-zinc-500">{formatDateShort(l.followUpDate)}</td>
                    <td className="py-3 px-4">
                      <select
                        value={l.status}
                        onChange={(e) => updateLeadStatus(l.id, e.target.value as LeadStatus)}
                        className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-emerald-700">{formatCurrencyCents(l.revenueCents)}</td>
                    <td className="py-3 px-4">
                      <button type="button" onClick={() => deleteLead(l.id)} className="text-zinc-400 hover:text-rose-600 cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4" onClick={() => setShowModal(false)}>
          <form onSubmit={handleCreate} onClick={(e) => e.stopPropagation()} className="bg-white border border-zinc-200 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-3.5">
            <h2 className="text-lg font-semibold text-zinc-900">Add Customer Lead</h2>
            <input required placeholder="Contact Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input placeholder="Source (e.g. X, Cold Email)" value={contactSource} onChange={(e) => setContactSource(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              <input type="number" min="0" placeholder="Est. Revenue ($)" value={revenueDollars} onChange={(e) => setRevenueDollars(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">Follow-up Date</label>
              <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <textarea rows={2} placeholder="Notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-full border border-zinc-200 px-4 py-2 text-xs text-zinc-600">Cancel</button>
              <button type="submit" className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">Save Lead</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
