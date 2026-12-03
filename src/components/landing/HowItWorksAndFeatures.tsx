'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Compass,
  FlaskConical,
  Globe,
  Megaphone,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { ScrollReveal } from '@/components/motion/MotionPrimitives';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { LAUNCH_PLATFORMS, ROADMAP_PHASES } from '@/lib/seed-data';

const STEPS = [
  {
    num: 'STEP 01',
    title: 'Set up your startup',
    description: 'Tell us about your SaaS, audience, industry and business stage.',
    icon: Sparkles,
  },
  {
    num: 'STEP 02',
    title: 'Follow your roadmap',
    description: 'Get a chronological action plan with tasks, instructions and milestones.',
    icon: Compass,
  },
  {
    num: 'STEP 03',
    title: 'Execute your marketing',
    description: 'Discover launch platforms, communities, marketing strategies and customer acquisition opportunities.',
    icon: Megaphone,
  },
  {
    num: 'STEP 04',
    title: 'Track your growth',
    description: 'Monitor experiments, customers, conversion, revenue and progress.',
    icon: Activity,
  },
];

export function HowItWorksAndFeatures() {
  const [dirSearch, setDirSearch] = useState('');
  const filteredDir = LAUNCH_PLATFORMS.filter(
    (lp) =>
      lp.name.toLowerCase().includes(dirSearch.toLowerCase()) ||
      lp.category.toLowerCase().includes(dirSearch.toLowerCase())
  ).slice(0, 5);

  return (
    <>
      {/* SECTION E — HOW FOUNDERFLOW WORKS (STALKR LIGHT EDITORIAL BAND) */}
      <section
        id="how-it-works"
        className="relative overflow-hidden border-t border-zinc-200/70 bg-[#fbfbfa] px-4 sm:px-6 py-16 sm:py-24 text-zinc-900 md:py-32"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 ff-grain opacity-65" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[380px] w-[760px] rounded-full bg-[#ff5a00]/8 blur-[120px]"
        />
        <div className="relative mx-auto max-w-[1200px]">
          <ScrollReveal className="max-w-2xl">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#ff5a00]">
              How FounderFlow Works
            </span>
            <h2 className="mt-3 text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-zinc-900">
              From finished code to repeatable revenue.
            </h2>
            <p className="mt-4 text-[16px] text-zinc-500 leading-relaxed">
              Four structured stages turn overwhelming post-launch ambiguity into daily execution.
            </p>
          </ScrollReveal>

          <div className="relative mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-px bg-gradient-to-r from-zinc-200 via-[#ff5a00]/55 to-zinc-200"
            />
            {STEPS.map((st, i) => {
              const Icon = st.icon;
              return (
                <ScrollReveal key={st.num} delay={i * 0.08} className="relative z-10">
                  <div className="ff-card rounded-2xl p-6 h-full hover:border-zinc-300 hover:-translate-y-0.5 transition-all group">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white mb-5 group-hover:bg-[#ff5a00] transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="font-mono text-[11px] font-semibold text-[#ff5a00]">{st.num}</div>
                    <h3 className="mt-1.5 text-[18px] font-semibold text-zinc-900 tracking-[-0.015em]">
                      {st.title}
                    </h3>
                    <p className="mt-2 text-[14px] text-zinc-500 leading-relaxed">{st.description}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION F — FEATURE SHOWCASE (6 DISTINCT EDITORIAL COMPOSITIONS) */}
      <section id="features" className="relative z-10 border-b border-zinc-200/70 bg-zinc-50/70 px-4 sm:px-6 py-16 sm:py-24 md:py-32">
        <div className="mx-auto max-w-[1200px] space-y-16 sm:space-y-24">
          <ScrollReveal className="max-w-2xl">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#ff5a00]">
              Inside The Platform
            </span>
            <h2 className="mt-3 text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-zinc-900">
              Six purpose-built growth engines.
            </h2>
          </ScrollReveal>

          {/* FEATURE 01 — SaaS Launch Roadmap */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  FEATURE 01
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  SaaS launch roadmap
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  All 14 chronological startup phases organized in exact sequence — from Business Foundation and Product Readiness through Private Beta, Public Launch, and Scaling Operations.
                </p>
                <ul className="space-y-2 text-sm text-zinc-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#ff5a00]" /> Step-by-step instructions &amp; completion criteria
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#ff5a00]" /> Timeline + Kanban execution views
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-7 ff-card-elevated rounded-3xl p-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ROADMAP_PHASES.map((phase) => (
                    <div
                      key={phase.phaseNumber}
                      className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 hover:border-zinc-400 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: phase.accentColor }}
                        />
                        <span className="font-mono text-[10px] text-zinc-400">
                          P{String(phase.phaseNumber).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-zinc-900 line-clamp-1">{phase.title}</div>
                      <div className="text-[10.5px] text-zinc-500 line-clamp-1 mt-0.5">{phase.subtitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 02 — Launch Directory */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1 ff-card-elevated rounded-3xl p-5">
                <div className="relative mb-4">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={dirSearch}
                    onChange={(e) => setDirSearch(e.target.value)}
                    placeholder="Try searching: Product Hunt, AI Directory, BetaList..."
                    className="w-full rounded-full border border-zinc-200 bg-zinc-50 pl-10 pr-4 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  {filteredDir.map((lp) => (
                    <div
                      key={lp.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/70 bg-white px-3 sm:px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <PlatformBadgeIcon logoKey={lp.logoKey} className="h-5 w-5 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 truncate">{lp.name}</div>
                          <div className="text-[11px] text-zinc-500 truncate">{lp.category}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[10px] capitalize text-zinc-700">
                          {lp.pricingType}
                        </span>
                        <Globe className="h-3.5 w-3.5 text-zinc-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  FEATURE 02
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  Launch directory
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  A searchable database of 15+ SaaS launch platforms — Product Hunt, Uneed, Peerlist, DevHunt, BetaList, G2, and AI directories — with personal submission tracking and notes.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 03 — Marketing Playbook */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  FEATURE 03
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  Marketing playbook
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  17 in-depth execution guides covering Cold Email, Reddit, SEO, LinkedIn, X, YouTube, Affiliates, and Paid Ads — complete with swipe templates, mistakes to avoid, and target KPIs.
                </p>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { title: 'Cold Email Playbook', tag: 'Outbound', cost: '$30-$150/mo', metric: 'Reply rate & Demos' },
                  { title: 'Reddit Organic Loop', tag: 'Community', cost: '$0 Organic', metric: 'UTM Signups' },
                  { title: 'Bottom-Funnel SEO', tag: 'Inbound', cost: '$0-$150/mo', metric: 'Search Trials' },
                  { title: 'Product Hunt Launch', tag: 'Launch', cost: '$0 Organic', metric: 'Day-1 Activation' },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="ff-card rounded-2xl p-4 hover:border-zinc-300 transition-colors"
                  >
                    <span className="font-mono text-[10px] font-semibold uppercase text-[#ff5a00]">{card.tag}</span>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{card.title}</div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500 border-t border-zinc-200/70 pt-2.5">
                      <span>Est: {card.cost}</span>
                      <span className="font-medium text-zinc-800">{card.metric}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 04 — Customer Acquisition CRM */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1 ff-card-elevated rounded-3xl p-4 sm:p-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { col: 'Contacted', badge: 'text-zinc-700', items: ['Acme Cloud', 'DevPulse'] },
                    { col: 'Demo Booked', badge: 'text-[#ff5a00]', items: ['ScaleStack', 'FlowDesk'] },
                    { col: 'Converted', badge: 'text-emerald-700', items: ['MetricFlow ($299)', 'RelayAI ($149)'] },
                  ].map((lane) => (
                    <div key={lane.col} className="rounded-2xl bg-zinc-50 border border-zinc-200/70 p-3">
                      <div className={`text-[11px] font-semibold mb-2.5 ${lane.badge}`}>{lane.col}</div>
                      <div className="space-y-2">
                        {lane.items.map((item) => (
                          <div
                            key={item}
                            className="rounded-xl border border-zinc-200 bg-white p-2.5 text-[11px] text-zinc-800 flex items-center gap-2 shadow-2xs"
                          >
                            <UserCheck className="h-3.5 w-3.5 text-[#ff5a00] shrink-0" />
                            <span className="truncate font-medium">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  FEATURE 04
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  Customer acquisition
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  Track every prospect from first touch to closed revenue in a Kanban pipeline and table view — with follow-up reminders, demo tracking, and source attribution.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 05 — Marketing Experiments */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  FEATURE 05
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  Marketing experiments
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  Run disciplined growth sprints with clear hypotheses, budgets, visitor-to-paying-customer funnels, automatic CAC calculations, and documented lessons learned.
                </p>
              </div>
              <div className="lg:col-span-7 ff-card-elevated rounded-3xl p-5 space-y-3">
                {[
                  { name: 'Cold Email — DevTools CTOs', budget: '$80', signups: 34, customers: 6, cac: '$13.33' },
                  { name: 'Indie Newsletter Sponsorship', budget: '$250', signups: 68, customers: 9, cac: '$27.78' },
                  { name: 'Comparison SEO Pages', budget: '$0', signups: 52, customers: 11, cac: '$0.00' },
                ].map((exp) => (
                  <div
                    key={exp.name}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <FlaskConical className="h-4 w-4 text-[#ff5a00]" />
                      <span className="text-xs font-semibold text-zinc-900">{exp.name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] font-mono">
                      <span className="text-zinc-500">Spend: {exp.budget}</span>
                      <span className="text-zinc-700">{exp.signups} signups</span>
                      <span className="text-emerald-700 font-semibold">{exp.customers} paid</span>
                      <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-white">CAC {exp.cac}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 06 — Growth Analytics */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1 ff-card-elevated rounded-3xl p-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {[
                    { k: 'MRR', v: '$4,280', c: 'text-zinc-900' },
                    { k: 'ARR', v: '$51.3k', c: 'text-zinc-900' },
                    { k: 'LTV : CAC', v: '5.4x', c: 'text-[#ff5a00]' },
                    { k: 'Retention', v: '94.2%', c: 'text-emerald-600' },
                  ].map((m) => (
                    <div key={m.k} className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3">
                      <div className="text-[10px] font-mono text-zinc-500">{m.k}</div>
                      <div className={`mt-1 text-base font-bold ${m.c}`}>{m.v}</div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-zinc-500 mb-2">
                  <BarChart3 className="h-3.5 w-3.5 text-[#ff5a00]" />
                  <span>Sample revenue &amp; retention progression</span>
                </div>
                <div className="grid grid-cols-8 gap-2 h-24 items-end">
                  {[20, 32, 41, 52, 60, 74, 85, 96].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      whileInView={{ height: `${h}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                      className={`rounded-t-lg ${i >= 6 ? 'bg-[#ff5a00]' : 'bg-zinc-900'}`}
                    />
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  FEATURE 06
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  Growth analytics
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  Log and visualize your MRR, ARR, churn, CAC, LTV, conversion rate, and retention trends with complete source transparency and retention workflows.
                </p>
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Users className="h-4 w-4 text-[#ff5a00]" />
                  <span>Built-in customer retention playbooks included in Pro</span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
