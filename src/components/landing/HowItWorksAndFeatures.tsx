'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  CheckCircle2,
  FlaskConical,
  UserCheck,
  Users,
} from 'lucide-react';
import { ScrollReveal } from '@/components/motion/MotionPrimitives';
import { DirectoryDemoReel, RoadmapDemoReel } from '@/components/landing/FeatureDemoReels';

export function HowItWorksAndFeatures() {
  return (
    <>
      {/* SECTION F — FEATURE SHOWCASE (6 DISTINCT EDITORIAL COMPOSITIONS) */}
      <section id="features" className="relative z-10 border-y border-zinc-200/70 bg-zinc-50/70 px-4 sm:px-6 py-16 sm:py-24 md:py-32">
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
              <div className="lg:col-span-7">
                <RoadmapDemoReel />
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 02 — Launch Directory */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <DirectoryDemoReel />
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
                  <span>Delivered revenue &amp; retention progression</span>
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
