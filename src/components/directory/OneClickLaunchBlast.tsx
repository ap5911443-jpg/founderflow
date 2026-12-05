'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Lock,
  Plus,
  Rocket,
  Save,
  Sparkles,
  Trash2,
  Video,
  Webhook,
} from 'lucide-react';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { DIRECTORY_PLAYBOOKS } from '@/lib/directory-playbooks';
import type {
  DirectoryLaunchPacket,
  LaunchKit,
  LaunchPlatform,
  LaunchPricingModel,
  UserLaunchSubmission,
} from '@/types/domain';

interface OneClickLaunchBlastProps {
  platforms: LaunchPlatform[];
  submissions: UserLaunchSubmission[];
  isPreview: boolean;
  onBlastComplete: (updatedSubmissions: UserLaunchSubmission[]) => void;
}

const DEFAULT_CATEGORIES = [
  'AI SaaS',
  'Developer Tools',
  'B2B SaaS',
  'Productivity',
  'Marketing & Growth',
  'Analytics',
  'No-Code / Automation',
];

function createEmptyKit(): LaunchKit {
  return {
    id: '',
    userId: '',
    startupId: null,
    productName: '',
    websiteUrl: '',
    tagline: '',
    description: '',
    category: 'AI SaaS',
    pricingModel: 'freemium',
    features: [],
    logoUrl: '',
    imageUrls: [],
    videoUrl: '',
    makerName: '',
    makerEmail: '',
    twitterHandle: '',
    webhookUrl: '',
    lastBlastAt: null,
    updatedAt: '',
  };
}

export function OneClickLaunchBlast({
  platforms,
  submissions,
  isPreview,
  onBlastComplete,
}: OneClickLaunchBlastProps) {
  const [kit, setKit] = useState<LaunchKit>(createEmptyKit);
  const [loadingKit, setLoadingKit] = useState(true);
  const [savingKit, setSavingKit] = useState(false);
  const [blasting, setBlasting] = useState(false);

  const [featureDraft, setFeatureDraft] = useState('');
  const [imageUrlDraft, setImageUrlDraft] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [markAsStatus, setMarkAsStatus] = useState<'preparing' | 'submitted'>('submitted');

  const [packets, setPackets] = useState<DirectoryLaunchPacket[]>([]);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/directory/launch-kit')
      .then((res) => res.json())
      .then((json) => {
        if (json.launchKit) {
          setKit(json.launchKit);
        }
      })
      .finally(() => setLoadingKit(false));
  }, []);

  useEffect(() => {
    if (platforms.length > 0 && selectedIds.length === 0) {
      setSelectedIds(platforms.map((p) => p.id));
    }
  }, [platforms, selectedIds.length]);

  const submissionByPlatform = useMemo(() => {
    const map = new Map<string, UserLaunchSubmission>();
    for (const s of submissions) {
      map.set(s.platformId, s);
    }
    return map;
  }, [submissions]);

  function addFeature() {
    const trimmed = featureDraft.trim();
    if (!trimmed) return;
    if (kit.features.includes(trimmed)) {
      setFeatureDraft('');
      return;
    }
    setKit((prev) => ({ ...prev, features: [...prev.features, trimmed].slice(0, 12) }));
    setFeatureDraft('');
  }

  function removeFeature(idx: number) {
    setKit((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }));
  }

  function addImageUrl() {
    const trimmed = imageUrlDraft.trim();
    if (!trimmed) return;
    setKit((prev) => ({
      ...prev,
      imageUrls: [...prev.imageUrls, trimmed].slice(0, 10),
    }));
    setImageUrlDraft('');
  }

  function handleLocalImageSelect(
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'logo' | 'gallery'
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 160 * 1024) {
      setStatusMessage({
        type: 'error',
        text: 'Local image uploads must be under 160 KB (or paste an image URL directly).',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      if (target === 'logo') {
        setKit((prev) => ({ ...prev, logoUrl: dataUrl }));
      } else {
        setKit((prev) => ({
          ...prev,
          imageUrls: [...prev.imageUrls, dataUrl].slice(0, 10),
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function togglePlatform(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function selectPreset(mode: 'all' | 'high_priority' | 'free' | 'pending' | 'none') {
    if (mode === 'all') {
      setSelectedIds(platforms.map((p) => p.id));
    } else if (mode === 'high_priority') {
      setSelectedIds(
        platforms
          .filter((p) => {
            const pr = DIRECTORY_PLAYBOOKS[p.slug]?.priority;
            return pr === 'Very high' || pr === 'High';
          })
          .map((p) => p.id)
      );
    } else if (mode === 'free') {
      setSelectedIds(platforms.filter((p) => p.pricingType === 'free').map((p) => p.id));
    } else if (mode === 'pending') {
      setSelectedIds(
        platforms
          .filter((p) => {
            const st = submissionByPlatform.get(p.id)?.status;
            return !st || st === 'not_submitted' || st === 'preparing';
          })
          .map((p) => p.id)
      );
    } else {
      setSelectedIds([]);
    }
  }

  async function handleSaveKit() {
    setStatusMessage(null);
    setSavingKit(true);
    try {
      const res = await fetch('/api/directory/launch-kit', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: kit.productName,
          websiteUrl: kit.websiteUrl,
          tagline: kit.tagline,
          description: kit.description,
          category: kit.category,
          pricingModel: kit.pricingModel,
          features: kit.features,
          logoUrl: kit.logoUrl,
          imageUrls: kit.imageUrls,
          videoUrl: kit.videoUrl,
          makerName: kit.makerName,
          makerEmail: kit.makerEmail,
          twitterHandle: kit.twitterHandle,
          webhookUrl: kit.webhookUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: json.error || 'Could not save Launch Kit.' });
        return;
      }
      if (json.launchKit) setKit(json.launchKit);
      setStatusMessage({
        type: 'success',
        text: 'Launch Kit saved. Your product details, features, images, and video are ready for 1-click directory launch.',
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to save Launch Kit.' });
    } finally {
      setSavingKit(false);
    }
  }

  async function handleOneClickLaunch() {
    setStatusMessage(null);
    if (selectedIds.length === 0) {
      setStatusMessage({ type: 'error', text: 'Select at least one launch directory first.' });
      return;
    }

    setBlasting(true);
    try {
      const res = await fetch('/api/directory/launch-blast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          launchKit: {
            productName: kit.productName,
            websiteUrl: kit.websiteUrl,
            tagline: kit.tagline,
            description: kit.description,
            category: kit.category,
            pricingModel: kit.pricingModel,
            features: kit.features,
            logoUrl: kit.logoUrl,
            imageUrls: kit.imageUrls,
            videoUrl: kit.videoUrl,
            makerName: kit.makerName,
            makerEmail: kit.makerEmail,
            twitterHandle: kit.twitterHandle,
            webhookUrl: kit.webhookUrl,
          },
          platformIds: selectedIds,
          markAsStatus,
          triggerWebhook: Boolean(kit.webhookUrl.trim()),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: json.error || 'Launch blast failed.' });
        return;
      }

      if (json.launchKit) setKit(json.launchKit);
      if (json.packets) setPackets(json.packets);
      if (json.updatedSubmissions) {
        onBlastComplete(json.updatedSubmissions);
      }

      const count = json.summary?.targetedCount ?? selectedIds.length;
      const webhookNote = json.webhookResult?.attempted
        ? json.webhookResult.ok
          ? ` Webhook dispatched (HTTP ${json.webhookResult.statusCode ?? 200}).`
          : ` Webhook error (${json.webhookResult.error || 'failed'}) — manual portal packets are ready below.`
        : '';

      setStatusMessage({
        type: json.webhookResult?.attempted && !json.webhookResult?.ok ? 'info' : 'success',
        text: `1-Click Launch prepared across ${count} directories and tracked in your dashboard.${webhookNote} Use Copy & Open Portal below to confirm any platform requiring your maker login.`,
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to execute 1-Click Launch.' });
    } finally {
      setBlasting(false);
    }
  }

  function formatPacketForClipboard(packet: DirectoryLaunchPacket): string {
    return [
      `Platform: ${packet.platformName} (${packet.submissionUrl})`,
      `Title / Headline: ${packet.headlineTitle}`,
      `Tagline: ${packet.tagline}`,
      `Tracked URL: ${packet.trackedUrl}`,
      '',
      packet.fullBody,
      packet.logoUrl ? `\nLogo: ${packet.logoUrl}` : '',
      packet.imageUrls.length > 0 ? `Images:\n${packet.imageUrls.join('\n')}` : '',
      packet.videoUrl ? `Demo Video: ${packet.videoUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  async function copyPacket(packet: DirectoryLaunchPacket, openPortal = false) {
    try {
      await navigator.clipboard.writeText(formatPacketForClipboard(packet));
      setCopiedKey(packet.platformId);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard might be blocked cleanly ignore
    }
    if (openPortal) {
      window.open(packet.submissionUrl, '_blank', 'noopener,noreferrer');
    }
  }

  function openAllPortalTabs() {
    const targets = packets.length > 0 ? packets : platforms.filter((p) => selectedIds.includes(p.id));
    if (targets.length === 0) return;
    targets.slice(0, 6).forEach((item, idx) => {
      const url = 'submissionUrl' in item ? item.submissionUrl : '';
      if (!url) return;
      setTimeout(() => {
        window.open(url, '_blank', 'noopener,noreferrer');
      }, idx * 180);
    });
    if (targets.length > 6) {
      setStatusMessage({
        type: 'info',
        text: `Opened the first 6 portal tabs cleanly to prevent browser popup blocking. Open the remaining ${targets.length - 6} individually below with Copy & Open Portal.`,
      });
    }
  }

  function downloadBundleJson() {
    if (packets.length === 0) return;
    const blob = new Blob([JSON.stringify({ launchKit: kit, packets }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(kit.productName || 'saas').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-directory-launch-kit.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loadingKit) {
    return (
      <div className="flex items-center justify-center py-16 text-xs text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" />
        Loading your SaaS Launch Kit...
      </div>
    );
  }

  const taglineCount = kit.tagline.length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-zinc-200/90 bg-gradient-to-br from-white via-zinc-50/70 to-orange-50/40 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#c2410c]">
            <Rocket className="h-3 w-3" /> 1-Click Multi-Directory Launch
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
            Provide your SaaS details once. Launch across {platforms.length}+ directories in one click.
          </h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Fill in your product name, tagline, core features, screenshots, and demo video. FounderFlow formats custom launch packets (with UTM tracking links) for every directory, fires an optional automation webhook, and tracks your rollout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveKit}
            disabled={savingKit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer disabled:opacity-50"
          >
            {savingKit ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Launch Kit
          </button>

          {isPreview ? (
            <Link
              href="/dashboard/billing"
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <Lock className="h-3.5 w-3.5" />
              Unlock 1-Click Launch ($5.99/mo)
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleOneClickLaunch}
              disabled={blasting || selectedIds.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff5a00] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#e55000] transition-colors cursor-pointer disabled:opacity-50"
            >
              {blasting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
              Launch to {selectedIds.length} Directories (1-Click)
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
            statusMessage.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : statusMessage.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{statusMessage.text}</span>
        </div>
      )}

      {/* Main Two-Column Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Launch Kit Details Form */}
        <div className="xl:col-span-7 rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950">1. SaaS Launch Details &amp; Media Kit</h3>
              <p className="text-[11px] text-zinc-500">All fields are persisted and reused across every selected directory.</p>
            </div>
            {kit.lastBlastAt && (
              <span className="font-mono text-[11px] text-zinc-500">
                Last blast: {kit.lastBlastAt.slice(0, 10)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Product Name *</label>
              <input
                type="text"
                value={kit.productName}
                onChange={(e) => setKit({ ...kit, productName: e.target.value })}
                placeholder="e.g. FounderFlow"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Website URL *</label>
              <input
                type="url"
                value={kit.websiteUrl}
                onChange={(e) => setKit({ ...kit, websiteUrl: e.target.value })}
                placeholder="https://your-saas.com"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Category</label>
              <select
                value={kit.category}
                onChange={(e) => setKit({ ...kit, category: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
              >
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Pricing Model</label>
              <select
                value={kit.pricingModel}
                onChange={(e) =>
                  setKit({ ...kit, pricingModel: e.target.value as LaunchPricingModel })
                }
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
              >
                <option value="free">Free</option>
                <option value="freemium">Freemium</option>
                <option value="paid">Paid SaaS</option>
                <option value="open_source">Open Source</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-700">One-Line Tagline *</label>
              <span
                className={`font-mono text-[11px] ${
                  taglineCount > 60 ? 'text-amber-600' : 'text-zinc-400'
                }`}
              >
                {taglineCount}/60 chars (Product Hunt standard)
              </span>
            </div>
            <input
              type="text"
              value={kit.tagline}
              onChange={(e) => setKit({ ...kit, tagline: e.target.value })}
              placeholder="e.g. Turn shipped SaaS builds into first 1,000 paying users"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Full Product Pitch / Description *
            </label>
            <textarea
              rows={3}
              value={kit.description}
              onChange={(e) => setKit({ ...kit, description: e.target.value })}
              placeholder="What problem does it solve, who is it built for, and how does it work?"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          {/* Features Builder */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-zinc-700">
              Key Features * ({kit.features.length}/12)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={featureDraft}
                onChange={(e) => setFeatureDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addFeature();
                  }
                }}
                placeholder="Add feature bullet (e.g. 14-phase chronological growth roadmap)"
                className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={addFeature}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {kit.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {kit.features.map((feat, idx) => (
                  <span
                    key={`${feat}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-800"
                  >
                    <span>{feat}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${feat}`}
                      onClick={() => removeFeature(idx)}
                      className="text-zinc-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Images & Video Assets */}
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
              <ImageIcon className="h-4 w-4 text-[#ff5a00]" />
              Images, Logo &amp; Demo Video
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Logo URL or Upload (&lt;160 KB)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={kit.logoUrl}
                    onChange={(e) => setKit({ ...kit, logoUrl: e.target.value })}
                    placeholder="https://.../logo.png"
                    className="flex-1 min-w-0 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
                  />
                  <label className="shrink-0 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer">
                    Upload
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleLocalImageSelect(e, 'logo')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Video className="h-3 w-3 text-zinc-500" /> Demo Video URL (YouTube / Loom / MP4)
                  </span>
                </label>
                <input
                  type="url"
                  value={kit.videoUrl}
                  onChange={(e) => setKit({ ...kit, videoUrl: e.target.value })}
                  placeholder="https://www.loom.com/share/..."
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                Gallery Screenshots ({kit.imageUrls.length}/10)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={imageUrlDraft}
                  onChange={(e) => setImageUrlDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addImageUrl();
                    }
                  }}
                  placeholder="Paste screenshot URL (e.g. https://.../dashboard.png)"
                  className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
                />
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                >
                  Add URL
                </button>
                <label className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer">
                  Upload
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleLocalImageSelect(e, 'gallery')}
                    className="hidden"
                  />
                </label>
              </div>
              {kit.imageUrls.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {kit.imageUrls.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl.slice(0, 32)}-${idx}`}
                      className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] text-zinc-700"
                    >
                      <span className="max-w-[160px] truncate">{imgUrl.startsWith('data:') ? `Uploaded Image #${idx + 1}` : imgUrl}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setKit((prev) => ({
                            ...prev,
                            imageUrls: prev.imageUrls.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-zinc-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Maker Details & Optional Automation Webhook */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">Maker Name</label>
              <input
                type="text"
                value={kit.makerName}
                onChange={(e) => setKit({ ...kit, makerName: e.target.value })}
                placeholder="Your Name"
                className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">Maker Email</label>
              <input
                type="email"
                value={kit.makerEmail}
                onChange={(e) => setKit({ ...kit, makerEmail: e.target.value })}
                placeholder="founder@saas.com"
                className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">X / Twitter Handle</label>
              <input
                type="text"
                value={kit.twitterHandle}
                onChange={(e) => setKit({ ...kit, twitterHandle: e.target.value })}
                placeholder="@yourhandle"
                className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
              />
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/70 bg-zinc-50/50 p-3.5 space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-800">
              <Webhook className="h-3.5 w-3.5 text-zinc-600" />
              Optional Automation Webhook (Zapier / Make / n8n / Custom Runner)
            </label>
            <input
              type="url"
              value={kit.webhookUrl}
              onChange={(e) => setKit({ ...kit, webhookUrl: e.target.value })}
              placeholder="https://hooks.zapier.com/... (optional — receives full JSON payload on 1-click launch)"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900"
            />
          </div>
        </div>

        {/* Right: Target Directory Queue & 1-Click Action */}
        <div className="xl:col-span-5 rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950">
                2. Target Directories ({selectedIds.length} / {platforms.length})
              </h3>
              <p className="text-[11px] text-zinc-500">Pick which launch platforms to include in this batch.</p>
            </div>
            <select
              value={markAsStatus}
              onChange={(e) => setMarkAsStatus(e.target.value as 'preparing' | 'submitted')}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-800"
            >
              <option value="submitted">Mark Submitted on Launch</option>
              <option value="preparing">Queue as Preparing</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => selectPreset('all')}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
            >
              All ({platforms.length})
            </button>
            <button
              type="button"
              onClick={() => selectPreset('high_priority')}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
            >
              High Priority
            </button>
            <button
              type="button"
              onClick={() => selectPreset('free')}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
            >
              Free Only
            </button>
            <button
              type="button"
              onClick={() => selectPreset('pending')}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
            >
              Pending Only
            </button>
            <button
              type="button"
              onClick={() => selectPreset('none')}
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] text-zinc-500 hover:text-zinc-900 cursor-pointer"
            >
              Clear
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto pr-1 space-y-2">
            {platforms.map((platform) => {
              const checked = selectedIds.includes(platform.id);
              const sub = submissionByPlatform.get(platform.id);
              const curStatus = sub?.status || 'not_submitted';
              return (
                <label
                  key={platform.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'border-zinc-900 bg-zinc-50/90'
                      : 'border-zinc-200/70 bg-white hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePlatform(platform.id)}
                      className="rounded border-zinc-300"
                    />
                    <PlatformBadgeIcon logoKey={platform.logoKey} className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium text-zinc-900 truncate">{platform.name}</div>
                      <div className="text-[10px] text-zinc-500">
                        {platform.category} · {platform.pricingType}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] capitalize shrink-0 ${
                      curStatus === 'submitted' || curStatus === 'featured'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : curStatus === 'preparing'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-zinc-100 text-zinc-600'
                    }`}
                  >
                    {curStatus.replace('_', ' ')}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="rounded-xl border border-zinc-200/70 bg-zinc-50 p-3 text-[11px] text-zinc-600 leading-relaxed">
            <strong>Honest submission handling:</strong> Third-party directories require your maker login or verification check. One click prepares custom submission copy + UTM URLs for all selected sites, fires your optional webhook, updates tracking, and lets you confirm each portal in seconds.
          </div>
        </div>
      </div>

      {/* Tailored Directory Launch Packets Output */}
      {packets.length > 0 && (
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950">
                <Sparkles className="h-4 w-4 text-[#ff5a00]" />
                Prepared Submission Packets ({packets.length} Directories)
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Copy custom-formatted tagline, pitch, features, and media URLs and launch directly onto each portal.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={downloadBundleJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export JSON Bundle
              </button>
              <button
                type="button"
                onClick={openAllPortalTabs}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Batch Portals
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {packets.map((packet) => {
              const isCopied = copiedKey === packet.platformId;
              return (
                <div
                  key={packet.platformId}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-zinc-950">{packet.platformName}</div>
                      <div className="text-[11px] font-mono text-zinc-500 truncate max-w-[300px]">
                        {packet.trackedUrl}
                      </div>
                    </div>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-medium shrink-0 ${
                        packet.dispatchStatus === 'webhook_sent' || packet.dispatchStatus === 'submitted'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : packet.dispatchStatus === 'webhook_failed'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {packet.dispatchStatus.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="rounded-lg border border-zinc-200/80 bg-white p-3 space-y-1.5 text-xs">
                    <div className="font-semibold text-zinc-900">{packet.headlineTitle}</div>
                    <p className="text-zinc-600 whitespace-pre-wrap line-clamp-4 leading-relaxed">
                      {packet.fullBody}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-mono text-zinc-500">
                      <span>{packet.features.length} features</span>
                      <span>·</span>
                      <span>{packet.imageUrls.length} images</span>
                      {packet.videoUrl && (
                        <>
                          <span>·</span>
                          <span>Video ready</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => copyPacket(packet, false)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                    >
                      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {isCopied ? 'Copied Packet' : 'Copy Packet'}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyPacket(packet, true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
                    >
                      Copy &amp; Open Portal <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
