'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  FlaskConical,
  Globe,
  MousePointer2,
  Rocket,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { LAUNCH_PLATFORMS } from '@/lib/seed-data';

function WindowChrome({
  title,
  rightSlot,
}: {
  title: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between border-b border-zinc-200/70 bg-zinc-50/80 px-4 py-2.5">
      <div className="flex items-center gap-2">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
        </div>
        <span className="ml-1 font-mono text-[11px] text-zinc-500">{title}</span>
      </div>
      {rightSlot}
    </div>
  );
}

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
  const [blastTriggered, setBlastTriggered] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || manualQuery !== null) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % DIRECTORY_DEMO_QUERIES.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, manualQuery]);

  useEffect(() => {
    if (shouldReduceMotion || manualQuery !== null) return;
    setSubmittedDemo(false);
    setBlastTriggered(false);
    const blastTimer = setTimeout(() => setBlastTriggered(true), 950);
    const subTimer = setTimeout(() => setSubmittedDemo(true), 1550);
    return () => {
      clearTimeout(blastTimer);
      clearTimeout(subTimer);
    };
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
          <span className="ml-1 font-mono text-[11px] text-zinc-500">directory.founderflow/launch-kit</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setBlastTriggered(true);
            setSubmittedDemo(true);
          }}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
            blastTriggered
              ? 'bg-[#ff5a00] text-white'
              : 'bg-zinc-950 text-white hover:bg-zinc-800'
          }`}
        >
          <Rocket className="h-2.5 w-2.5" />
          {blastTriggered ? '1-Click Launched All (15+)' : '1-Click Launch All'}
        </button>
      </div>

      <div className="p-5 sm:p-6 space-y-3.5 min-h-[300px] flex flex-col justify-between">
        <div className="space-y-3">
          {/* Compact Saved Launch Kit Pill Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-200/70 bg-orange-50/50 px-3 py-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-zinc-800 font-medium">
              <Sparkles className="h-3.5 w-3.5 text-[#ff5a00] shrink-0" />
              <span>Kit: Tagline · 4 Features · 3 Images · Demo Video</span>
            </div>
            <span className="font-mono text-[10px] font-semibold text-[#c2410c]">
              {submittedDemo ? 'Packets Dispatched' : 'Ready to blast'}
            </span>
          </div>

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
                const isActionRow = (submittedDemo && manualQuery === null) || (blastTriggered && idx < 4);
                return (
                  <motion.div
                    key={lp.id}
                    layout
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                      isActionRow && idx === 0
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
                            <Check className="h-2.5 w-2.5" /> {idx === 0 ? 'Submitted' : 'Packet Ready'}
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
            1-Click Kit across 15+ Launch Platforms
          </span>
          <span className="font-mono">UTM + Webhook Ready</span>
        </div>
      </div>
    </div>
  );
}

const PLAYBOOK_SCENES = [
  {
    tag: 'Outbound',
    title: 'Cold Email Playbook',
    cost: '$0–$50',
    metric: 'Reply rate & Demos',
    templateTitle: 'Short B2B Cold Email',
    snippet: 'Hi {{firstName}}, noticed {{company}} handles multi-client scheduling. Quick look at how we cut that in half?',
  },
  {
    tag: 'Community',
    title: 'Reddit Organic Loop',
    cost: '$0 Organic',
    metric: 'UTM Signups',
    templateTitle: 'Transparent Founder Reply',
    snippet: 'Here is how to fix this in 3 manual steps. Full disclosure: I built TaskPilot to automate steps 2–3 if helpful.',
  },
  {
    tag: 'Inbound',
    title: 'Bottom-Funnel SEO',
    cost: '$0 Organic',
    metric: 'Search Trials',
    templateTitle: 'Comparison Page Outline',
    snippet: '1. Quick verdict table -> 2. Where Competitor wins -> 3. Where Your SaaS wins -> 4. Migration CTA',
  },
  {
    tag: 'Launch',
    title: 'Product Hunt Launch',
    cost: '$0 Organic',
    metric: 'Day-1 Activation',
    templateTitle: 'Maker Comment Formula',
    snippet: 'Hey Product Hunt! Built this because post-launch growth has too many moving pieces. Would love feedback on onboarding.',
  },
];

export function PlaybookDemoReel() {
  const shouldReduceMotion = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const t = setInterval(() => setIdx((p) => (p + 1) % PLAYBOOK_SCENES.length), 3200);
    return () => clearInterval(t);
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    setCopied(false);
    const t = setTimeout(() => setCopied(true), 1500);
    return () => clearTimeout(t);
  }, [idx, shouldReduceMotion]);

  const active = PLAYBOOK_SCENES[idx];

  return (
    <div className="ff-card-elevated rounded-3xl overflow-hidden border border-zinc-200/90 bg-white">
      <WindowChrome
        title="playbook.founderflow"
        rightSlot={
          <span className="font-mono text-[10px] text-zinc-500">17 Channels · 7-Day Plans</span>
        }
      />
      <div className="p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-2 gap-2.5">
          {PLAYBOOK_SCENES.map((card, i) => {
            const isActive = i === idx;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => setIdx(i)}
                className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                  isActive
                    ? 'border-zinc-950 bg-zinc-50 shadow-2xs'
                    : 'border-zinc-200/80 bg-white hover:border-zinc-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase text-[#ff5a00]">
                    {card.tag}
                  </span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-950 animate-pulse" />
                  )}
                </div>
                <div className="mt-1 text-xs font-semibold text-zinc-900 truncate">{card.title}</div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-500 border-t border-zinc-200/60 pt-1.5">
                  <span>{card.cost}</span>
                  <span className="font-medium text-zinc-700 truncate">{card.metric}</span>
                </div>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.title}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-zinc-900">{active.templateTitle}</span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                  copied
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-zinc-200 bg-white text-zinc-600'
                }`}
              >
                {copied ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
                {copied ? 'Copied' : 'Copy'}
              </span>
            </div>
            <p className="font-mono text-[11px] text-zinc-600 leading-relaxed">{active.snippet}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const CRM_FRAMES = [
  {
    stageLabel: 'Prospect Reply Logged',
    mrr: '$448',
    contacted: ['Acme Cloud', 'DevPulse', 'MetricFlow'],
    demo: ['ScaleStack', 'FlowDesk'],
    converted: ['RelayAI ($149)'],
    highlight: 'MetricFlow',
  },
  {
    stageLabel: 'Demo Booked via X DM',
    mrr: '$448',
    contacted: ['Acme Cloud', 'DevPulse'],
    demo: ['ScaleStack', 'FlowDesk', 'MetricFlow'],
    converted: ['RelayAI ($149)'],
    highlight: 'MetricFlow',
  },
  {
    stageLabel: 'Closed Paid Plan (+$299)',
    mrr: '$747',
    contacted: ['Acme Cloud', 'DevPulse'],
    demo: ['ScaleStack', 'FlowDesk'],
    converted: ['RelayAI ($149)', 'MetricFlow ($299)'],
    highlight: 'MetricFlow ($299)',
  },
];

export function CrmDemoReel() {
  const shouldReduceMotion = useReducedMotion();
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const t = setInterval(() => setFrameIdx((p) => (p + 1) % CRM_FRAMES.length), 2600);
    return () => clearInterval(t);
  }, [shouldReduceMotion]);

  const frame = CRM_FRAMES[frameIdx];

  return (
    <div className="ff-card-elevated rounded-3xl overflow-hidden border border-zinc-200/90 bg-white">
      <WindowChrome
        title="crm.founderflow"
        rightSlot={
          <div className="flex items-center gap-2 text-[10px]">
            <span className="text-zinc-500 hidden sm:inline">{frame.stageLabel}</span>
            <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono font-semibold text-emerald-700">
              MRR {frame.mrr}
            </span>
          </div>
        }
      />

      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { col: 'Contacted', badge: 'text-zinc-700', items: frame.contacted },
            { col: 'Demo Booked', badge: 'text-[#ff5a00]', items: frame.demo },
            { col: 'Converted', badge: 'text-emerald-700', items: frame.converted },
          ].map((lane) => (
            <div key={lane.col} className="rounded-xl bg-zinc-50 border border-zinc-200/70 p-3 min-h-[156px]">
              <div className={`text-[11px] font-semibold mb-2.5 flex items-center justify-between ${lane.badge}`}>
                <span>{lane.col}</span>
                <span className="font-mono text-[10px] text-zinc-400">{lane.items.length}</span>
              </div>
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {lane.items.map((item) => {
                    const isMoving = item === frame.highlight;
                    return (
                      <motion.div
                        key={item}
                        layout
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.3 }}
                        className={`rounded-lg border p-2.5 text-[11px] flex items-center gap-2 shadow-2xs ${
                          isMoving
                            ? 'border-zinc-950 bg-white text-zinc-950 ring-1 ring-zinc-950/10'
                            : 'border-zinc-200 bg-white text-zinc-800'
                        }`}
                      >
                        <UserCheck
                          className={`h-3.5 w-3.5 shrink-0 ${
                            lane.col === 'Converted' ? 'text-emerald-600' : 'text-[#ff5a00]'
                          }`}
                        />
                        <span className="truncate font-medium">{item}</span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const EXPERIMENT_FRAMES = [
  [
    { name: 'Cold Email — DevTools CTOs', budget: '$80', signups: 24, customers: 4, cac: '$20.00', active: true },
    { name: 'Indie Newsletter Sponsorship', budget: '$250', signups: 68, customers: 9, cac: '$27.78', active: false },
    { name: 'Comparison SEO Pages', budget: '$0', signups: 41, customers: 8, cac: '$0.00', active: false },
  ],
  [
    { name: 'Cold Email — DevTools CTOs', budget: '$80', signups: 34, customers: 7, cac: '$11.43', active: true },
    { name: 'Indie Newsletter Sponsorship', budget: '$250', signups: 72, customers: 10, cac: '$25.00', active: false },
    { name: 'Comparison SEO Pages', budget: '$0', signups: 52, customers: 11, cac: '$0.00', active: false },
  ],
];

export function ExperimentsDemoReel() {
  const shouldReduceMotion = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const t = setInterval(() => setTick((p) => (p + 1) % EXPERIMENT_FRAMES.length), 2800);
    return () => clearInterval(t);
  }, [shouldReduceMotion]);

  const rows = EXPERIMENT_FRAMES[tick];

  return (
    <div className="ff-card-elevated rounded-3xl overflow-hidden border border-zinc-200/90 bg-white">
      <WindowChrome
        title="experiments.founderflow"
        rightSlot={
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live CAC Sync
          </span>
        }
      />
      <div className="p-5 space-y-3">
        {rows.map((exp) => (
          <motion.div
            key={exp.name}
            layout
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
              exp.active
                ? 'border-zinc-900 bg-zinc-50'
                : 'border-zinc-200/80 bg-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <FlaskConical className="h-4 w-4 text-[#ff5a00]" />
              <span className="text-xs font-semibold text-zinc-900">{exp.name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] font-mono">
              <span className="text-zinc-500">Spend: {exp.budget}</span>
              <span className="text-zinc-700">{exp.signups} signups</span>
              <span className="text-emerald-700 font-semibold">{exp.customers} paid</span>
              <span className="rounded-md bg-zinc-950 px-2.5 py-0.5 text-white">CAC {exp.cac}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const ANALYTICS_FRAMES = [
  {
    source: 'PostHog Live Overview',
    kpis: [
      { k: 'Active Users', v: '184', c: 'text-zinc-900' },
      { k: 'Sessions', v: '312', c: 'text-zinc-900' },
      { k: 'Avg Duration', v: '14m 20s', c: 'text-[#ff5a00]' },
      { k: 'Avg. DAU', v: '46', c: 'text-emerald-600' },
    ],
    caption: 'Hourly active users, sessions & top pages from PostHog',
    bars: [28, 36, 42, 34, 58, 72, 86, 94],
  },
  {
    source: 'Stripe + Polar Live Sync',
    kpis: [
      { k: 'MRR', v: '$4,280', c: 'text-zinc-900' },
      { k: 'ARR', v: '$51.3k', c: 'text-zinc-900' },
      { k: 'LTV : CAC', v: '5.4x', c: 'text-[#ff5a00]' },
      { k: 'Retention', v: '94.8%', c: 'text-emerald-600' },
    ],
    caption: 'Synced MRR & retention progression',
    bars: [24, 34, 43, 52, 62, 74, 86, 96],
  },
];

export function AnalyticsDemoReel() {
  const shouldReduceMotion = useReducedMotion();
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const t = setInterval(() => setFrameIdx((p) => (p + 1) % ANALYTICS_FRAMES.length), 3000);
    return () => clearInterval(t);
  }, [shouldReduceMotion]);

  const frame = ANALYTICS_FRAMES[frameIdx];

  return (
    <div className="ff-card-elevated rounded-3xl overflow-hidden border border-zinc-200/90 bg-white">
      <WindowChrome
        title="analytics.founderflow"
        rightSlot={
          <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {frame.source}
          </span>
        }
      />

      <div className="p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {frame.kpis.map((m) => (
            <div key={m.k} className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3">
              <div className="text-[10px] font-mono text-zinc-500">{m.k}</div>
              <div className={`mt-1 text-base font-bold ${m.c}`}>{m.v}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-zinc-500 mb-2">
          <BarChart3 className="h-3.5 w-3.5 text-[#ff5a00]" />
          <span>{frame.caption}</span>
        </div>

        <div className="grid grid-cols-8 gap-2 h-24 items-end">
          {frame.bars.map((h, i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{ height: `${h}%` }}
              transition={{ duration: 0.6, delay: i * 0.04 }}
              className={`rounded-t-lg ${i >= 6 ? 'bg-[#ff5a00]' : 'bg-zinc-900'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
