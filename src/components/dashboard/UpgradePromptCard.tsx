'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import { captureEvent } from '@/lib/analytics/posthog-client';
import { PLAN_CONFIGS } from '@/lib/entitlements';

export function UpgradePromptCard({
  requiredPlan,
  featureTitle,
  description,
}: {
  requiredPlan: 'starter' | 'pro';
  featureTitle: string;
  description: string;
}) {
  const plan = PLAN_CONFIGS[requiredPlan];

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-7 sm:p-10 text-center max-w-md mx-auto my-10">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
        <Lock className="h-4 w-4" />
      </div>
      <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
        <Sparkles className="h-3 w-3" /> {plan.name} · ${plan.monthlyPrice}/mo
      </span>
      <h2 className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">{featureTitle}</h2>
      <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">{description}</p>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
        <Link
          href={`/dashboard/billing?highlight=${requiredPlan}`}
          onClick={() =>
            captureEvent('upgrade_prompt_clicked', {
              required_plan: requiredPlan,
              feature_title: featureTitle,
            })
          }
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
        >
          Upgrade to {plan.name}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-zinc-200 px-4 py-2 text-xs text-zinc-600 hover:bg-zinc-50"
        >
          Back
        </Link>
      </div>
    </div>
  );
}
