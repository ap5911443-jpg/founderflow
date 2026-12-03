'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink, Loader2, Plus, Swords, Trash2 } from 'lucide-react';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import type { Competitor } from '@/types/domain';

export default function CompetitorResearchPage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [category, setCategory] = useState('');
  const [pricing, setPricing] = useState('');
  const [positioning, setPositioning] = useState('');
  const [strengthsText, setStrengthsText] = useState('');
  const [weaknessesText, setWeaknessesText] = useState('');
  const [channelsText, setChannelsText] = useState('');

  useEffect(() => {
    fetch('/api/competitors')
      .then((res) => res.json())
      .then((data) => {
        setLocked(Boolean(data.locked));
        setCompetitors(data.competitors || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/competitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        website,
        category,
        pricing,
        positioning,
        strengths: strengthsText.split(',').map((s) => s.trim()).filter(Boolean),
        weaknesses: weaknessesText.split(',').map((s) => s.trim()).filter(Boolean),
        marketingChannels: channelsText.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    const json = await res.json();
    if (res.ok && json.competitor) {
      setCompetitors((prev) => [json.competitor, ...prev]);
      setShowModal(false);
      setName('');
      setWebsite('');
      setPricing('');
      setPositioning('');
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/competitors?id=${id}`, { method: 'DELETE' });
    if (res.ok) setCompetitors((prev) => prev.filter((c) => c.id !== id));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading competitor research...
      </div>
    );
  }

  if (locked) {
    return (
      <UpgradePromptCard
        requiredPlan="pro"
        featureTitle="Competitor Research & Comparison"
        description="Track competitor pricing, positioning, strengths, weaknesses, and marketing channels side-by-side."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Competitor Research</h1>
          <p className="text-xs text-zinc-500">Benchmark pricing, positioning gaps, and acquisition channels.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-[#ff5a00]" /> Add Competitor
        </button>
      </div>

      {competitors.length === 0 ? (
        <div className="ff-card rounded-2xl p-10 text-center space-y-3">
          <Swords className="h-8 w-8 text-[#ff5a00] mx-auto" />
          <h2 className="text-lg font-semibold text-zinc-900">No competitors tracked yet</h2>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            Add 3-5 alternatives in your category to compare pricing, strengths, weaknesses, and marketing channels.
          </p>
          <button type="button" onClick={() => setShowModal(true)} className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">
            Add First Competitor
          </button>
        </div>
      ) : (
        <div className="ff-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] uppercase text-zinc-500">
                  <th className="py-3 px-4">Competitor</th>
                  <th className="py-3 px-4">Pricing</th>
                  <th className="py-3 px-4">Positioning</th>
                  <th className="py-3 px-4">Strengths</th>
                  <th className="py-3 px-4">Weaknesses / Gaps</th>
                  <th className="py-3 px-4">Channels</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60">
                {competitors.map((c) => (
                  <tr key={c.id} className="align-top">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-zinc-900">{c.name}</div>
                      {c.website && (
                        <a href={c.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[#ff5a00] mt-0.5">
                          Site <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-emerald-700 font-medium">{c.pricing || '—'}</td>
                    <td className="py-3.5 px-4 text-zinc-600 max-w-xs">{c.positioning || '—'}</td>
                    <td className="py-3.5 px-4 text-zinc-600">{c.strengths.join(', ') || '—'}</td>
                    <td className="py-3.5 px-4 text-[#ff5a00]">{c.weaknesses.join(', ') || '—'}</td>
                    <td className="py-3.5 px-4 text-zinc-700">{c.marketingChannels.join(', ') || '—'}</td>
                    <td className="py-3.5 px-4">
                      <button type="button" onClick={() => handleDelete(c.id)} className="text-zinc-400 hover:text-rose-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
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
          <form onSubmit={handleCreate} onClick={(e) => e.stopPropagation()} className="bg-white border border-zinc-200 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-semibold text-zinc-900">Add Competitor</h2>
            <input required placeholder="Company Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input placeholder="Website URL" value={website} onChange={(e) => setWebsite(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              <input placeholder="Pricing (e.g. $29-$99/mo)" value={pricing} onChange={(e) => setPricing(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input placeholder="Core positioning" value={positioning} onChange={(e) => setPositioning(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input placeholder="Strengths (comma separated)" value={strengthsText} onChange={(e) => setStrengthsText(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input placeholder="Weaknesses / gaps (comma separated)" value={weaknessesText} onChange={(e) => setWeaknessesText(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input placeholder="Marketing channels (comma separated)" value={channelsText} onChange={(e) => setChannelsText(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-full border border-zinc-200 px-4 py-2 text-xs text-zinc-600">Cancel</button>
              <button type="submit" className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">Save Competitor</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
