import React from 'react';
import Link from 'next/link';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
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
    <div className="ff-card-elevated rounded-3xl p-7 sm:p-10 text-center max-w-xl mx-auto my-8">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-white">
        <Lock className="h-5 w-5 text-[#ff5a00]" />
      </div>
      <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#ff5a00]">
        <Sparkles className="h-3 w-3" /> {plan.name} Feature (${plan.monthlyPrice}/mo)
      </span>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">{featureTitle}</h2>
      <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{description}</p>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href={`/dashboard/billing?highlight=${requiredPlan}`}
          className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
        >
          Upgrade to {plan.name}
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/dashboard"
          className="rounded-full border border-zinc-200 px-5 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50"
        >
          Back to Overview
        </Link>
      </div>
    </div>
  );
}
