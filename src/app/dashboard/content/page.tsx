'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Kanban, Loader2, Plus, Table2, Trash2 } from 'lucide-react';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { formatDateShort } from '@/lib/utils';
import type { ContentItem, ContentPlatform, ContentStatus, SubscriptionPlan } from '@/types/domain';

const PLATFORMS: { id: ContentPlatform; label: string }[] = [
  { id: 'x', label: 'X' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'reddit', label: 'Reddit' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'blog', label: 'Blog' },
];

export default function ContentCalendarPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [limit, setLimit] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'calendar' | 'board' | 'table'>('board');
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<ContentPlatform>('x');
  const [format, setFormat] = useState('Post');
  const [publishDate, setPublishDate] = useState('');
  const [campaign, setCampaign] = useState('');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    fetch('/api/content')
      .then((res) => res.json())
      .then((data) => {
        setItems(data.items || []);
        setEffectivePlan(data.effectivePlan || 'free');
        setLimit(data.limit ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    const res = await fetch('/api/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        platform,
        format,
        publishDate: publishDate || null,
        campaign,
        draft,
        status: publishDate ? 'scheduled' : 'idea',
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || 'Could not create content item.');
      return;
    }
    setItems((prev) => [...prev, json.item]);
    setShowModal(false);
    setTitle('');
    setDraft('');
  }

  async function updateStatus(id: string, status: ContentStatus) {
    const res = await fetch(`/api/content/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (res.ok && json.item) {
      setItems((prev) => prev.map((i) => (i.id === id ? json.item : i)));
    }
  }

  async function deleteItem(id: string) {
    const res = await fetch(`/api/content/${id}`, { method: 'DELETE' });
    if (res.ok) setItems((prev) => prev.filter((i) => i.id !== id));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading content...
      </div>
    );
  }

  if (effectivePlan === 'free') {
    return (
      <UpgradePromptCard
        requiredPlan="starter"
        featureTitle="Content Calendar"
        description="Plan posts across X, LinkedIn, Reddit, YouTube, and your blog."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Content Calendar</h1>
          <span className="text-xs text-zinc-500 font-mono">
            {limit ? `${items.length}/${limit}` : `${items.length}`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-1">
            <button type="button" onClick={() => setView('calendar')} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs cursor-pointer ${view === 'calendar' ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}>
              <CalendarDays className="h-3.5 w-3.5" /> Calendar
            </button>
            <button type="button" onClick={() => setView('board')} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs cursor-pointer ${view === 'board' ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}>
              <Kanban className="h-3.5 w-3.5" /> Board
            </button>
            <button type="button" onClick={() => setView('table')} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs cursor-pointer ${view === 'table' ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}>
              <Table2 className="h-3.5 w-3.5" /> Table
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Content
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          <Link href="/dashboard/billing?highlight=pro" className="underline font-semibold text-zinc-900">Upgrade to Pro</Link>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-zinc-200/80 bg-white p-10 text-center space-y-3">
          <CalendarDays className="h-6 w-6 text-zinc-400 mx-auto" />
          <h2 className="text-sm font-semibold text-zinc-950">No content planned</h2>
          <button type="button" onClick={() => setShowModal(true)} className="rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white cursor-pointer">
            Add Content
          </button>
        </div>
      ) : view === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(['idea', 'draft', 'scheduled', 'published'] as ContentStatus[]).map((st) => {
            const col = items.filter((i) => i.status === st);
            return (
              <div key={st} className="rounded-xl border border-zinc-200/80 bg-white p-4 space-y-3">
                <div className="flex justify-between text-xs font-semibold uppercase text-zinc-700">
                  <span>{st}</span>
                  <span className="text-zinc-400 font-mono">{col.length}</span>
                </div>
                <div className="space-y-2.5">
                  {col.map((c) => (
                    <div key={c.id} className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] uppercase font-mono text-white">{c.platform}</span>
                        <button type="button" onClick={() => deleteItem(c.id)} className="text-zinc-400 hover:text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="text-xs font-semibold text-zinc-900">{c.title}</div>
                      {c.publishDate && <div className="text-[10px] font-mono text-zinc-500">{formatDateShort(c.publishDate)}</div>}
                      <select
                        value={c.status}
                        onChange={(e) => updateStatus(c.id, e.target.value as ContentStatus)}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[10px] text-zinc-900"
                      >
                        <option value="idea">Idea</option>
                        <option value="draft">Draft</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="published">Published</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : view === 'calendar' ? (
        <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-950">Publish Schedule</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map((c) => (
              <div key={c.id} className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-zinc-600">{c.publishDate ? formatDateShort(c.publishDate) : 'Unscheduled'}</span>
                  <span className="uppercase font-mono text-zinc-700">{c.platform}</span>
                </div>
                <div className="text-sm font-semibold text-zinc-900">{c.title}</div>
                {c.draft && <p className="text-xs text-zinc-500 line-clamp-2">{c.draft}</p>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200/80 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] uppercase text-zinc-500">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Publish Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60">
                {items.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4 font-semibold text-zinc-900">{c.title}</td>
                    <td className="py-3 px-4 uppercase font-mono text-zinc-700">{c.platform}</td>
                    <td className="py-3 px-4 text-zinc-600">{c.format}</td>
                    <td className="py-3 px-4 font-mono text-zinc-500">{formatDateShort(c.publishDate)}</td>
                    <td className="py-3 px-4 capitalize text-zinc-600">{c.status}</td>
                    <td className="py-3 px-4">
                      <button type="button" onClick={() => deleteItem(c.id)} className="text-zinc-400 hover:text-rose-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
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
            <h2 className="text-lg font-semibold text-zinc-900">Add Content Piece</h2>
            <input required placeholder="Content Title *" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select value={platform} onChange={(e) => setPlatform(e.target.value as ContentPlatform)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900">
                {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
              <input placeholder="Format (Thread, Carousel...)" value={format} onChange={(e) => setFormat(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input type="date" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
              <input placeholder="Campaign tag" value={campaign} onChange={(e) => setCampaign(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            </div>
            <textarea rows={4} placeholder="Write draft copy..." value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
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
