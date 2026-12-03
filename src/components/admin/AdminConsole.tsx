'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2, Users } from 'lucide-react';
import { formatCurrencyCents, formatDateShort } from '@/lib/utils';
import type {
  LaunchPlatform,
  MarketingGuide,
  ResourceItem,
  UserProfile,
  UserRole,
  UserSubscription,
} from '@/types/domain';

interface AdminPayload {
  totalUsers: number;
  activeSubscriptions: number;
  starterSubscribers: number;
  proSubscribers: number;
  canceledSubscriptions: number;
  estimatedMrrCents: number;
  recentSignupsCount: number;
  users: (UserProfile & { subscription: UserSubscription | null })[];
  platforms: LaunchPlatform[];
  guides: MarketingGuide[];
  resources: ResourceItem[];
}

export function AdminConsole() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'users' | 'directory' | 'guides' | 'resources'>('users');
  const [error, setError] = useState('');

  const [platName, setPlatName] = useState('');
  const [platUrl, setPlatUrl] = useState('');
  const [platCat, setPlatCat] = useState('Indie Launchpad');

  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resCat, setResCat] = useState('Growth');
  const [resUrl, setResUrl] = useState('/dashboard/playbook');
  const [resTier, setResTier] = useState<'starter' | 'pro'>('starter');

  const [guideName, setGuideName] = useState('');
  const [guideCat, setGuideCat] = useState('Organic');
  const [guideOverview, setGuideOverview] = useState('');

  async function loadAdmin() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      const json = await res.json();
      if (!res.ok) setError(json.error || 'Access denied.');
      else setData(json);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdmin();
  }, []);

  async function updateUserRole(userId: string, role: UserRole) {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    if (res.ok) await loadAdmin();
  }

  async function addPlatform(e: React.FormEvent) {
    e.preventDefault();
    const slug = platName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await fetch('/api/admin/directory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug,
        name: platName,
        logoKey: 'growth',
        description: `${platName} SaaS launch directory listing.`,
        websiteUrl: platUrl,
        submissionUrl: platUrl,
        category: platCat,
        pricingType: 'free',
        difficulty: 'medium',
        isVerifiedPolicy: false,
      }),
    });
    if (res.ok) {
      setPlatName('');
      setPlatUrl('');
      await loadAdmin();
    }
  }

  async function deletePlatform(id: string) {
    const res = await fetch(`/api/admin/directory?id=${id}`, { method: 'DELETE' });
    if (res.ok) await loadAdmin();
  }

  async function addResource(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/resources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: resTitle,
        description: resDesc,
        category: resCat,
        url: resUrl,
        resourceType: 'Guide',
        tierRequired: resTier,
      }),
    });
    if (res.ok) {
      setResTitle('');
      setResDesc('');
      await loadAdmin();
    }
  }

  async function deleteResource(id: string) {
    const res = await fetch(`/api/admin/resources?id=${id}`, { method: 'DELETE' });
    if (res.ok) await loadAdmin();
  }

  async function addGuide(e: React.FormEvent) {
    e.preventDefault();
    const slug = guideName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await fetch('/api/admin/guides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug,
        channelName: guideName,
        category: guideCat,
        overview: guideOverview,
        whoShouldUse: 'SaaS founders scaling acquisition',
        whyItWorks: 'Repeatable channel leverage',
        steps: ['Define ICP target', 'Launch initial test', 'Measure CAC in Experiments'],
        estimatedCost: '$0',
        difficulty: 'intermediate',
        tierRequired: 'starter',
      }),
    });
    if (res.ok) {
      setGuideName('');
      setGuideOverview('');
      await loadAdmin();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading admin metrics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Unable to load admin console.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Platform Admin Overview</h1>
        <p className="text-xs text-zinc-500">Live platform user, subscription, MRR, and catalog management.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Total Users', value: data.totalUsers },
          { label: 'Active Subs', value: data.activeSubscriptions },
          { label: 'Starter', value: data.starterSubscribers },
          { label: 'Pro', value: data.proSubscribers },
          { label: 'Est. MRR', value: formatCurrencyCents(data.estimatedMrrCents) },
          { label: 'Signups (7d)', value: data.recentSignupsCount },
          { label: 'Canceled', value: data.canceledSubscriptions },
        ].map((k) => (
          <div key={k.label} className="ff-card rounded-2xl p-3.5">
            <div className="text-[11px] text-zinc-500">{k.label}</div>
            <div className="mt-1 text-xl font-bold text-zinc-900">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-zinc-200/80 pb-3">
        {[
          { id: 'users', label: `Users & Subscriptions (${data.users.length})` },
          { id: 'directory', label: `Launch Directory (${data.platforms.length})` },
          { id: 'guides', label: `Marketing Guides (${data.guides.length})` },
          { id: 'resources', label: `Resources (${data.resources.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-zinc-900 text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="ff-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] uppercase text-zinc-500">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Onboarding</th>
                  <th className="py-3 px-4">Plan</th>
                  <th className="py-3 px-4">Sub Status</th>
                  <th className="py-3 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-zinc-900 flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-zinc-400" />
                        {u.fullName || 'Unnamed'}
                      </div>
                      <div className="text-[11px] text-zinc-500">{u.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                        className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900"
                      >
                        <option value="founder">founder</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-zinc-700">
                      {u.onboardingCompleted ? 'Completed' : 'Pending'}
                    </td>
                    <td className="py-3 px-4 uppercase font-mono text-[#ff5a00]">
                      {u.subscription?.plan || 'free'}
                    </td>
                    <td className="py-3 px-4 capitalize text-zinc-700">
                      {u.subscription?.status || 'inactive'}
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-500">
                      {formatDateShort(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'directory' && (
        <div className="space-y-4">
          <form onSubmit={addPlatform} className="ff-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input required placeholder="Platform Name" value={platName} onChange={(e) => setPlatName(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input required type="url" placeholder="https://..." value={platUrl} onChange={(e) => setPlatUrl(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input placeholder="Category" value={platCat} onChange={(e) => setPlatCat(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Add Platform
            </button>
          </form>

          <div className="ff-card rounded-2xl divide-y divide-zinc-200/60">
            {data.platforms.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-zinc-900">{p.name}</span>
                  <span className="ml-2 text-zinc-500">({p.category})</span>
                </div>
                <button type="button" onClick={() => deletePlatform(p.id)} className="shrink-0 text-zinc-400 hover:text-rose-600 cursor-pointer">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'guides' && (
        <div className="space-y-4">
          <form onSubmit={addGuide} className="ff-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input required placeholder="Channel Name" value={guideName} onChange={(e) => setGuideName(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input required placeholder="Category" value={guideCat} onChange={(e) => setGuideCat(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input required placeholder="Overview summary..." value={guideOverview} onChange={(e) => setGuideOverview(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Add Guide
            </button>
          </form>

          <div className="ff-card rounded-2xl divide-y divide-zinc-200/60">
            {data.guides.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-zinc-900">{g.channelName}</span>
                  <span className="ml-2 text-zinc-500">{g.category}</span>
                </div>
                <span className="shrink-0 uppercase font-mono text-[#ff5a00]">{g.tierRequired}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'resources' && (
        <div className="space-y-4">
          <form onSubmit={addResource} className="ff-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input required placeholder="Title" value={resTitle} onChange={(e) => setResTitle(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input required placeholder="Description" value={resDesc} onChange={(e) => setResDesc(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <input placeholder="Category" value={resCat} onChange={(e) => setResCat(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900" />
            <select value={resTier} onChange={(e) => setResTier(e.target.value as 'starter' | 'pro')} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900">
              <option value="starter">Starter</option>
              <option value="pro">Pro</option>
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Add Resource
            </button>
          </form>

          <div className="ff-card rounded-2xl divide-y divide-zinc-200/60">
            {data.resources.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-zinc-900">{r.title}</span>
                  <span className="ml-2 text-zinc-500">({r.tierRequired})</span>
                </div>
                <button type="button" onClick={() => deleteResource(r.id)} className="shrink-0 text-zinc-400 hover:text-rose-600 cursor-pointer">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
