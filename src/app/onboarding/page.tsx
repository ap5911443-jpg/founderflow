'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Loader2,
  Rocket,
  Sparkles,
  Target,
} from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';
import { captureEvent } from '@/lib/analytics/posthog-client';

const CATEGORIES = [
  'AI SaaS',
  'Developer tools',
  'Productivity',
  'Marketing',
  'Fintech',
  'E-commerce',
  'Education',
  'Other',
];

const STAGES = [
  'Product development completed',
  'Preparing to launch',
  'Recently launched',
  'Getting first customers',
  'Growing existing customers',
  'Scaling',
];

const GOALS = [
  'Get first 10 customers',
  'Get first 100 customers',
  'Reach 1,000 users',
  'Generate first recurring revenue',
  'Improve marketing',
  'Scale acquisition',
];

const EXPERIENCES = ['Beginner', 'Intermediate', 'Experienced'];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('AI SaaS');
  const [stage, setStage] = useState('Product development completed');
  const [goals, setGoals] = useState<string[]>(['Get first 10 customers']);
  const [marketingExperience, setMarketingExperience] = useState('Beginner');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [seededCount, setSeededCount] = useState<number | null>(null);

  function toggleGoal(goal: string) {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  async function completeOnboarding() {
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          websiteUrl,
          description,
          category,
          stage,
          goals: goals.length > 0 ? goals : ['Get first 10 customers'],
          marketingExperience,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/signup');
          return;
        }
        setError(data.error || 'Could not save startup profile.');
        return;
      }
      captureEvent('onboarding_completed', {
        category,
        stage,
        goals_count: goals.length || 1,
        marketing_experience: marketingExperience,
        seeded_tasks: data.seededTasksCount || 42,
      });
      setSeededCount(data.seededTasksCount || 42);
      setStep(6);
    } catch {
      setError('Network error while saving onboarding.');
    } finally {
      setSaving(false);
    }
  }

  const canNext =
    step === 1
      ? name.trim().length >= 1 && description.trim().length >= 5
      : step === 4
      ? goals.length > 0
      : true;

  const stepLabels = ['Product', 'Category', 'Stage', 'Goals', 'Experience'];

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900 px-4 py-10 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl">
        <div className="mb-5 flex items-center justify-center">
          <FounderFlowLogo size="md" tone="light" />
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 sm:p-8 shadow-xs">
          {/* Stalkr-style Horizontal Stepper */}
          {step <= 5 && (
            <div className="mb-7 flex flex-wrap items-center justify-center gap-2 text-xs">
              {stepLabels.map((label, idx) => {
                const n = idx + 1;
                const isDone = n < step;
                const isCurrent = n === step;
                return (
                  <React.Fragment key={label}>
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium transition-colors ${
                        isCurrent
                          ? 'bg-zinc-950 text-white'
                          : isDone
                          ? 'text-zinc-900'
                          : 'text-zinc-400'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold ${
                          isCurrent
                            ? 'bg-white/20 text-white'
                            : isDone
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {isDone ? <Check className="h-2.5 w-2.5" /> : n}
                      </span>
                      <span className="hidden sm:inline">{label}</span>
                    </div>
                    {idx < stepLabels.length - 1 && (
                      <div className="h-px w-4 sm:w-6 bg-zinc-200" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-5"
              >
                <h1 className="text-lg font-semibold tracking-tight text-zinc-950">
                  Your product
                </h1>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">SaaS name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. PulseMetrics AI"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Website URL</label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://yourproduct.com"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Description *</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Who it serves and the problem it solves..."
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                  Category
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${
                        category === cat
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                  Current stage
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STAGES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStage(st)}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-medium transition-all cursor-pointer ${
                        stage === st
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      <span>{st}</span>
                      {stage === st && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                  Growth goals
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {GOALS.map((g) => {
                    const selected = goals.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleGoal(g)}
                        className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-medium transition-all cursor-pointer ${
                          selected
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                        }`}
                      >
                        <span>{g}</span>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                  Marketing experience
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {EXPERIENCES.map((exp) => (
                    <button
                      key={exp}
                      type="button"
                      onClick={() => setMarketingExperience(exp)}
                      className={`rounded-lg border px-4 py-3.5 text-center text-xs font-medium transition-all cursor-pointer ${
                        marketingExperience === exp
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      {exp}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-xs text-emerald-600 font-medium">Ready</div>
                    <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                      {name} workspace created
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5">
                    <Compass className="h-4 w-4 text-zinc-400 mb-1.5" />
                    <div className="text-[11px] text-zinc-500">Category</div>
                    <div className="mt-0.5 text-xs font-semibold text-zinc-900">{category}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{stage}</div>
                  </div>
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5">
                    <Target className="h-4 w-4 text-zinc-400 mb-1.5" />
                    <div className="text-[11px] text-zinc-500">Goal</div>
                    <div className="mt-0.5 text-xs font-semibold text-zinc-900">{goals[0]}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{marketingExperience}</div>
                  </div>
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5">
                    <Rocket className="h-4 w-4 text-zinc-400 mb-1.5" />
                    <div className="text-[11px] text-zinc-500">Roadmap</div>
                    <div className="mt-0.5 text-xs font-semibold text-zinc-900">
                      {seededCount ?? 42} tasks
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">14 phases</div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => router.push('/dashboard')}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Open Workspace (Phase 1 Unlocked)
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push('/dashboard/billing')}
                    className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
                  >
                    View Plans
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {step < 6 && (
            <div className="mt-8 flex items-center justify-between pt-5 border-t border-zinc-200/70">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              {step < 5 ? (
                <button
                  type="button"
                  disabled={!canNext}
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={completeOnboarding}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  Create workspace
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
