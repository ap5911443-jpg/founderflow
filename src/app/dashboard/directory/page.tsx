'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  Search,
  Star,
} from 'lucide-react';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import type {
  LaunchPlatform,
  LaunchSubmissionStatus,
  SubscriptionPlan,
  UserLaunchSubmission,
} from '@/types/domain';

export default function LaunchDirectoryPage() {
  const [platforms, setPlatforms] = useState<LaunchPlatform[]>([]);
  const [submissions, setSubmissions] = useState<UserLaunchSubmission[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [pricingFilter, setPricingFilter] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState<LaunchPlatform | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/directory')
      .then((res) => res.json())
      .then((data) => {
        setPlatforms(data.platforms || []);
        setSubmissions(data.submissions || []);
        setEffectivePlan(data.effectivePlan || 'free');
      })
      .finally(() => setLoading(false));
  }, []);

  function getSub(platformId: string): UserLaunchSubmission | undefined {
    return submissions.find((s) => s.platformId === platformId);
  }

  async function saveSubmission(
    platformId: string,
    payload: Partial<{ status: LaunchSubmissionStatus; isFavorite: boolean; personalNotes: string }>
  ) {
    setErrorMsg('');
    const res = await fetch('/api/directory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platformId, ...payload }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || 'Could not update directory submission.');
      return;
    }
    setSubmissions((prev) => {
      const idx = prev.findIndex((s) => s.platformId === platformId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = json.submission;
        return copy;
      }
      return [...prev, json.submission];
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading directory...
      </div>
    );
  }

  if (effectivePlan === 'free') {
    return (
      <UpgradePromptCard
        requiredPlan="starter"
        featureTitle="Launch Directory"
        description="Browse SaaS launch platforms, bookmark favorites, and track submissions."
      />
    );
  }

  const categories = Array.from(new Set(platforms.map((p) => p.category)));
  const filtered = platforms.filter((p) => {
    const sub = getSub(p.id);
    if (favoritesOnly && !sub?.isFavorite) return false;
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    if (pricingFilter !== 'all' && p.pricingType !== pricingFilter) return false;
    if (
      search &&
      !p.name.toLowerCase().includes(search.toLowerCase()) &&
      !p.description.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Launch Directory</h1>
        <span className="text-xs text-zinc-500">Verify rules directly on target site before submitting.</span>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search platforms..."
            className="w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3.5 py-2 text-xs text-zinc-900"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={pricingFilter}
          onChange={(e) => setPricingFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900"
        >
          <option value="all">All Pricing</option>
          <option value="free">Free</option>
          <option value="freemium">Freemium</option>
          <option value="paid">Paid</option>
        </select>
        <button
          type="button"
          onClick={() => setFavoritesOnly((v) => !v)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
            favoritesOnly
              ? 'border-zinc-950 bg-zinc-950 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-white text-white' : ''}`} />
          Favorites
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((platform) => {
          const sub = getSub(platform.id);
          const status = sub?.status || 'not_submitted';
          const isFav = Boolean(sub?.isFavorite);

          return (
            <div key={platform.id} className="rounded-xl border border-zinc-200/80 bg-white p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 border border-zinc-200/70">
                      <PlatformBadgeIcon logoKey={platform.logoKey} className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-zinc-950">{platform.name}</h2>
                      <div className="text-[11px] text-zinc-500">{platform.category}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Favorite platform"
                    onClick={() => saveSubmission(platform.id, { isFavorite: !isFav })}
                    className="rounded-lg p-1.5 text-zinc-400 hover:text-zinc-900 cursor-pointer"
                  >
                    <Star className={`h-4 w-4 ${isFav ? 'fill-zinc-900 text-zinc-900' : ''}`} />
                  </button>
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed">{platform.description}</p>

                <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 capitalize text-zinc-800">
                    {platform.pricingType}
                  </span>
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 capitalize text-zinc-600">
                    {platform.difficulty}
                  </span>
                  {!platform.isVerifiedPolicy && (
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-zinc-500">
                      Check Policy
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-zinc-500">{platform.verificationNote}</p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-zinc-200/70">
                <div className="flex items-center gap-2">
                  <select
                    value={status}
                    onChange={(e) =>
                      saveSubmission(platform.id, { status: e.target.value as LaunchSubmissionStatus })
                    }
                    className="flex-1 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
                  >
                    <option value="not_submitted">Not Submitted</option>
                    <option value="preparing">Preparing</option>
                    <option value="submitted">Submitted</option>
                    <option value="featured">Featured</option>
                    <option value="skipped">Skipped</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlatform(platform);
                      setNotesDraft(sub?.personalNotes || '');
                    }}
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-700 hover:text-zinc-900 cursor-pointer"
                  >
                    Notes ({sub?.history?.length || 0})
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <a
                    href={platform.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900"
                  >
                    Website <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={platform.submissionUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:underline"
                  >
                    Submit <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editingPlatform && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
          onClick={() => setEditingPlatform(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold text-zinc-900">
              {editingPlatform.name} — Notes &amp; History
            </h2>
            <p className="text-xs text-zinc-500">
              Requirements: {editingPlatform.submissionRequirements}
            </p>
            <textarea
              rows={4}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Track launch date, listing URL, promo code, or results..."
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
            />
            {(getSub(editingPlatform.id)?.history || []).length > 0 && (
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                <div className="text-[11px] font-semibold text-zinc-500">Submission History</div>
                {(getSub(editingPlatform.id)?.history || []).map((h, i) => (
                  <div key={i} className="text-[11px] text-zinc-700 flex justify-between">
                    <span className="capitalize">{h.status}</span>
                    <span className="font-mono text-zinc-400">{h.date.slice(0, 10)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPlatform(null)}
                className="rounded-full border border-zinc-200 px-4 py-2 text-xs text-zinc-600"
              >
                Close
              </button>
              <button
                type="button"
                onClick={async () => {
                  await saveSubmission(editingPlatform.id, { personalNotes: notesDraft });
                  setEditingPlatform(null);
                }}
                className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
