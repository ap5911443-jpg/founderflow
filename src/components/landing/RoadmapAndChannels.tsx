'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  ExternalLink,
  Gauge,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { ScrollReveal } from '@/components/motion/MotionPrimitives';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { MARKETING_GUIDES, MASTER_TASKS, ROADMAP_PHASES } from '@/lib/seed-data';

interface ChannelShowcaseItem {
  id: string;
  name: string;
  logoKey: string;
  tagline: string;
  whatItIs: string;
  whoItWorksFor: string;
  howToStart: string;
  steps: string[];
  costLevel: string;
  difficulty: string;
  resources: { label: string; url: string }[];
}

const CHANNEL_CARDS: ChannelShowcaseItem[] = [
  {
    id: 'product-hunt',
    name: 'Product Hunt',
    logoKey: 'product-hunt',
    tagline: '24-hour startup discovery launch',
    whatItIs: MARKETING_GUIDES[0].overview,
    whoItWorksFor: MARKETING_GUIDES[0].whoShouldUse,
    howToStart: 'Prepare gallery visuals, 45s demo video, and maker story 2 weeks prior.',
    steps: MARKETING_GUIDES[0].steps,
    costLevel: MARKETING_GUIDES[0].estimatedCost,
    difficulty: 'Intermediate',
    resources: [{ label: 'Product Hunt', url: 'https://www.producthunt.com' }],
  },
  {
    id: 'reddit',
    name: 'Reddit',
    logoKey: 'reddit',
    tagline: 'High-intent problem solving threads',
    whatItIs: MARKETING_GUIDES[1].overview,
    whoItWorksFor: MARKETING_GUIDES[1].whoShouldUse,
    howToStart: 'Identify 5 active subreddits and contribute genuinely before mentioning your SaaS.',
    steps: MARKETING_GUIDES[1].steps,
    costLevel: '$0',
    difficulty: 'Intermediate',
    resources: [{ label: 'Reddit', url: 'https://www.reddit.com' }],
  },
  {
    id: 'x',
    name: 'X',
    logoKey: 'x',
    tagline: 'Build in public & short video demos',
    whatItIs: MARKETING_GUIDES[2].overview,
    whoItWorksFor: MARKETING_GUIDES[2].whoShouldUse,
    howToStart: 'Optimize bio with outcome + URL, then post 4 tactical/demo updates weekly.',
    steps: MARKETING_GUIDES[2].steps,
    costLevel: '$0',
    difficulty: 'Beginner',
    resources: [{ label: 'X', url: 'https://x.com' }],
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    logoKey: 'linkedin',
    tagline: 'Organic B2B authority & outreach',
    whatItIs: MARKETING_GUIDES[3].overview,
    whoItWorksFor: MARKETING_GUIDES[3].whoShouldUse,
    howToStart: 'Reframe your profile around buyer outcomes and post 3 workflow teardowns/week.',
    steps: MARKETING_GUIDES[3].steps,
    costLevel: '$0',
    difficulty: 'Beginner',
    resources: [{ label: 'LinkedIn', url: 'https://www.linkedin.com' }],
  },
  {
    id: 'hacker-news',
    name: 'Hacker News',
    logoKey: 'hacker-news',
    tagline: 'Technical Show HN credibility',
    whatItIs: MARKETING_GUIDES[4].overview,
    whoItWorksFor: MARKETING_GUIDES[4].whoShouldUse,
    howToStart: 'Offer instant frictionless product inspection and write an honest technical intro.',
    steps: MARKETING_GUIDES[4].steps,
    costLevel: '$0',
    difficulty: 'Advanced',
    resources: [{ label: 'Hacker News', url: 'https://news.ycombinator.com' }],
  },
  {
    id: 'indie-hackers',
    name: 'Indie Hackers',
    logoKey: 'indie-hackers',
    tagline: 'Transparent founder milestones',
    whatItIs: 'Community of bootstrapped founders sharing product launches, growth lessons, and early traction.',
    whoItWorksFor: 'Bootstrapped SaaS, micro-SaaS, and founder-focused tools.',
    howToStart: 'Create a product profile and share candid milestone breakdowns.',
    steps: ['Set up product profile with clear positioning.', 'Post honest build & launch retrospectives.', 'Engage with peers facing similar early-stage hurdles.'],
    costLevel: '$0',
    difficulty: 'Beginner',
    resources: [{ label: 'Indie Hackers', url: 'https://www.indiehackers.com' }],
  },
  {
    id: 'seo',
    name: 'SEO',
    logoKey: 'google',
    tagline: 'Compounding high-intent search',
    whatItIs: MARKETING_GUIDES[5].overview,
    whoItWorksFor: MARKETING_GUIDES[5].whoShouldUse,
    howToStart: 'Publish 3 bottom-of-funnel comparison or workflow guide pages first.',
    steps: MARKETING_GUIDES[5].steps,
    costLevel: '$0 - $150/mo',
    difficulty: 'Intermediate',
    resources: [{ label: 'Google Search Central', url: 'https://developers.google.com/search' }],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    logoKey: 'youtube',
    tagline: 'Searchable video walkthroughs',
    whatItIs: MARKETING_GUIDES[7].overview,
    whoItWorksFor: MARKETING_GUIDES[7].whoShouldUse,
    howToStart: 'Record a crisp 6-minute tutorial targeting an exact "How to [workflow]" search.',
    steps: MARKETING_GUIDES[7].steps,
    costLevel: '$0 - $200',
    difficulty: 'Intermediate',
    resources: [{ label: 'YouTube Creators', url: 'https://www.youtube.com/creators/' }],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    logoKey: 'instagram',
    tagline: 'Short-form Reels discovery',
    whatItIs: MARKETING_GUIDES[8].overview,
    whoItWorksFor: MARKETING_GUIDES[8].whoShouldUse,
    howToStart: 'Film 25-second vertical demos with strong visual hooks in the first 3 seconds.',
    steps: MARKETING_GUIDES[8].steps,
    costLevel: '$0',
    difficulty: 'Intermediate',
    resources: [{ label: 'Instagram', url: 'https://www.instagram.com' }],
  },
  {
    id: 'cold-email',
    name: 'Cold Email',
    logoKey: 'email',
    tagline: 'Direct B2B pipeline velocity',
    whatItIs: MARKETING_GUIDES[9].overview,
    whoItWorksFor: MARKETING_GUIDES[9].whoShouldUse,
    howToStart: 'Build a tight 50-lead list around a single buying trigger and send 3-touch sequences.',
    steps: MARKETING_GUIDES[9].steps,
    costLevel: '$30 - $150/mo',
    difficulty: 'Intermediate',
    resources: [{ label: 'FounderFlow CRM', url: '/signup' }],
  },
  {
    id: 'influencer',
    name: 'Influencer Marketing',
    logoKey: 'youtube',
    tagline: 'Niche micro-creator collabs',
    whatItIs: MARKETING_GUIDES[11].overview,
    whoItWorksFor: MARKETING_GUIDES[11].whoShouldUse,
    howToStart: 'Partner with 5k-50k creators on hybrid flat fee + recurring commission.',
    steps: MARKETING_GUIDES[11].steps,
    costLevel: '$100 - $1,500',
    difficulty: 'Intermediate',
    resources: [{ label: 'FounderFlow Playbook', url: '/signup' }],
  },
  {
    id: 'affiliate',
    name: 'Affiliate Marketing',
    logoKey: 'growth',
    tagline: 'Commission-only customer referrals',
    whatItIs: MARKETING_GUIDES[12].overview,
    whoItWorksFor: MARKETING_GUIDES[12].whoShouldUse,
    howToStart: 'Launch a 20-30% recurring program and invite your happiest active users.',
    steps: MARKETING_GUIDES[12].steps,
    costLevel: '20-30% rev share',
    difficulty: 'Intermediate',
    resources: [{ label: 'FounderFlow Playbook', url: '/signup' }],
  },
  {
    id: 'google-ads',
    name: 'Google Ads',
    logoKey: 'ads',
    tagline: 'Exact-match bottom-of-funnel',
    whatItIs: MARKETING_GUIDES[14].overview,
    whoItWorksFor: MARKETING_GUIDES[14].whoShouldUse,
    howToStart: 'Test 5 exact-match intent keywords with a strict daily cap and negative keywords.',
    steps: MARKETING_GUIDES[14].steps,
    costLevel: '$300+/mo test',
    difficulty: 'Advanced',
    resources: [{ label: 'Google Ads', url: 'https://ads.google.com' }],
  },
  {
    id: 'meta-ads',
    name: 'Meta Ads',
    logoKey: 'ads',
    tagline: 'Visual creative & retargeting',
    whatItIs: MARKETING_GUIDES[15].overview,
    whoItWorksFor: MARKETING_GUIDES[15].whoShouldUse,
    howToStart: 'Start with pricing-page retargeting using 3-4 distinct short video hooks.',
    steps: MARKETING_GUIDES[15].steps,
    costLevel: '$300+/mo test',
    difficulty: 'Advanced',
    resources: [{ label: 'Meta Business', url: 'https://www.facebook.com/business' }],
  },
  {
    id: 'discord',
    name: 'Discord Communities',
    logoKey: 'discord',
    tagline: 'Peer-trusted niche communities',
    whatItIs: MARKETING_GUIDES[13].overview,
    whoItWorksFor: MARKETING_GUIDES[13].whoShouldUse,
    howToStart: 'Join 3-5 niche Discord/Slack hubs, help peers solve problems, and share free resources.',
    steps: MARKETING_GUIDES[13].steps,
    costLevel: '$0',
    difficulty: 'Beginner',
    resources: [{ label: 'Discord', url: 'https://discord.com' }],
  },
];

export function RoadmapAndChannels() {
  const [activePhase, setActivePhase] = useState(ROADMAP_PHASES[0]);
  const [selectedChannel, setSelectedChannel] = useState<ChannelShowcaseItem | null>(null);

  const phaseTasks = MASTER_TASKS.filter((t) => t.phaseNumber === activePhase.phaseNumber);

  return (
    <>
      {/* SECTION G — CHRONOLOGICAL ROADMAP VISUALIZATION */}
      <section className="relative mx-auto max-w-[1200px] px-4 sm:px-6 py-16 sm:py-24 md:py-32">
        <ScrollReveal className="max-w-2xl">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#ff5a00]">
            14-Stage Growth Timeline
          </span>
          <h2 className="mt-3 text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-zinc-900">
            From finished product to your first 1,000 customers.
          </h2>
          <p className="mt-4 text-[16px] text-zinc-500">
            Click any stage below to inspect the exact tasks and expected outcome for that milestone.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 14-Stage Interactive Selector */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ROADMAP_PHASES.map((phase) => {
              const isActive = phase.phaseNumber === activePhase.phaseNumber;
              return (
                <button
                  key={phase.phaseNumber}
                  type="button"
                  onClick={() => setActivePhase(phase)}
                  className={`group flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all cursor-pointer ${
                    isActive
                      ? 'border-[#ff5a00]/70 bg-orange-50/75 text-zinc-900 shadow-[0_10px_24px_rgba(255,90,0,0.10)] ring-1 ring-[#ff5a00]/20'
                      : 'border-zinc-200/80 bg-white hover:border-zinc-300 hover:bg-zinc-50/70 text-zinc-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        isActive ? 'bg-[#ff5a00] text-white' : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {phase.phaseNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold truncate text-zinc-900">
                        {phase.title}
                      </div>
                      <div className={`text-[11px] truncate ${isActive ? 'text-zinc-600' : 'text-zinc-500'}`}>
                        {phase.subtitle}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isActive ? 'text-[#ff5a00] translate-x-0.5' : 'text-zinc-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Stage Inspector (Light Editorial Card) */}
          <div className="lg:col-span-5 ff-card-elevated rounded-3xl p-5 sm:p-7 text-zinc-900 lg:sticky lg:top-20">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePhase.phaseNumber}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#ff5a00] px-3 py-1 font-mono text-xs font-semibold text-white">
                    Stage {String(activePhase.phaseNumber).padStart(2, '0')} of 14
                  </span>
                  <span className="text-xs text-zinc-500">{phaseTasks.length} core tasks</span>
                </div>

                <div>
                  <h3 className="text-2xl font-semibold tracking-tight text-zinc-900">{activePhase.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{activePhase.summary}</p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <Target className="h-4 w-4" />
                    Expected Outcome
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-emerald-900/90">{activePhase.expectedOutcome}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Key Action Tasks
                  </div>
                  {phaseTasks.map((task) => (
                    <div key={task.id} className="rounded-xl border border-zinc-200/80 bg-zinc-50/75 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#ff5a00] shrink-0 mt-0.5" />
                          <span className="text-xs font-semibold text-zinc-900">{task.title}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500 shrink-0">
                          <Clock className="h-3 w-3" /> {task.estimatedMinutes}m
                        </span>
                      </div>
                      <p className="mt-1 pl-6 text-[11px] text-zinc-600">{task.explanation}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* SECTION H — MARKETING CHANNEL SHOWCASE */}
      <section
        id="channels"
        className="relative isolate overflow-hidden border-y border-zinc-200/70 bg-zinc-50/75 px-4 sm:px-6 py-16 sm:py-24 md:py-28"
      >
        <div className="mx-auto max-w-[1200px]">
          <ScrollReveal className="max-w-2xl">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#ff5a00]">
              Channel Discovery
            </span>
            <h2 className="mt-3 text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-zinc-900">
              Discover where your next customers are.
            </h2>
            <p className="mt-4 text-[16px] text-zinc-500">
              Click any channel below to inspect who it works for, startup costs, and step-by-step execution.
            </p>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {CHANNEL_CARDS.map((ch, idx) => (
              <ScrollReveal key={ch.id} delay={Math.min(idx * 0.025, 0.3)}>
                <button
                  type="button"
                  onClick={() => setSelectedChannel(ch)}
                  className="w-full h-full text-left ff-card rounded-2xl p-4 hover:border-zinc-400 hover:-translate-y-0.5 transition-all group cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 border border-zinc-200/70 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                        <PlatformBadgeIcon logoKey={ch.logoKey} className="h-6 w-6" />
                      </div>
                      <span className="font-mono text-[10px] text-zinc-400">{ch.difficulty}</span>
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-zinc-900">{ch.name}</div>
                    <div className="mt-1 text-[11.5px] text-zinc-500 leading-snug">{ch.tagline}</div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-zinc-200/70 flex items-center justify-between text-[11px] font-medium text-[#ff5a00]">
                    <span>{ch.costLevel}</span>
                    <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Channel Breakdown Modal */}
        <AnimatePresence>
          {selectedChannel && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4"
              onClick={() => setSelectedChannel(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border border-zinc-200 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl p-6 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200/70">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100 border border-zinc-200">
                      <PlatformBadgeIcon logoKey={selectedChannel.logoKey} className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-zinc-900">{selectedChannel.name}</h3>
                      <p className="text-xs text-zinc-500">{selectedChannel.tagline}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close modal"
                    onClick={() => setSelectedChannel(null)}
                    className="rounded-full border border-zinc-200 p-2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 space-y-5 text-sm">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <DollarSign className="h-3.5 w-3.5 text-emerald-600" /> Cost Level
                      </div>
                      <div className="mt-1 font-semibold text-zinc-900">{selectedChannel.costLevel}</div>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <Gauge className="h-3.5 w-3.5 text-[#ff5a00]" /> Difficulty
                      </div>
                      <div className="mt-1 font-semibold text-zinc-900">{selectedChannel.difficulty}</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      What the channel is
                    </h4>
                    <p className="mt-1.5 text-zinc-700 leading-relaxed">{selectedChannel.whatItIs}</p>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Who it works for
                    </h4>
                    <p className="mt-1.5 text-zinc-700 leading-relaxed">{selectedChannel.whoItWorksFor}</p>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      How to get started
                    </h4>
                    <p className="mt-1.5 text-zinc-700 leading-relaxed">{selectedChannel.howToStart}</p>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                      Step-by-step execution
                    </h4>
                    <ol className="space-y-2">
                      {selectedChannel.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-zinc-700">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-mono text-[11px] text-white">
                            {i + 1}
                          </span>
                          <span className="text-xs sm:text-sm leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-3 border-t border-zinc-200/70 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {selectedChannel.resources.map((res) => (
                        <a
                          key={res.label}
                          href={res.url}
                          target={res.url.startsWith('http') ? '_blank' : undefined}
                          rel={res.url.startsWith('http') ? 'noreferrer' : undefined}
                          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100"
                        >
                          {res.label}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                    <a
                      href="/signup"
                      className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#ff5a00]" /> Unlock Full Playbook
                    </a>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </>
  );
}
