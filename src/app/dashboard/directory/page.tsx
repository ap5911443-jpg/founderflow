'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  Rocket,
  Search,
  Star,
  X,
} from 'lucide-react';
import { OneClickLaunchBlast } from '@/components/directory/OneClickLaunchBlast';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import {
  ASSET_SOURCING_MAP,
  DIRECTORY_PLAYBOOKS,
  LAUNCH_ASSET_KIT,
  LAUNCH_CASE_STUDIES,
  LAUNCH_VIDEO_FORMATS,
  PRIORITY_MATRIX,
  THIRTY_DAY_DIRECTORY_SCHEDULE,
  VIDEO_TOOLS_GUIDE,
  type DirectoryPlaybook,
} from '@/lib/directory-playbooks';
import type {
  LaunchPlatform,
  LaunchSubmissionStatus,
  SubscriptionPlan,
  UserLaunchSubmission,
} from '@/types/domain';

type DirectoryTab = 'directories' | 'one_click' | 'schedule' | 'assets' | 'report';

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
  const [activeTab, setActiveTab] = useState<DirectoryTab>('directories');
  const [activePlaybook, setActivePlaybook] = useState<{
    platformName: string;
    playbook: DirectoryPlaybook;
  } | null>(null);
  const [copiedTpl, setCopiedTpl] = useState<number | null>(null);
  const [checkedAssets, setCheckedAssets] = useState<Record<string, boolean>>({});
  const [reportDirectory, setReportDirectory] = useState('Product Hunt');
  const [reportVisits, setReportVisits] = useState('0');
  const [reportSignups, setReportSignups] = useState('0');
  const [reportActivated, setReportActivated] = useState('0');
  const [reportPaid, setReportPaid] = useState('0');
  const [reportSpend, setReportSpend] = useState('0');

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

  const categories = Array.from(new Set(platforms.map((p) => p.category)));
  const isPreview = effectivePlan === 'free';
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
  const unlockedPlatforms = isPreview ? filtered.slice(0, 3) : filtered;
  const lockedPlatforms = isPreview ? filtered.slice(3) : [];

  return (
    <div className="space-y-6">
      {isPreview && (
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-700">
            <span className="rounded-md bg-zinc-950 px-1.5 py-0.5 text-[10px] font-medium text-white">FREE SAMPLE</span>
            <span>3 launch directories unlocked. Unlock all {platforms.length}+ platforms &amp; submission tracking.</span>
          </div>
          <Link
            href="/dashboard/billing"
            className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            Unlock All ($5.99/mo)
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Launch Directory</h1>
          <span className="text-xs text-zinc-500">Verify rules directly on target site before submitting.</span>
        </div>
        <div className="inline-flex flex-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-1 gap-0.5">
          {(
            [
              { id: 'directories', label: 'Directories' },
              { id: 'one_click', label: '1-Click Launch' },
              { id: 'schedule', label: 'Priority & 30-Day Plan' },
              { id: 'assets', label: 'Asset Kit & Video' },
              { id: 'report', label: 'Case Studies & Report' },
            ] as { id: DirectoryTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-zinc-950 text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <Link href="/dashboard/billing" className="font-semibold underline text-zinc-900 shrink-0">
            Upgrade
          </Link>
        </div>
      )}

      {activeTab === 'directories' && (
        <>

      <div className="rounded-xl border border-orange-200/80 bg-gradient-to-r from-orange-50/70 via-white to-zinc-50 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#ff5a00] text-white">
            <Rocket className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-zinc-950">
              1-Click Multi-Directory Launch
            </div>
            <p className="text-[11px] text-zinc-600">
              Enter your product, tagline, features, images &amp; video once to prepare and launch across all {platforms.length}+ directories.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('one_click')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer shrink-0"
        >
          <Rocket className="h-3.5 w-3.5 text-[#ff5a00]" />
          Open 1-Click Launcher
        </button>
      </div>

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
        {unlockedPlatforms.map((platform) => {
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
                  {DIRECTORY_PLAYBOOKS[platform.slug] && (
                    <span className="rounded-md bg-zinc-950 px-2 py-0.5 text-white">
                      {DIRECTORY_PLAYBOOKS[platform.slug].priority}
                    </span>
                  )}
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
                    className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
                  >
                    <option value="not_submitted">Not Submitted</option>
                    <option value="preparing">Preparing</option>
                    <option value="submitted">Submitted</option>
                    <option value="featured">Featured</option>
                    <option value="skipped">Skipped</option>
                  </select>
                  {DIRECTORY_PLAYBOOKS[platform.slug] && (
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedTpl(null);
                        setActivePlaybook({
                          platformName: platform.name,
                          playbook: DIRECTORY_PLAYBOOKS[platform.slug],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer"
                    >
                      <BookOpen className="h-3 w-3 text-zinc-500" /> Guide
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlatform(platform);
                      setNotesDraft(sub?.personalNotes || '');
                    }}
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 hover:text-zinc-900 cursor-pointer"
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

        {lockedPlatforms.slice(0, 3).map((platform) => (
          <div
            key={platform.id}
            className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 border border-zinc-200/70 opacity-70">
                    <PlatformBadgeIcon logoKey={platform.logoKey} className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-900">{platform.name}</h2>
                    <div className="text-[11px] text-zinc-500">{platform.category}</div>
                  </div>
                </div>
                <Lock className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <p className="text-xs text-zinc-500 blur-[2px] select-none line-clamp-2">
                {platform.description}
              </p>
            </div>
            <Link
              href="/dashboard/billing"
              className="rounded-lg border border-zinc-200 bg-white py-2 text-center text-xs font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Unlock {lockedPlatforms.length} more directories
            </Link>
          </div>
        ))}
      </div>
        </>
      )}

      {activeTab === 'one_click' && (
        <OneClickLaunchBlast
          platforms={platforms}
          submissions={submissions}
          isPreview={isPreview}
          onBlastComplete={(updated) => {
            setSubmissions((prev) => {
              const byId = new Map(prev.map((s) => [s.platformId, s]));
              for (const item of updated) {
                byId.set(item.platformId, item);
              }
              return Array.from(byId.values());
            });
          }}
        />
      )}

      {activeTab === 'schedule' && (
        isPreview ? (
          <UpgradePromptCard
            requiredPlan="starter"
            featureTitle="Priority Matrix & 30-Day Launch Schedule"
            description="Unlock the full directory priority matrix and staggered 30-day multi-directory launch plan."
          />
        ) : (
          <div className="space-y-6">
            <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950">Directory Priority Matrix</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Strategic audience fit recommendations — relevance beats total listing count.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200/80 text-[11px] uppercase text-zinc-500">
                      <th className="py-2.5 px-3">Platform</th>
                      <th className="py-2.5 px-3">Best Audience</th>
                      <th className="py-2.5 px-3">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/60">
                    {PRIORITY_MATRIX.map((row) => (
                      <tr key={row.platform}>
                        <td className="py-2.5 px-3 font-medium text-zinc-900">{row.platform}</td>
                        <td className="py-2.5 px-3 text-zinc-600">{row.audience}</td>
                        <td className="py-2.5 px-3">
                          <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-800">
                            {row.priority}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {THIRTY_DAY_DIRECTORY_SCHEDULE.map((phase) => (
                <div key={phase.window} className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-zinc-950">{phase.window}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {phase.platforms.map((p) => (
                      <span key={p} className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-800">
                        {p}
                      </span>
                    ))}
                  </div>
                  <ul className="space-y-1.5 text-xs text-zinc-600">
                    {phase.actions.map((a) => (
                      <li key={a}>• {a}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )
      )}

      {activeTab === 'assets' && (
        isPreview ? (
          <UpgradePromptCard
            requiredPlan="starter"
            featureTitle="Launch Asset Kit & Video Playbook"
            description="Prepare reusable brand, copy, screenshot, UTM, and launch video assets once for every directory."
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LAUNCH_ASSET_KIT.map((group) => (
                <div key={group.group} className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-zinc-950">{group.group}</h2>
                  <div className="space-y-2">
                    {group.items.map((item) => {
                      const key = `${group.group}:${item}`;
                      const checked = Boolean(checkedAssets[key]);
                      return (
                        <label key={item} className="flex items-center gap-2.5 text-xs text-zinc-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCheckedAssets((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="rounded border-zinc-300"
                          />
                          <span className={checked ? 'line-through text-zinc-400' : ''}>{item}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-3">
              <h2 className="text-sm font-semibold text-zinc-950">Where to Source Each Item</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {ASSET_SOURCING_MAP.map((row) => (
                  <div key={row.item} className="rounded-lg border border-zinc-200/70 bg-zinc-50/70 p-3">
                    <div className="font-medium text-zinc-900">{row.item}</div>
                    <div className="text-zinc-500 mt-0.5">{row.source}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-4">
              <h2 className="text-sm font-semibold text-zinc-950">Launch Video Formats &amp; Tools</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {LAUNCH_VIDEO_FORMATS.map((v) => (
                  <div key={v.title} className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3.5 space-y-1.5">
                    <div className="text-xs font-semibold text-zinc-950">{v.title}</div>
                    <div className="text-[11px] text-zinc-500">{v.useFor}</div>
                    <p className="text-xs text-zinc-700 pt-1">{v.structure}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
                  <div className="font-semibold text-zinc-900 mb-1.5">Free Video Tools</div>
                  <ul className="space-y-1 text-zinc-600">
                    {VIDEO_TOOLS_GUIDE.free.map((t) => <li key={t}>• {t}</li>)}
                  </ul>
                </div>
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
                  <div className="font-semibold text-zinc-900 mb-1.5">Paid Video Tools</div>
                  <ul className="space-y-1 text-zinc-600">
                    {VIDEO_TOOLS_GUIDE.paid.map((t) => <li key={t}>• {t}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {activeTab === 'report' && (
        isPreview ? (
          <UpgradePromptCard
            requiredPlan="starter"
            featureTitle="Case Studies & Launch Performance Report"
            description="Review real Loom and Notion launch case studies and calculate visitor-to-paid conversion and CAC per directory."
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LAUNCH_CASE_STUDIES.map((cs) => (
                <div key={cs.name} className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-zinc-950">{cs.name}</h2>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">{cs.platform}</span>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">{cs.summary}</p>
                  <ul className="space-y-1 text-xs text-zinc-700">
                    {cs.takeaways.map((t) => <li key={t}>• {t}</li>)}
                  </ul>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {cs.sources.map((s) => (
                      <a
                        key={s.url}
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-[11px] text-zinc-700 hover:bg-zinc-50"
                      >
                        {s.label} <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-white p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950">Directory Launch Performance Report</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Measure actual visits, signups, activation, paid customers, and CAC per directory.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Directory</label>
                  <select
                    value={reportDirectory}
                    onChange={(e) => setReportDirectory(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
                  >
                    {platforms.map((p) => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Website Visits</label>
                  <input type="number" min="0" value={reportVisits} onChange={(e) => setReportVisits(e.target.value)} className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Signups</label>
                  <input type="number" min="0" value={reportSignups} onChange={(e) => setReportSignups(e.target.value)} className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Activated Users</label>
                  <input type="number" min="0" value={reportActivated} onChange={(e) => setReportActivated(e.target.value)} className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Paid Customers</label>
                  <input type="number" min="0" value={reportPaid} onChange={(e) => setReportPaid(e.target.value)} className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Campaign Spend ($)</label>
                  <input type="number" min="0" step="0.01" value={reportSpend} onChange={(e) => setReportSpend(e.target.value)} className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900" />
                </div>
              </div>

              {(() => {
                const visits = Number(reportVisits) || 0;
                const signups = Number(reportSignups) || 0;
                const activated = Number(reportActivated) || 0;
                const paid = Number(reportPaid) || 0;
                const spend = Number(reportSpend) || 0;
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
                    <div className="rounded-lg bg-zinc-50 border border-zinc-200/70 p-3">
                      <div className="text-[11px] text-zinc-500">Visitor -&gt; Signup</div>
                      <div className="mt-1 text-base font-semibold text-zinc-950">
                        {visits > 0 ? `${((signups / visits) * 100).toFixed(1)}%` : '0%'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-zinc-50 border border-zinc-200/70 p-3">
                      <div className="text-[11px] text-zinc-500">Signup -&gt; Activated</div>
                      <div className="mt-1 text-base font-semibold text-zinc-950">
                        {signups > 0 ? `${((activated / signups) * 100).toFixed(1)}%` : '0%'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-zinc-50 border border-zinc-200/70 p-3">
                      <div className="text-[11px] text-zinc-500">Visitor -&gt; Paid</div>
                      <div className="mt-1 text-base font-semibold text-zinc-950">
                        {visits > 0 ? `${((paid / visits) * 100).toFixed(2)}%` : '0%'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-zinc-50 border border-zinc-200/70 p-3">
                      <div className="text-[11px] text-zinc-500">Cost per Signup</div>
                      <div className="mt-1 text-base font-semibold text-zinc-950">
                        {signups > 0 ? `$${(spend / signups).toFixed(2)}` : 'Unavailable'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-zinc-100 border border-zinc-200 p-3">
                      <div className="text-[11px] text-zinc-600">CAC ({reportDirectory})</div>
                      <div className="mt-1 text-base font-semibold text-zinc-950">
                        {paid > 0 ? `$${(spend / paid).toFixed(2)}` : 'Unavailable'}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )
      )}

      {activePlaybook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
          onClick={() => setActivePlaybook(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200 shadow-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200/70">
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="rounded-md bg-zinc-950 px-2 py-0.5 text-[10px] font-medium text-white">
                    {activePlaybook.playbook.priority} Priority
                  </span>
                  <span>{activePlaybook.playbook.bestAudience}</span>
                </div>
                <h2 className="mt-1.5 text-lg font-semibold text-zinc-950">
                  {activePlaybook.platformName} Launch Playbook
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePlaybook(null)}
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:text-zinc-950 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-700 leading-relaxed">{activePlaybook.playbook.overview}</p>

            {activePlaybook.playbook.warnings && activePlaybook.playbook.warnings.length > 0 && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 flex items-start gap-2 text-xs text-rose-800">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  {activePlaybook.playbook.warnings.map((w) => (
                    <div key={w}>{w}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-1.5">
              <div className="text-xs font-semibold text-zinc-950">What You Need</div>
              <ul className="space-y-1 text-xs text-zinc-700">
                {activePlaybook.playbook.requirements.map((req) => (
                  <li key={req}>• {req}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-zinc-950">How to Prepare &amp; Position</div>
              <ol className="space-y-1.5 text-xs text-zinc-700">
                {activePlaybook.playbook.howToPrepare.map((step, i) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-zinc-500">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {activePlaybook.playbook.copyTemplates && activePlaybook.playbook.copyTemplates.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-950">Copy Formulas</div>
                {activePlaybook.playbook.copyTemplates.map((tpl, idx) => (
                  <div key={tpl.title} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-900">{tpl.title}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(tpl.body);
                          setCopiedTpl(idx);
                          setTimeout(() => setCopiedTpl(null), 1500);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] text-zinc-700 hover:text-zinc-950 cursor-pointer"
                      >
                        {copiedTpl === idx ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        {copiedTpl === idx ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] text-zinc-700 leading-relaxed">
                      {tpl.body}
                    </pre>
                  </div>
                ))}
              </div>
            )}

            {activePlaybook.playbook.timeline && activePlaybook.playbook.timeline.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-950">Launch Timeline</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activePlaybook.playbook.timeline.map((t) => (
                    <div key={t.stage} className="rounded-lg border border-zinc-200 bg-white p-3 space-y-1">
                      <div className="text-[11px] font-semibold text-zinc-950">{t.stage}</div>
                      <ul className="space-y-0.5 text-[11px] text-zinc-600">
                        {t.items.map((item) => <li key={item}>• {item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePlaybook.playbook.videoRecommendation && (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 space-y-1">
                <div className="text-xs font-semibold text-zinc-950">Video Strategy</div>
                <p className="text-xs text-zinc-600">{activePlaybook.playbook.videoRecommendation}</p>
              </div>
            )}

            {activePlaybook.playbook.officialReferences.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {activePlaybook.playbook.officialReferences.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-800 hover:bg-zinc-50"
                  >
                    {ref.label} <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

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
