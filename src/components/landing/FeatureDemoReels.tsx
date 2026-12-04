'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  ExternalLink,
  Globe,
  MousePointer2,
  Search,
  Sparkles,
} from 'lucide-react';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { LAUNCH_PLATFORMS } from '@/lib/seed-data';

const ROADMAP_SCENES = [
  {
    phaseNum: '01',
    phaseTitle: 'Business Foundation',
    progressPct: 35,
    statusLabel: 'In Progress',
    tasks: [
      { title: 'Lock 1-sentence SaaS positioning', done: true },
      { title: 'Interview 5 target ICP buyers', done: true, justChecked: true },
      { title: 'Finalise Starter & Pro pricing tiers', done: false },
    ],
    cursorTarget: { x: '22%', y: '58%' },
  },
  {
    phaseNum: '06',
    phaseTitle: 'Private Beta',
    progressPct: 68,
    statusLabel: 'Active Sprint',
    tasks: [
      { title: 'Onboard 5–10 early beta founders', done: true },
      { title: 'Watch live sessions & fix friction', done: true, justChecked: true },
      { title: 'Convert first paid customer', done: false },
    ],
    cursorTarget: { x: '48%', y: '58%' },
  },
  {
    phaseNum: '07',
    phaseTitle: 'Public Launch',
    progressPct: 92,
    statusLabel: 'Launch Ready',
    tasks: [
      { title: 'Publish Product Hunt + maker comment', done: true },
      { title: 'Post Show HN & Indie Hackers story', done: true, justChecked: true },
      { title: 'Follow up with all Day-1 signups', done: true },
    ],
    cursorTarget: { x: '76%', y: '72%' },
  },
];

export function RoadmapDemoReel() {
  const shouldReduceMotion = useReducedMotion();
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const id = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % ROADMAP_SCENES.length);
    }, 3200);
    return () => clearInterval(id);
  }, [shouldReduceMotion]);

  const scene = ROADMAP_SCENES[sceneIdx];

  return (
    <div className="ff-card-elevated rounded-3xl overflow-hidden border border-zinc-200/90 bg-white">
      {/* Window Chrome Bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/70 bg-zinc-50/80 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          </div>
          <span className="ml-1 font-mono text-[11px] text-zinc-500">roadmap.founderflow</span>
        </div>

        <div className="flex items-center gap-1.5">
          {ROADMAP_SCENES.map((s, idx) => (
            <button
              key={s.phaseNum}
              type="button"
              onClick={() => setSceneIdx(idx)}
              className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-medium transition-colors cursor-pointer ${
                idx === sceneIdx
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white text-zinc-500 border border-zinc-200 hover:text-zinc-900'
              }`}
            >
              P{s.phaseNum}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Reel Canvas */}
      <div className="relative p-5 sm:p-6 min-h-[290px] flex flex-col justify-between bg-white">
        <div className="space-y-4">
          {/* Header + Progress Sweep */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff5a00]">
                Phase {scene.phaseNum} of 14
              </span>
              <AnimatePresence mode="wait">
                <motion.h4
                  key={scene.phaseNum}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="text-base font-semibold text-zinc-950"
                >
                  {scene.phaseTitle}
                </motion.h4>
              </AnimatePresence>
            </div>
            <div className="text-right">
              <div className="font-mono text-xs font-semibold text-zinc-950">{scene.progressPct}%</div>
              <div className="text-[10px] text-zinc-500">{scene.statusLabel}</div>
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-zinc-950"
              initial={false}
              animate={{ width: `${scene.progressPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>

          {/* Animated Task Cards */}
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.phaseNum}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="space-y-2 pt-1"
            >
              {scene.tasks.map((task, idx) => (
                <motion.div
                  key={task.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.06 }}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                    task.justChecked
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-zinc-200/80 bg-zinc-50/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {task.done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-zinc-400 shrink-0" />
                    )}
                    <span
                      className={`truncate font-medium ${
                        task.done ? 'text-zinc-900' : 'text-zinc-600'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-medium shrink-0 ${
                      task.done
                        ? 'bg-white border border-emerald-200 text-emerald-700'
                        : 'bg-white border border-zinc-200 text-zinc-500'
                    }`}
                  >
                    {task.done ? 'Done' : 'Next'}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Simulated Cursor + Video Progress Scrubber */}
        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ left: scene.cursorTarget.x, top: scene.cursorTarget.y }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute z-10 hidden sm:flex items-center gap-1"
          >
            <MousePointer2 className="h-4 w-4 fill-zinc-950 text-white drop-shadow-md" />
          </motion.div>
        )}

        <div className="pt-4 mt-4 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Interactive walkthrough
          </span>
          <span className="font-mono">14 Phases · 42 Tasks</span>
        </div>
      </div>
    </div>
  );
}

const DIRECTORY_DEMO_QUERIES = [
  { query: '', label: 'Top Picks', statusText: 'Ready to launch' },
  { query: 'AI Directory', label: 'AI Launch', statusText: 'Filtered to AI' },
  { query: 'Developer', label: 'Dev Tools', statusText: 'Filtered to Dev' },
];

export function DirectoryDemoReel() {
  const shouldReduceMotion = useReducedMotion();
  const [manualQuery, setManualQuery] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [submittedDemo, setSubmittedDemo] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || manualQuery !== null) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % DIRECTORY_DEMO_QUERIES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, manualQuery]);

  useEffect(() => {
    if (shouldReduceMotion || manualQuery !== null) return;
    setSubmittedDemo(false);
    const subTimer = setTimeout(() => setSubmittedDemo(true), 1500);
    return () => clearTimeout(subTimer);
  }, [stepIdx, shouldReduceMotion, manualQuery]);

  const activeQuery = manualQuery !== null ? manualQuery : DIRECTORY_DEMO_QUERIES[stepIdx].query;
  const filteredDir = LAUNCH_PLATFORMS.filter(
    (lp) =>
      lp.name.toLowerCase().includes(activeQuery.toLowerCase()) ||
      lp.category.toLowerCase().includes(activeQuery.toLowerCase())
  ).slice(0, 4);

  return (
    <div className="ff-card-elevated rounded-3xl overflow-hidden border border-zinc-200/90 bg-white">
      {/* Window Chrome */}
      <div className="flex items-center justify-between border-b border-zinc-200/70 bg-zinc-50/80 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          </div>
          <span className="ml-1 font-mono text-[11px] text-zinc-500">directory.founderflow</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-white border border-zinc-200 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
          <Sparkles className="h-2.5 w-2.5 text-[#ff5a00]" />
          {manualQuery !== null ? 'Custom filter' : DIRECTORY_DEMO_QUERIES[stepIdx].label}
        </span>
      </div>

      <div className="p-5 sm:p-6 space-y-3.5 min-h-[290px] flex flex-col justify-between">
        <div className="space-y-3">
          {/* Interactive Search Input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              value={activeQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder="Try searching: Product Hunt, AI Directory, BetaList..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-9 pr-16 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
            {manualQuery !== null ? (
              <button
                type="button"
                onClick={() => setManualQuery(null)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                Auto
              </button>
            ) : (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#ff5a00]">
                AUTO
              </span>
            )}
          </div>

          {/* Animated Directory Rows */}
          <AnimatePresence mode="popLayout">
            <motion.div
              key={activeQuery}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="space-y-2"
            >
              {filteredDir.map((lp, idx) => {
                const isActionRow = idx === 0 && submittedDemo && manualQuery === null;
                return (
                  <motion.div
                    key={lp.id}
                    layout
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                      isActionRow
                        ? 'border-zinc-900 bg-zinc-50'
                        : 'border-zinc-200/70 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlatformBadgeIcon logoKey={lp.logoKey} className="h-5 w-5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-900 truncate">{lp.name}</div>
                        <div className="text-[11px] text-zinc-500 truncate">{lp.category}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                          isActionRow
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {isActionRow ? (
                          <>
                            <Check className="h-2.5 w-2.5" /> Submitted
                          </>
                        ) : (
                          lp.pricingType
                        )}
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[10px] text-zinc-600">
                        <BookOpen className="h-2.5 w-2.5" /> Guide
                      </span>
                      <ExternalLink className="h-3 w-3 text-zinc-400" />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3 w-3 text-zinc-400" />
            15+ Launch Platforms &amp; Playbooks
          </span>
          <span className="font-mono">3 Free Preview</span>
        </div>
      </div>
    </div>
  );
}
