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

  return (
    <div className="relative min-h-screen bg-[#fbfbfa] text-zinc-900 px-4 py-10 flex flex-col items-center justify-center overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 ff-grain opacity-65" />

      <div className="relative z-10 w-full max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <FounderFlowLogo size="md" tone="light" />
          <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600 font-mono">
            Step {step} of 6
          </span>
        </div>

        <div className="mb-8 h-1.5 w-full rounded-full bg-zinc-200 overflow-hidden">
          <motion.div
            className="h-full bg-[#ff5a00]"
            initial={false}
            animate={{ width: `${(step / 6) * 100}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </div>

        <div className="ff-card-elevated rounded-3xl p-7 sm:p-9">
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
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#ff5a00]">
                    Step 1 — Your Product
                  </span>
                  <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
                    Tell us about your SaaS
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500">
                    We personalize your 14-phase growth roadmap around what you built.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">SaaS name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. PulseMetrics AI"
                      className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Website URL</label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://yourproduct.com"
                      className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Product description *</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Who does it serve, what problem does it solve, and what outcome does it deliver?"
                      className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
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
                className="space-y-5"
              >
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#ff5a00]">
                    Step 2 — Category
                  </span>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
                    Select your business category
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all cursor-pointer ${
                        category === cat
                          ? 'border-zinc-900 bg-zinc-900 text-white'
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
                className="space-y-5"
              >
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#ff5a00]">
                    Step 3 — Current Stage
                  </span>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
                    Where are you right now?
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    We will highlight the most relevant roadmap phase for your current momentum.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STAGES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStage(st)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                        stage === st
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      <span>{st}</span>
                      {stage === st && <Check className="h-4 w-4 text-[#ff5a00] shrink-0" />}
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
                className="space-y-5"
              >
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#ff5a00]">
                    Step 4 — Growth Targets
                  </span>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
                    What are your top goals?
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">Select one or more milestones.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {GOALS.map((g) => {
                    const selected = goals.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleGoal(g)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                          selected
                            ? 'border-[#ff5a00] bg-orange-50 text-zinc-900'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                        }`}
                      >
                        <span>{g}</span>
                        {selected && <Check className="h-4 w-4 text-[#ff5a00] shrink-0" />}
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
                className="space-y-5"
              >
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#ff5a00]">
                    Step 5 — Marketing Experience
                  </span>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
                    How experienced are you with SaaS marketing?
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {EXPERIENCES.map((exp) => (
                    <button
                      key={exp}
                      type="button"
                      onClick={() => setMarketingExperience(exp)}
                      className={`rounded-xl border px-4 py-4 text-center text-sm font-semibold transition-all cursor-pointer ${
                        marketingExperience === exp
                          ? 'border-zinc-900 bg-zinc-900 text-white'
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
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-600">
                      Workspace Ready
                    </span>
                    <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
                      {name} growth roadmap is generated
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                    <Compass className="h-4 w-4 text-[#ff5a00] mb-2" />
                    <div className="text-xs text-zinc-500">Category &amp; Stage</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{category}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{stage}</div>
                  </div>
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                    <Target className="h-4 w-4 text-zinc-900 mb-2" />
                    <div className="text-xs text-zinc-500">Primary Goal</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{goals[0]}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{marketingExperience} track</div>
                  </div>
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                    <Rocket className="h-4 w-4 text-[#ff5a00] mb-2" />
                    <div className="text-xs text-zinc-500">Roadmap Tasks</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">
                      {seededCount ?? 42} actionable tasks
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">Across 14 phases</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => router.push('/dashboard/billing')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-5 py-3 text-sm font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#ff5a00]" />
                  Choose a Plan to Unlock Command Center
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {step < 6 && (
            <div className="mt-8 flex items-center justify-between pt-5 border-t border-zinc-200/70">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < 5 ? (
                <button
                  type="button"
                  disabled={!canNext}
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={completeOnboarding}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-[#ff5a00]" />}
                  Generate Personalized Roadmap
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
