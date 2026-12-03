'use client';

import React from 'react';
import { Compass, Layers, Target, Users } from 'lucide-react';
import { ScrollReveal, SpotlightCard } from '@/components/motion/MotionPrimitives';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';

const PLATFORM_STRIP = [
  { name: 'Product Hunt', key: 'product-hunt' },
  { name: 'Reddit', key: 'reddit' },
  { name: 'X', key: 'x' },
  { name: 'LinkedIn', key: 'linkedin' },
  { name: 'Google', key: 'google' },
  { name: 'YouTube', key: 'youtube' },
  { name: 'GitHub', key: 'github' },
  { name: 'Discord', key: 'discord' },
  { name: 'Polar', key: 'polar' },
  { name: 'Analytics', key: 'analytics' },
  { name: 'Hacker News', key: 'hacker-news' },
  { name: 'Indie Hackers', key: 'indie-hackers' },
];

const PROBLEMS = [
  {
    number: '01',
    title: "You don't know where to launch.",
    description:
      'Dozens of directories exist, each with different formats, timings, and rules. Launching blindly wastes weeks of momentum.',
    icon: Compass,
    illustration: (
      <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
        <circle cx="38" cy="42" r="21" fill="#fafafa" stroke="#d4d4d8" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M38 26 L43 42 L38 58 L33 42 Z" fill="#ff5a00" />
        <rect x="76" y="18" width="88" height="12" rx="4" fill="#f4f4f5" stroke="#e4e4e7" />
        <rect x="76" y="36" width="68" height="12" rx="4" fill="#fff7ed" stroke="#fed7aa" />
        <rect x="76" y="54" width="76" height="12" rx="4" fill="#f4f4f5" stroke="#e4e4e7" />
      </svg>
    ),
  },
  {
    number: '02',
    title: "You don't know how to get customers.",
    description:
      'Friends and social likes feel nice, but turning strangers into paying SaaS subscribers requires a structured acquisition loop.',
    icon: Users,
    illustration: (
      <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
        <path d="M26 20 L154 20 L112 50 L112 72 L68 72 L68 50 Z" fill="#fafafa" stroke="#d4d4d8" strokeWidth="1.5" />
        <circle cx="54" cy="12" r="4.5" fill="#18181b" />
        <circle cx="90" cy="12" r="4.5" fill="#ff5a00" />
        <circle cx="126" cy="12" r="4.5" fill="#71717a" />
        <circle cx="90" cy="61" r="5" fill="#10b981" />
      </svg>
    ),
  },
  {
    number: '03',
    title: "You don't know which marketing channel to try.",
    description:
      'SEO, Product Hunt, Reddit, Cold Email, Paid Ads — trying everything at once burns runway before anything gains traction.',
    icon: Layers,
    illustration: (
      <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
        <rect x="20" y="18" width="42" height="50" rx="7" fill="#fafafa" stroke="#e4e4e7" />
        <rect x="69" y="12" width="42" height="62" rx="7" fill="#18181b" />
        <rect x="118" y="22" width="42" height="44" rx="7" fill="#fafafa" stroke="#e4e4e7" />
        <circle cx="90" cy="42" r="7" fill="#ff5a00" />
      </svg>
    ),
  },
  {
    number: '04',
    title: "You don't know what to focus on next.",
    description:
      'Without a chronological order of operations, founders jump to paid ads before fixing onboarding or positioning.',
    icon: Target,
    illustration: (
      <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
        <path d="M24 64 C58 64 58 24 92 24 C126 24 126 48 156 20" fill="none" stroke="#18181b" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="64" r="4.5" fill="#71717a" />
        <circle cx="92" cy="24" r="4.5" fill="#ff5a00" />
        <circle cx="156" cy="20" r="5.5" fill="#10b981" />
      </svg>
    ),
  },
];

export function TrustAndProblemSection() {
  return (
    <>
      {/* SECTION C — TRUST / PLATFORM STRIP */}
      <section className="relative z-10 -mb-px border-y border-zinc-200/70 bg-zinc-50/70 py-10 sm:py-12 overflow-hidden">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 text-center mb-6 sm:mb-7">
          <p className="font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-zinc-600">
            Everything after product development
          </p>
        </div>

        <div className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="animate-marquee flex items-center gap-4 sm:gap-5 pr-4 sm:pr-5">
            {[...PLATFORM_STRIP, ...PLATFORM_STRIP].map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="inline-flex items-center gap-3 sm:gap-3.5 rounded-full border border-zinc-200/90 bg-white px-4 py-2.5 sm:px-5 sm:py-3 shadow-xs shrink-0"
              >
                <PlatformBadgeIcon logoKey={item.key} className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
                <span className="text-sm sm:text-base font-semibold tracking-tight text-zinc-800">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-5 px-4 text-center text-xs text-zinc-500">
          Supported launch destinations, growth channels &amp; workflow tools — FounderFlow is an independent platform.
        </p>
      </section>

      {/* SECTION D — THE PROBLEM */}
      <section className="relative mx-auto max-w-[1200px] px-4 sm:px-6 py-16 sm:py-24 md:py-32">
        <ScrollReveal className="max-w-2xl">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#ff5a00]">
            The Post-Build Gap
          </span>
          <h2 className="mt-3 text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-zinc-900">
            Building your product was only step one.
          </h2>
          <p className="mt-4 text-[16px] leading-[1.6] text-zinc-500">
            Shipping code feels clear. Knowing what to execute on Day 1 after launch is where most SaaS products stall.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROBLEMS.map((p, idx) => {
            const Icon = p.icon;
            return (
              <ScrollReveal key={p.number} delay={idx * 0.06}>
                <SpotlightCard className="p-6 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-xs text-zinc-400">{p.number}</span>
                    </div>

                    <div className="mb-4 rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-2">
                      {p.illustration}
                    </div>

                    <h3 className="text-[17px] font-semibold text-zinc-900 leading-snug tracking-[-0.015em]">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] text-zinc-500 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
