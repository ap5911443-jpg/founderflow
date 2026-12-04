'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  LayoutDashboard,
  Rocket,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatedCounter, ScrollReveal } from '@/components/motion/MotionPrimitives';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { PLAN_CONFIGS } from '@/lib/entitlements';

const SAMPLE_DEMO_CHART = [
  { month: 'M1', mrr: 420, customers: 14 },
  { month: 'M2', mrr: 980, customers: 31 },
  { month: 'M3', mrr: 1850, customers: 58 },
  { month: 'M4', mrr: 2740, customers: 86 },
  { month: 'M5', mrr: 3890, customers: 118 },
  { month: 'M6', mrr: 5120, customers: 154 },
];

const FAQ_ITEMS = [
  {
    q: 'What is FounderFlow?',
    a: 'FounderFlow is a full-stack SaaS growth command center built for founders after product development finishes. It combines a 14-phase chronological roadmap, launch directory, 17 marketing playbooks, experiment tracker, customer CRM, content calendar, competitor research, and SaaS analytics in one workspace.',
  },
  {
    q: 'Who is it for?',
    a: 'Solo founders, technical makers, indie hackers, and early SaaS teams who have built a working product and need a clear, actionable system to launch, get their first 100-1,000 customers, and scale recurring revenue.',
  },
  {
    q: 'I have already built my SaaS. Can I use it?',
    a: 'Yes — FounderFlow is specifically engineered for the moment after coding wraps up. During onboarding, you select your exact stage so your roadmap starts right where you need momentum.',
  },
  {
    q: 'Is it suitable for first-time founders?',
    a: 'Absolutely. Every roadmap task includes plain-English explanations, why it matters, step-by-step instructions, recommended tools, and completion criteria so you never feel lost.',
  },
  {
    q: 'What does the roadmap contain?',
    a: '14 chronological stages covering Business Foundation, Product Readiness, Branding, Website Infrastructure, Launch Preparation, Private Beta, Public Launch, Organic Marketing, Direct Acquisition, Partnerships, Paid Ads, Conversion & Retention, Analytics, and Scaling Operations.',
  },
  {
    q: 'What is included in Starter?',
    a: 'Starter ($5.99/month or $59.99/year) includes the full 14-phase startup roadmap, core checklists, 15+ launch directory tracker, core marketing playbooks, basic content calendar (up to 15 items), basic customer CRM (up to 25 leads), founder dashboard, and essential resources.',
  },
  {
    q: 'What is included in Pro?',
    a: 'Pro ($14.99/month or $149.99/year) unlocks everything in Starter plus all 17 advanced marketing playbooks, unlimited CRM leads, unlimited marketing experiments, unlimited content calendar, competitor comparison tracker, advanced SaaS analytics, customer retention playbooks, and premium resources.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. You can cancel your subscription directly from the Billing page or Polar Customer Portal in one click with no cancellation fees.',
  },
  {
    q: 'Can I change plans?',
    a: 'Yes, you can upgrade from Starter to Pro or switch between monthly and annual billing cycles anytime inside your Billing settings.',
  },
  {
    q: 'How does billing work?',
    a: 'Subscriptions are billed monthly or annually via Polar Checkout and verified server-side webhooks. Failed payments, pauses, and renewals are handled gracefully through Polar Billing.',
  },
  {
    q: 'Can I track multiple marketing experiments?',
    a: 'Yes. Starter lets you run up to 3 marketing experiments, while Pro gives you unlimited experiments with automatic cost-per-signup and CAC calculations.',
  },
];

export function DashboardPreviewAndPricing() {
  const router = useRouter();
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [lensActive, setLensActive] = useState(false);
  const [ctaSaasName, setCtaSaasName] = useState('');
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  function handleFinalCtaSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = ctaSaasName.trim() ? `?saas=${encodeURIComponent(ctaSaasName.trim())}` : '';
    router.push(`/signup${q}`);
  }

  function handleFooterPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (shouldReduceMotion || !footerRef.current || !wordmarkRef.current) return;
    const footerRect = footerRef.current.getBoundingClientRect();
    const markRect = wordmarkRef.current.getBoundingClientRect();
    const sx = ((e.clientX - footerRect.left) / footerRect.width) * 100;
    const sy = ((e.clientY - footerRect.top) / footerRect.height) * 100;
    const mx = ((e.clientX - markRect.left) / markRect.width) * 100;
    const my = ((e.clientY - markRect.top) / markRect.height) * 100;

    footerRef.current.style.setProperty('--footer-lens-stage-x', `${sx.toFixed(2)}%`);
    footerRef.current.style.setProperty('--footer-lens-stage-y', `${sy.toFixed(2)}%`);
    footerRef.current.style.setProperty('--footer-lens-mark-x', `${mx.toFixed(2)}%`);
    footerRef.current.style.setProperty('--footer-lens-mark-y', `${my.toFixed(2)}%`);
    setLensActive(true);
  }

  return (
    <>
      {/* SECTION I — DASHBOARD PREVIEW (DELIVERED RESULTS) */}
      <section id="product-preview" className="relative mx-auto max-w-[1200px] px-4 sm:px-6 py-16 sm:py-24 md:py-28">
        <ScrollReveal className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-[11px] font-medium text-[#ff5a00]">
            Interactive Workspace · Delivered Results
          </span>
          <h2 className="mt-4 text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-zinc-900">
            Your daily command center for SaaS growth.
          </h2>
          <p className="mt-3 text-[16px] text-zinc-500">
            Inside the authenticated FounderFlow workspace — built to organize launches, track every acquisition experiment, and compound recurring revenue.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.08} className="mt-10">
          <div className="ff-card-elevated rounded-3xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-zinc-200/70">
              <div className="flex flex-wrap items-center gap-3">
                <LayoutDashboard className="h-4 w-4 text-[#ff5a00]" />
                <span className="text-sm font-semibold text-zinc-900">Workspace: MetricPulse AI</span>
                <span className="rounded-full bg-zinc-100 border border-zinc-200 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                  Stage: Phase 8 · Organic Marketing
                </span>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700">
                DELIVERED RESULTS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
              <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4">
                <div className="text-xs text-zinc-500">Tasks Completed</div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-bold text-zinc-900">
                    <AnimatedCounter value={26} />
                  </span>
                  <span className="text-xs text-zinc-500">/ 42 remaining: 16</span>
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4">
                <div className="text-xs text-zinc-500">Launch Progress</div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#ff5a00]">
                    <AnimatedCounter value={62} suffix="%" />
                  </span>
                  <span className="text-xs text-emerald-600 font-medium">9 directories live</span>
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4">
                <div className="text-xs text-zinc-500">Marketing Experiments</div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-bold text-zinc-900">
                    <AnimatedCounter value={7} />
                  </span>
                  <span className="text-xs text-zinc-500">3 active sprints</span>
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4">
                <div className="text-xs text-zinc-500">Customer Leads</div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-bold text-zinc-900">
                    <AnimatedCounter value={48} />
                  </span>
                  <span className="text-xs text-emerald-600 font-medium">12 converted</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 rounded-2xl border border-zinc-200/80 bg-white p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                    <BarChart3 className="h-4 w-4 text-[#ff5a00]" />
                    MRR Growth Trajectory ($)
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">6-month delivered growth</span>
                </div>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={SAMPLE_DEMO_CHART}>
                      <defs>
                        <linearGradient id="demoMrrGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ff5a00" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#ff5a00" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(24,24,27,0.08)" />
                      <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
                      <YAxis stroke="#71717a" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e4e4e7',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#18181b',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="mrr"
                        stroke="#ff5a00"
                        strokeWidth={2.5}
                        fill="url(#demoMrrGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-zinc-900">Delivered Growth Milestones</div>
                {[
                  { icon: Rocket, title: 'Product Hunt Launch', sub: '148 visitors · 29 signups', color: 'text-[#ff5a00]' },
                  { icon: FlaskConical, title: 'Cold Email Sequence #2', sub: '18% reply · 5 demos booked', color: 'text-zinc-900' },
                  { icon: Users, title: 'First 100 Paying Users', sub: 'Milestone unlocked', color: 'text-emerald-600' },
                  { icon: CheckCircle2, title: 'SEO Comparison Pages', sub: '3 bottom-funnel guides live', color: 'text-zinc-700' },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div key={m.title} className="flex items-start gap-3 rounded-xl border border-zinc-200/70 bg-white p-3">
                      <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${m.color}`} />
                      <div>
                        <div className="text-xs font-semibold text-zinc-900">{m.title}</div>
                        <div className="text-[11px] text-zinc-500">{m.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION J — PRICING */}
      <section id="pricing" className="relative border-y border-zinc-200/70 bg-zinc-50/50 px-4 sm:px-6 py-16 sm:py-24 md:py-28">
        <div className="mx-auto max-w-[1000px]">
          <ScrollReveal className="text-center max-w-2xl mx-auto">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#ff5a00]">
              Simple Founder Pricing
            </span>
            <h2 className="mt-3 text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-zinc-900">
              Transparent plans built to pay for themselves with your first user.
            </h2>

            <div className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  !annual ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  annual ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Annual
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-700">
                  Save ~17%
                </span>
              </button>
            </div>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* STARTER */}
            <ScrollReveal>
              <div className="ff-card rounded-3xl p-7 sm:p-8 h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-zinc-900">STARTER</h3>
                    <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] text-zinc-600">
                      First-time founders
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-500">{PLAN_CONFIGS.starter.tagline}</p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tracking-tight text-zinc-900">
                      ${annual ? PLAN_CONFIGS.starter.annualPrice : PLAN_CONFIGS.starter.monthlyPrice}
                    </span>
                    <span className="text-sm text-zinc-500">/{annual ? 'year' : 'month'}</span>
                  </div>

                  <ul className="mt-7 space-y-3">
                    {PLAN_CONFIGS.starter.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-700">
                        <Check className="h-4 w-4 text-zinc-900 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/signup?plan=starter"
                  className="mt-8 block w-full rounded-full border border-zinc-300 bg-white py-3 text-center text-sm font-semibold text-zinc-900 hover:bg-zinc-100 transition-colors"
                >
                  Start with Starter
                </Link>
              </div>
            </ScrollReveal>

            {/* PRO (High-Contrast Dark Card) */}
            <ScrollReveal delay={0.08}>
              <div className="ff-dark-panel rounded-3xl p-7 sm:p-8 h-full flex flex-col justify-between text-white">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-white">PRO</h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ff5a00] px-3 py-1 text-[11px] font-semibold text-white">
                      <Sparkles className="h-3 w-3" /> Recommended
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-300">{PLAN_CONFIGS.pro.tagline}</p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tracking-tight text-white">
                      ${annual ? PLAN_CONFIGS.pro.annualPrice : PLAN_CONFIGS.pro.monthlyPrice}
                    </span>
                    <span className="text-sm text-zinc-400">/{annual ? 'year' : 'month'}</span>
                  </div>

                  <ul className="mt-7 space-y-3">
                    {PLAN_CONFIGS.pro.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-200">
                        <Check className="h-4 w-4 text-[#ff5a00] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/signup?plan=pro"
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
                >
                  Choose Pro
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SECTION K — FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
        <ScrollReveal className="text-center mb-12">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#ff5a00]">FAQ</span>
          <h2 className="mt-3 text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] text-zinc-900">
            Frequently asked questions
          </h2>
        </ScrollReveal>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-zinc-200/80 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#ff5a00]' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 text-sm text-zinc-600 leading-relaxed border-t border-zinc-200/70 pt-3">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION L — FINAL CTA */}
      <section className="px-6 py-24 md:py-32 border-t border-zinc-200/70 bg-white">
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff5a00]">
            <span className="h-1 w-1 rounded-full bg-[#ff5a00]" />
            Start Growing
          </div>

          <h2 className="mt-4 text-[34px] sm:text-[48px] font-semibold tracking-[-0.035em] leading-[1.05]">
            <span className="block text-zinc-900">Your product is built.</span>
            <span className="block text-zinc-400">Start growing.</span>
          </h2>

          <p className="mt-4 text-xs sm:text-[13.5px] text-zinc-400 max-w-md mx-auto leading-relaxed">
            Post-launch growth that takes a minute to set up. Phase 1 free. No credit card.
          </p>

          <form
            onSubmit={handleFinalCtaSubmit}
            className="mt-7 mx-auto flex max-w-[440px] flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5"
          >
            <div className="flex h-11 flex-1 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 shadow-[0_6px_22px_rgba(24,24,27,0.06)] focus-within:border-zinc-900 transition-colors">
              <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <input
                type="text"
                value={ctaSaasName}
                onChange={(e) => setCtaSaasName(e.target.value)}
                placeholder="SaaS name, URL, or niche..."
                aria-label="SaaS name, URL, or niche"
                className="h-full w-full min-w-0 bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400"
              />
            </div>

            <button
              type="submit"
              className="group inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Start growing
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>
        </ScrollReveal>
      </section>

      {/* SECTION M — SIGNATURE EDITORIAL FOOTER WITH INTERACTIVE LENS REVEAL */}
      <footer
        ref={footerRef}
        data-lens-active={lensActive}
        onPointerMove={handleFooterPointerMove}
        onPointerLeave={() => setLensActive(false)}
        className="ff-footer relative isolate overflow-hidden border-t border-zinc-200/70 text-zinc-950"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 ff-footer-grid opacity-80" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 ff-footer-static opacity-65" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 ff-footer-lens-glow" />
        <div aria-hidden="true" className="pointer-events-none absolute ff-footer-lens-fill" />

        <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 pt-14 sm:pt-16 pb-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2 md:col-span-2 space-y-3">
              <FounderFlowLogo size="md" tone="light" />
              <p className="text-xs sm:text-sm text-zinc-500 max-w-xs leading-relaxed">
                The SaaS founder growth command center: chronological roadmap, launch directory, marketing playbooks, CRM, and analytics.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href="https://x.com/Aditya_pate_l"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 transition-colors"
                >
                  <PlatformBadgeIcon logoKey="x" className="h-3.5 w-3.5" />
                  X
                </a>
                <a
                  href="https://www.linkedin.com/in/aditya-patel-652b832a9/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 transition-colors"
                >
                  <PlatformBadgeIcon logoKey="linkedin" className="h-3.5 w-3.5" />
                  LinkedIn
                </a>
                <a
                  href="https://github.com/ap5911443-jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 transition-colors"
                >
                  <PlatformBadgeIcon logoKey="github" className="h-3.5 w-3.5" />
                  GitHub
                </a>
                <a
                  href="https://www.instagram.com/theaditya.patel?bqrl=MTg4czVzbHh5MDVkdA%3D%3D&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 transition-colors"
                >
                  <PlatformBadgeIcon logoKey="instagram" className="h-3.5 w-3.5" />
                  Instagram
                </a>
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="font-semibold text-zinc-900">Platform</div>
              <ul className="space-y-2 text-zinc-500">
                <li><a href="#product-preview" className="hover:text-zinc-900">Product</a></li>
                <li><a href="#features" className="hover:text-zinc-900">Features</a></li>
                <li><a href="#pricing" className="hover:text-zinc-900">Pricing</a></li>
                <li><a href="#channels" className="hover:text-zinc-900">Resources</a></li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="font-semibold text-zinc-900">Company</div>
              <ul className="space-y-2 text-zinc-500">
                <li><Link href="/blog" className="hover:text-zinc-900">Blog</Link></li>
                <li><Link href="/changelog" className="hover:text-zinc-900">Changelog</Link></li>
                <li><Link href="/help" className="hover:text-zinc-900">Help Center</Link></li>
                <li><Link href="/status" className="hover:text-zinc-900">Status</Link></li>
                <li><Link href="/contact" className="hover:text-zinc-900">Contact</Link></li>
                <li><Link href="/login" className="hover:text-zinc-900">Log in</Link></li>
                <li><Link href="/signup" className="hover:text-zinc-900">Get started</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="font-semibold text-zinc-900">Legal</div>
              <ul className="space-y-2 text-zinc-500">
                <li><Link href="/privacy" className="hover:text-zinc-900">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-zinc-900">Terms of Service</Link></li>
                <li><Link href="/refund-policy" className="hover:text-zinc-900">Refund Policy</Link></li>
                <li><Link href="/dpa" className="hover:text-zinc-900">DPA</Link></li>
                <li><Link href="/acceptable-use" className="hover:text-zinc-900">Acceptable Use</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-5 border-t border-zinc-200/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
            <span>© {new Date().getFullYear()} FounderFlow. All rights reserved.</span>
            <span>Hover below to reveal · Built for SaaS founders</span>
          </div>
        </div>

        {/* Oversized Ghost Wordmark with Cursor-Tracked Lens Reveal */}
        <div className="relative z-10 overflow-hidden pt-6 pb-2 select-none">
          <div ref={wordmarkRef} className="ff-footer-wordmark mx-auto w-fit">
            <span className="ff-footer-wordmark-ghost" aria-hidden="true">
              FounderFlow
            </span>
            <span className="ff-footer-wordmark-reveal" aria-hidden="true">
              FounderFlow
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
