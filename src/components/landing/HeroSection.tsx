'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Flag,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { FloatingElement } from '@/components/motion/MotionPrimitives';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';

const ROTATING_TARGETS = ['first 100 users.', 'launch velocity.', 'recurring revenue.'];

const FLOATING_CHIPS = [
  { name: 'Product Hunt', key: 'product-hunt', pos: '-left-6 -top-4', delay: 0 },
  { name: 'Reddit', key: 'reddit', pos: '-right-5 -top-4', delay: 0.7 },
  { name: 'YouTube', key: 'youtube', pos: '-left-6 -bottom-4', delay: 1.2 },
  { name: 'LinkedIn', key: 'linkedin', pos: '-right-5 -bottom-4', delay: 0.4 },
];

export function HeroSection() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [targetIdx, setTargetIdx] = useState(0);
  const [saasName, setSaasName] = useState('');

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = setInterval(() => {
      setTargetIdx((i) => (i + 1) % ROTATING_TARGETS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [shouldReduceMotion]);

  function handleQuickStart(e: React.FormEvent) {
    e.preventDefault();
    const q = saasName.trim() ? `?saas=${encodeURIComponent(saasName.trim())}` : '';
    router.push(`/signup${q}`);
  }

  return (
    <section className="relative overflow-hidden bg-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 ff-grain opacity-65" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-56 left-1/2 h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-gradient-to-b from-zinc-100/80 to-transparent blur-3xl"
      />

      <div className="relative mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[1360px] items-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
        <div className="grid w-full grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-[0.76fr_1.24fr] xl:grid-cols-[0.72fr_1.28fr] lg:items-center lg:gap-12">
          {/* LEFT EDITORIAL COLUMN */}
          <div>
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06 }}
              className="max-w-[540px] text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] text-zinc-900 sm:text-[46px] md:text-[52px] xl:text-[58px]"
            >
              <span className="block">Your SaaS is built.</span>
              <span className="block">Now let&apos;s grow</span>
              <span className="relative inline-block min-h-[1.08em] text-[#FF4500]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_TARGETS[targetIdx]}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block whitespace-nowrap"
                  >
                    {ROTATING_TARGETS[targetIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14 }}
              className="mt-5 max-w-[460px] text-[15.5px] leading-[1.6] text-zinc-500 md:text-[16.5px]"
            >
              Launch, market and scale across{' '}
              <span className="inline-flex items-center gap-1.5 align-middle">
                <PlatformBadgeIcon logoKey="product-hunt" className="h-4.5 w-4.5" />
                <span className="font-semibold text-zinc-800">Product Hunt</span>
              </span>
              ,{' '}
              <span className="inline-flex items-center gap-1.5 align-middle">
                <PlatformBadgeIcon logoKey="reddit" className="h-4.5 w-4.5" />
                <span className="font-semibold text-zinc-800">Reddit</span>
              </span>
              ,{' '}
              <span className="inline-flex items-center gap-1.5 align-middle">
                <PlatformBadgeIcon logoKey="x" className="h-4 w-4" />
                <span className="font-semibold text-zinc-800">X</span>
              </span>{' '}
              and{' '}
              <span className="inline-flex items-center gap-1.5 align-middle">
                <PlatformBadgeIcon logoKey="linkedin" className="h-4.5 w-4.5" />
                <span className="font-semibold text-zinc-800">LinkedIn</span>
              </span>
              .
            </motion.p>

            {/* Pill Action Input + Primary CTA */}
            <motion.form
              onSubmit={handleQuickStart}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mt-7 flex w-full max-w-[460px] flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <div className="flex h-12 w-full min-w-0 items-center gap-2.5 rounded-full border border-zinc-200 bg-white px-4 shadow-[0_14px_38px_rgba(24,24,27,0.08)] transition-colors focus-within:border-zinc-900 focus-within:ring-2 focus-within:ring-zinc-900/10 sm:w-[220px] sm:flex-none">
                <Sparkles className="h-[17px] w-[17px] shrink-0 text-[#ff5a00]" />
                <input
                  type="text"
                  value={saasName}
                  onChange={(e) => setSaasName(e.target.value)}
                  placeholder="Your SaaS name..."
                  aria-label="Your SaaS name"
                  className="h-full min-w-0 flex-1 bg-transparent text-[14.5px] text-zinc-900 outline-none placeholder:text-zinc-400"
                />
              </div>

              <button
                type="submit"
                className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-zinc-900 px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer"
              >
                Start growing your SaaS
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.form>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="mt-5 flex flex-wrap items-center gap-3.5 text-[13px] text-zinc-500"
            >
              <span>
                <strong className="font-semibold text-zinc-900">Phase 1 free</strong> · Full plans from{' '}
                <strong className="font-semibold text-zinc-900">$5.99/mo</strong>
              </span>
              <span className="text-zinc-300">·</span>
              <a
                href="#product-preview"
                className="inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4"
              >
                Explore the platform
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: ENLARGED INTERACTIVE COMMAND CENTER SHOWCASE */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="relative w-full"
          >
            {/* Floating Satellite Chips */}
            {FLOATING_CHIPS.map((chip) => (
              <FloatingElement
                key={chip.name}
                amplitude={5}
                duration={5.2 + chip.delay}
                delay={chip.delay}
                className={`hidden xl:flex absolute z-20 ${chip.pos} items-center gap-2 rounded-full border border-zinc-200/90 bg-white px-3.5 py-2 shadow-[0_12px_28px_rgba(24,24,27,0.1)]`}
              >
                <PlatformBadgeIcon logoKey={chip.key} className="h-5 w-5" />
                <span className="text-xs font-semibold text-zinc-800">{chip.name}</span>
              </FloatingElement>
            ))}

            <div className="ff-card-elevated rounded-3xl p-5 sm:p-7">
              {/* Top Window Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-zinc-200/70">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex gap-1.5 shrink-0">
                    <span className="h-3 w-3 rounded-full bg-zinc-200" />
                    <span className="h-3 w-3 rounded-full bg-zinc-200" />
                    <span className="h-3 w-3 rounded-full bg-zinc-200" />
                  </div>
                  <span className="ml-1.5 font-mono text-xs text-zinc-500 truncate">
                    FounderFlow
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-700 shrink-0">
                  <Flag className="h-3.5 w-3.5" />
                  Phase 7 · Public Launch
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5">
                {/* Left: Roadmap Progress */}
                <div className="sm:col-span-6 rounded-2xl border border-zinc-200/70 bg-zinc-50/70 p-4 sm:p-5 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-900">
                        <Compass className="h-4 w-4 text-[#ff5a00]" />
                        Startup Roadmap
                      </span>
                      <span className="font-mono text-xs font-semibold text-zinc-900">68%</span>
                    </div>

                    {[
                      { label: '01 · Business Foundation', pct: 100, color: 'bg-zinc-900' },
                      { label: '05 · Launch Prep', pct: 100, color: 'bg-zinc-900' },
                      { label: '07 · Public Launch', pct: 75, color: 'bg-[#ff5a00]' },
                      { label: '09 · Direct Acquisition', pct: 40, color: 'bg-emerald-500' },
                    ].map((item) => (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-700 font-medium">{item.label}</span>
                          <span className="font-mono text-zinc-500">{item.pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-zinc-200/80 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.pct}%` }}
                            transition={{ duration: 0.95, delay: 0.35 }}
                            className={`h-full rounded-full ${item.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-white p-3 flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div className="text-xs font-medium text-zinc-800">Launch kit verified</div>
                  </div>
                </div>

                {/* Right: Acquisition + Directory */}
                <div className="sm:col-span-6 space-y-4">
                  <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-900">Customer Acquisition</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <TrendingUp className="h-3.5 w-3.5" /> +42%
                      </span>
                    </div>
                    <div className="mt-4 flex items-end gap-2 h-28 sm:h-32">
                      {[25, 40, 36, 58, 70, 84, 96].map((h, i) => (
                        <motion.div
                          key={i}
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 0.65, delay: 0.3 + i * 0.05 }}
                          className={`flex-1 rounded-t-lg ${
                            i === 6 ? 'bg-[#ff5a00]' : 'bg-zinc-900/85'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-zinc-200/70 bg-zinc-50/70 p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-900">
                        <Layers className="h-4 w-4 text-zinc-700" />
                        Launch Directory
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#ff5a00]">
                        1-Click · 15+ sites
                      </span>
                    </div>
                    <div className="space-y-2">
                      {[
                        { name: 'Product Hunt', tag: 'Featured', key: 'product-hunt', cls: 'bg-orange-50 text-[#ff5a00] border-orange-200' },
                        { name: 'Hacker News', tag: 'Submitted', key: 'hacker-news', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                        { name: 'BetaList', tag: 'Preparing', key: 'growth', cls: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
                      ].map((row) => (
                        <div
                          key={row.name}
                          className="flex items-center justify-between rounded-xl bg-white border border-zinc-200/70 px-3 py-2"
                        >
                          <span className="inline-flex items-center gap-2.5 text-xs font-medium text-zinc-800">
                            <PlatformBadgeIcon logoKey={row.key} className="h-4 w-4" />
                            {row.name}
                          </span>
                          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${row.cls}`}>
                            {row.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
