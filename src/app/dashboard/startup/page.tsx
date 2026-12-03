'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Rocket, Save } from 'lucide-react';
import type { StartupProfile } from '@/types/domain';

const CATEGORIES = ['AI SaaS', 'Developer tools', 'Productivity', 'Marketing', 'Fintech', 'E-commerce', 'Education', 'Other'];
const STAGES = ['Product development completed', 'Preparing to launch', 'Recently launched', 'Getting first customers', 'Growing existing customers', 'Scaling'];
const ALL_GOALS = ['Get first 10 customers', 'Get first 100 customers', 'Reach 1,000 users', 'Generate first recurring revenue', 'Improve marketing', 'Scale acquisition'];
const EXPERIENCES = ['Beginner', 'Intermediate', 'Experienced'];

export default function MyStartupPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('AI SaaS');
  const [stage, setStage] = useState('Product development completed');
  const [goals, setGoals] = useState<string[]>([]);
  const [marketingExperience, setMarketingExperience] = useState('Beginner');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        const s: StartupProfile | null = data.startup;
        if (s) {
          setName(s.name);
          setWebsiteUrl(s.websiteUrl);
          setDescription(s.description);
          setCategory(s.category);
          setStage(s.stage);
          setGoals(s.goals || []);
          setMarketingExperience(s.marketingExperience);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  function toggleGoal(goal: string) {
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startup: { name, websiteUrl, description, category, stage, goals, marketingExperience },
        }),
      });
      const json = await res.json();
      if (!res.ok) setError(json.error || 'Could not update startup details.');
      else setSavedMsg('Startup profile saved.');
    } catch {
      setError('Network error.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading startup profile...
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-900 text-white">
          <Rocket className="h-5 w-5 text-[#ff5a00]" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">My Startup</h1>
          <p className="text-xs text-zinc-500">Manage your SaaS positioning, business stage, and growth goals.</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="ff-card-elevated rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">SaaS Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Website URL</label>
            <input
              type="text"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://yourproduct.com"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1.5">Product Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Current Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900"
            >
              {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Marketing Experience</label>
            <select
              value={marketingExperience}
              onChange={(e) => setMarketingExperience(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900"
            >
              {EXPERIENCES.map((ex) => <option key={ex} value={ex}>{ex}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-2">Growth Goals</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ALL_GOALS.map((g) => {
              const selected = goals.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGoal(g)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${
                    selected
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Startup Profile
        </button>
      </form>
    </div>
  );
}
