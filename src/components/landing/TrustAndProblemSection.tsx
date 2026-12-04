'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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

function LaunchCompassAnimation() {
  const reduced = useReducedMotion();
  const [activeBar, setActiveBar] = useState(1);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setActiveBar((prev) => (prev + 1) % 3);
    }, 1250);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const bars = [
    { y: 18, width: 88, labelWidth: 46 },
    { y: 36, width: 68, labelWidth: 38 },
    { y: 54, width: 76, labelWidth: 42 },
  ];

  return (
    <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
      {/* Rotating dashed compass dial */}
      <motion.circle
        cx="38"
        cy="42"
        r="21"
        fill="#fafafa"
        stroke="#d4d4d8"
        strokeWidth="1.5"
        strokeDasharray="3 3"
        style={{ transformOrigin: '38px 42px' }}
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      />
      <circle cx="38" cy="42" r="2.5" fill="#18181b" />

      {/* Sweeping compass needle */}
      <motion.g
        style={{ transformOrigin: '38px 42px' }}
        animate={
          reduced
            ? undefined
            : { rotate: [-35, 32, 85, -18, 60, -35] }
        }
        transition={{ duration: 3.75, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M38 26 L43 42 L38 58 L33 42 Z" fill="#ff5a00" />
        <path d="M38 42 L43 42 L38 58 L33 42 Z" fill="#18181b" opacity="0.22" />
      </motion.g>

      {/* Scanning directory rows */}
      {bars.map((bar, idx) => {
        const isActive = activeBar === idx;
        return (
          <g key={bar.y}>
            <motion.rect
              x="76"
              y={bar.y}
              width={bar.width}
              height="12"
              rx="4"
              animate={{
                fill: isActive ? '#fff7ed' : '#f4f4f5',
                stroke: isActive ? '#fb923c' : '#e4e4e7',
              }}
              transition={{ duration: 0.28 }}
            />
            <motion.rect
              x="82"
              y={bar.y + 4.5}
              width={bar.labelWidth}
              height="3"
              rx="1.5"
              animate={{
                fill: isActive ? '#ff5a00' : '#d4d4d8',
              }}
              transition={{ duration: 0.28 }}
            />
            {isActive && !reduced && (
              <motion.circle
                cx={76 + bar.width - 7}
                cy={bar.y + 6}
                r="2.2"
                fill="#ff5a00"
                initial={{ scale: 0.6, opacity: 0.4 }}
                animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.1, repeat: Infinity }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function AcquisitionFunnelAnimation() {
  const reduced = useReducedMotion();

  const incomingDots = [
    { startX: 54, color: '#18181b', delay: 0 },
    { startX: 90, color: '#ff5a00', delay: 0.85 },
    { startX: 126, color: '#71717a', delay: 1.7 },
  ];

  return (
    <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
      {/* Funnel body */}
      <path
        d="M26 20 L154 20 L112 50 L112 72 L68 72 L68 50 Z"
        fill="#fafafa"
        stroke="#d4d4d8"
        strokeWidth="1.5"
      />
      <line x1="68" y1="50" x2="112" y2="50" stroke="#e4e4e7" strokeWidth="1" strokeDasharray="3 2" />

      {reduced ? (
        <>
          <circle cx="54" cy="12" r="4.5" fill="#18181b" />
          <circle cx="90" cy="12" r="4.5" fill="#ff5a00" />
          <circle cx="126" cy="12" r="4.5" fill="#71717a" />
          <circle cx="90" cy="61" r="5" fill="#10b981" />
        </>
      ) : (
        <>
          {/* Incoming leads falling into the funnel */}
          {incomingDots.map((dot, idx) => (
            <motion.circle
              key={idx}
              r="4.2"
              fill={dot.color}
              initial={{ cx: dot.startX, cy: 10, opacity: 0, scale: 0.7 }}
              animate={{
                cx: [dot.startX, (dot.startX + 90) / 2, 90, 90],
                cy: [9, 26, 44, 48],
                opacity: [0, 1, 1, 0],
                scale: [0.75, 1, 0.85, 0.5],
              }}
              transition={{
                duration: 2.55,
                delay: dot.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Converting green customer pulse inside & out of the funnel neck */}
          <motion.circle
            cx="90"
            cy="61"
            r="6"
            fill="none"
            stroke="#10b981"
            strokeWidth="1.5"
            animate={{ r: [4.5, 11], opacity: [0.7, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
          />
          <motion.circle
            cx="90"
            r="4.8"
            fill="#10b981"
            animate={{
              cy: [55, 61, 71, 55],
              scale: [0.8, 1.12, 0.85, 0.8],
              opacity: [0.65, 1, 0.25, 0.65],
            }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}
    </svg>
  );
}

function ChannelSwitcherAnimation() {
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(1);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 3);
    }, 1300);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const slots = [
    { x: 20, label: 'SEO' },
    { x: 69, label: 'PH' },
    { x: 118, label: 'ADS' },
  ];

  return (
    <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
      {slots.map((slot, idx) => {
        const isActive = activeIndex === idx;
        return (
          <g key={slot.label}>
            <motion.rect
              x={slot.x}
              width="42"
              rx="7"
              animate={{
                y: isActive ? 11 : 20,
                height: isActive ? 62 : 46,
                fill: isActive ? '#18181b' : '#fafafa',
                stroke: isActive ? '#18181b' : '#e4e4e7',
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            />
            {isActive && !reduced && (
              <motion.circle
                cx={slot.x + 21}
                cy="42"
                r="7"
                fill="none"
                stroke="#ff5a00"
                strokeWidth="1.5"
                animate={{ r: [7, 13], opacity: [0.7, 0] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <motion.circle
              cx={slot.x + 21}
              cy="42"
              animate={{
                r: isActive ? 6.5 : 3.5,
                fill: isActive ? '#ff5a00' : '#d4d4d8',
              }}
              transition={{ type: 'spring', stiffness: 340, damping: 22 }}
            />
          </g>
        );
      })}
    </svg>
  );
}

function FocusPathAnimation() {
  const reduced = useReducedMotion();
  const pathD = 'M24 64 C58 64 58 24 92 24 C126 24 126 48 156 20';

  return (
    <svg viewBox="0 0 180 84" className="w-full h-20" aria-hidden="true">
      {/* Subtle dashed guide track */}
      <path
        d={pathD}
        fill="none"
        stroke="#e4e4e7"
        strokeWidth="2"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />

      {/* Animated progress stroke */}
      <motion.path
        d={pathD}
        fill="none"
        stroke="#18181b"
        strokeWidth="2.2"
        strokeLinecap="round"
        initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
        animate={reduced ? { pathLength: 1 } : { pathLength: [0, 1, 1] }}
        transition={
          reduced
            ? undefined
            : { duration: 3.4, times: [0, 0.78, 1], repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Milestone 1 */}
      <circle cx="24" cy="64" r="4.5" fill="#71717a" />

      {/* Milestone 2 pulse + dot */}
      {!reduced && (
        <motion.circle
          cx="92"
          cy="24"
          r="5"
          fill="none"
          stroke="#ff5a00"
          strokeWidth="1.5"
          animate={{ r: [4.5, 10], opacity: [0, 0.85, 0] }}
          transition={{ duration: 3.4, times: [0.3, 0.45, 0.68], repeat: Infinity }}
        />
      )}
      <circle cx="92" cy="24" r="4.5" fill="#ff5a00" />

      {/* Milestone 3 pulse + dot */}
      {!reduced && (
        <motion.circle
          cx="156"
          cy="20"
          r="5.5"
          fill="none"
          stroke="#10b981"
          strokeWidth="1.5"
          animate={{ r: [5.5, 12], opacity: [0, 0.9, 0] }}
          transition={{ duration: 3.4, times: [0.68, 0.82, 0.98], repeat: Infinity }}
        />
      )}
      <circle cx="156" cy="20" r="5.5" fill="#10b981" />

      {/* Traveling momentum spark along the exact curve */}
      {!reduced && (
        <circle r="3.4" fill="#ff5a00" stroke="#ffffff" strokeWidth="1.2">
          <animateMotion
            dur="3.4s"
            repeatCount="indefinite"
            keyPoints="0;1;1"
            keyTimes="0;0.78;1"
            calcMode="linear"
            path={pathD}
          />
        </circle>
      )}
    </svg>
  );
}

const PROBLEMS = [
  {
    number: '01',
    title: "You don't know where to launch.",
    description:
      'Dozens of directories exist, each with different formats, timings, and rules. Launching blindly wastes weeks of momentum.',
    icon: Compass,
    illustration: <LaunchCompassAnimation />,
  },
  {
    number: '02',
    title: "You don't know how to get customers.",
    description:
      'Friends and social likes feel nice, but turning strangers into paying SaaS subscribers requires a structured acquisition loop.',
    icon: Users,
    illustration: <AcquisitionFunnelAnimation />,
  },
  {
    number: '03',
    title: "You don't know which marketing channel to try.",
    description:
      'SEO, Product Hunt, Reddit, Cold Email, Paid Ads — trying everything at once burns runway before anything gains traction.',
    icon: Layers,
    illustration: <ChannelSwitcherAnimation />,
  },
  {
    number: '04',
    title: "You don't know what to focus on next.",
    description:
      'Without a chronological order of operations, founders jump to paid ads before fixing onboarding or positioning.',
    icon: Target,
    illustration: <FocusPathAnimation />,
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
