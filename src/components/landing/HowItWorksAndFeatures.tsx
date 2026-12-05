'use client';

import React from 'react';
import {
  CheckCircle2,
  Users,
} from 'lucide-react';
import { ScrollReveal } from '@/components/motion/MotionPrimitives';
import {
  AnalyticsDemoReel,
  CrmDemoReel,
  DirectoryDemoReel,
  ExperimentsDemoReel,
  PlaybookDemoReel,
  RoadmapDemoReel,
} from '@/components/landing/FeatureDemoReels';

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

          {/* FEATURE 02 — 1-Click Launch Directory */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <DirectoryDemoReel />
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-[11px] font-semibold text-[#c2410c]">
                  FEATURE 02 · NEW 1-CLICK BLAST
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  1-Click Multi-Directory Launch
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  Enter your SaaS name, tagline, features, gallery screenshots, and demo video once — then launch across all 15+ directories (Product Hunt, Uneed, Peerlist, DevHunt, BetaList, G2, and AI directories) in one click.
                </p>
                <ul className="space-y-2 text-sm text-zinc-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#ff5a00]" /> Reusable Launch Kit: product, tagline, features, images &amp; video
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#ff5a00]" /> Tailored per-platform packets, UTM links &amp; optional webhook dispatch
                  </li>
                </ul>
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
              <div className="lg:col-span-7">
                <PlaybookDemoReel />
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 04 — Customer Acquisition CRM */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <CrmDemoReel />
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
              <div className="lg:col-span-7">
                <ExperimentsDemoReel />
              </div>
            </div>
          </ScrollReveal>

          {/* FEATURE 06 — Growth Analytics */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <AnalyticsDemoReel />
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  FEATURE 06
                </span>
                <h3 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-zinc-900">
                  Growth &amp; PostHog analytics
                </h3>
                <p className="text-[15.5px] text-zinc-500 leading-relaxed">
                  Combine live PostHog Product Analytics Overview (active users, sessions, duration, top pages &amp; events) with Stripe/Polar MRR, ARR, churn, CAC, LTV, and retention tracking.
                </p>
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Users className="h-4 w-4 text-[#ff5a00]" />
                  <span>Live PostHog queries &amp; customer retention playbooks included in Pro</span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
