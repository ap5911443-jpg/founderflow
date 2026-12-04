'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BookOpen,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { MarketingGuide, SubscriptionPlan } from '@/types/domain';

type GuideWithLock = MarketingGuide & { locked?: boolean; isFreeSample?: boolean };

export default function MarketingPlaybookPage() {
  const [guides, setGuides] = useState<GuideWithLock[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selected, setSelected] = useState<GuideWithLock | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/playbook')
      .then((res) => res.json())
      .then((data) => {
        setGuides(data.guides || []);
        setEffectivePlan(data.effectivePlan || 'free');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading playbooks...
      </div>
    );
  }

  const categories = Array.from(new Set(guides.map((g) => g.category)));
  const isPreview = effectivePlan === 'free';
  const filtered = guides.filter((g) => {
    if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
    if (search && !g.channelName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function copyTemplate(idx: number, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  }

  return (
    <div className="space-y-6">
      {isPreview && (
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-700">
            <span className="rounded-md bg-zinc-950 px-1.5 py-0.5 text-[10px] font-medium text-white">FREE SAMPLE</span>
            <span>1 playbook is unlocked with copyable templates. Unlock all {guides.length} playbooks anytime.</span>
          </div>
          <Link
            href="/dashboard/billing"
            className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            Unlock All Playbooks
          </Link>
        </div>
      )}

      <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Marketing Playbook</h1>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search channels..."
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((guide) => (
          <button
            key={guide.id}
            type="button"
            onClick={() => setSelected(guide)}
            className="text-left rounded-xl border border-zinc-200/80 bg-white p-5 hover:border-zinc-300 transition-all flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-mono text-zinc-600">
                  {guide.category}
                </span>
                {guide.isFreeSample ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    Unlocked
                  </span>
                ) : guide.locked ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                    <Lock className="h-3 w-3" />
                    {guide.tierRequired === 'pro' ? 'PRO' : 'STARTER'}
                  </span>
                ) : guide.tierRequired === 'pro' ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-zinc-950 px-2 py-0.5 text-[10px] font-medium text-white">
                    <Sparkles className="h-3 w-3" />
                    PRO
                  </span>
                ) : null}
              </div>
              <h2 className="text-base font-semibold text-zinc-950 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-zinc-400" />
                {guide.channelName}
              </h2>
              <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed line-clamp-2">
                {guide.overview}
              </p>
            </div>
            <div className="pt-3 border-t border-zinc-200/70 flex items-center justify-between text-[11px] text-zinc-500">
              <span>{guide.estimatedCost}</span>
              <span className="capitalize font-medium text-zinc-900">{guide.difficulty}</span>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200 shadow-2xl w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200/70">
              <div>
                <span className="text-xs font-mono text-zinc-500">{selected.category}</span>
                <h2 className="mt-1 text-xl font-semibold text-zinc-950">{selected.channelName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selected.locked ? (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-center space-y-3">
                <Lock className="h-5 w-5 text-zinc-900 mx-auto" />
                <h3 className="text-base font-semibold text-zinc-950">
                  {selected.tierRequired === 'pro' ? 'Pro Guide' : 'Starter Guide'}
                </h3>
                <p className="text-xs text-zinc-600 max-w-md mx-auto">
                  {selected.overview}
                </p>
                {selected.steps?.[0] && (
                  <div className="rounded-lg border border-zinc-200 bg-white p-3 text-left text-xs text-zinc-600 max-w-md mx-auto">
                    <span className="font-medium text-zinc-900">Step 1 preview:</span> {selected.steps[0]}
                  </div>
                )}
                <Link
                  href={`/dashboard/billing?highlight=${selected.tierRequired === 'pro' ? 'pro' : 'starter'}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white"
                >
                  Unlock {selected.tierRequired === 'pro' ? 'Pro ($14.99/mo)' : 'Starter ($5.99/mo)'}
                </Link>
              </div>
            ) : (
              <div className="space-y-5 text-sm">
                <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">{selected.overview}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                    <div className="text-xs font-semibold text-zinc-900">Best for</div>
                    <p className="mt-1 text-xs text-zinc-600">{selected.whoShouldUse}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                    <div className="text-xs font-semibold text-emerald-700">Why it works</div>
                    <p className="mt-1 text-xs text-zinc-600">{selected.whyItWorks}</p>
                  </div>
                </div>

                {selected.examples.length > 0 && (
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-1.5">
                    <div className="text-xs font-semibold text-zinc-900">Practical SaaS Example</div>
                    <ul className="space-y-1.5 text-xs text-zinc-700">
                      {selected.examples.map((ex, i) => (
                        <li key={i} className="leading-relaxed">{ex}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                    How to start &amp; execute
                  </h3>
                  <ol className="space-y-2">
                    {selected.steps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[11px] text-white">
                          {idx + 1}
                        </span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {selected.sevenDayPlan && selected.sevenDayPlan.length > 0 && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-2">
                    <h3 className="text-xs font-semibold text-zinc-950">7-Day Starting Plan</h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-zinc-700">
                      {selected.sevenDayPlan.map((d) => (
                        <li key={d} className="rounded-lg bg-zinc-50 px-2.5 py-1.5 border border-zinc-200/70">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selected.templates.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Templates
                    </h3>
                    {selected.templates.map((tpl, i) => (
                      <div key={i} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-zinc-900">{tpl.title}</span>
                          <button
                            type="button"
                            onClick={() => copyTemplate(i, tpl.body)}
                            className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] text-zinc-700 hover:text-zinc-900 cursor-pointer"
                          >
                            {copiedIdx === i ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                            {copiedIdx === i ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <pre className="whitespace-pre-wrap font-mono text-xs text-zinc-700 leading-relaxed">
                          {tpl.body}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}

                {selected.creativeCampaignIdea && (
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-1">
                    <div className="text-xs font-semibold text-zinc-950">Creative Campaign Idea</div>
                    <p className="text-xs text-zinc-600 leading-relaxed">{selected.creativeCampaignIdea}</p>
                  </div>
                )}

                {selected.importantNote && (
                  <div className="rounded-xl border border-zinc-300 bg-zinc-50 p-4 text-xs text-zinc-700">
                    <strong className="text-zinc-950">Important:</strong> {selected.importantNote}
                  </div>
                )}

                {selected.commonMistakes.length > 0 && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5" /> Mistakes to Avoid
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-rose-800">
                      {selected.commonMistakes.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {selected.freeTools && selected.freeTools.length > 0 ? (
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
                      <div className="font-semibold text-zinc-900 mb-1.5">Free Tools</div>
                      <ul className="space-y-1 text-zinc-700">
                        {selected.freeTools.map((t) => <li key={t}>• {t}</li>)}
                      </ul>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
                      <div className="font-semibold text-zinc-900 mb-1.5">Recommended Tools</div>
                      <div className="flex flex-wrap gap-1.5">
                        {selected.recommendedTools.map((t) => (
                          <span key={t} className="rounded-md bg-white border border-zinc-200 px-2 py-0.5 text-zinc-700">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selected.paidTools && selected.paidTools.length > 0 ? (
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
                      <div className="font-semibold text-zinc-900 mb-1.5">Paid Tools</div>
                      <ul className="space-y-1 text-zinc-700">
                        {selected.paidTools.map((t) => <li key={t}>• {t}</li>)}
                      </ul>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs">
                  <div className="font-semibold text-zinc-900 mb-1.5">What to Measure</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.performanceMetrics.map((m) => (
                      <span key={m} className="rounded-md bg-white border border-zinc-200 px-2 py-0.5 text-zinc-800">{m}</span>
                    ))}
                  </div>
                </div>

                {selected.usefulLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selected.usefulLinks.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-800 hover:bg-zinc-50"
                      >
                        {lnk.label} <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
