'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FolderKanban, Loader2, Lock } from 'lucide-react';
import { UpgradePromptCard } from '@/components/dashboard/UpgradePromptCard';
import type { ResourceItem, SubscriptionPlan } from '@/types/domain';

type ResourceWithLock = ResourceItem & { locked?: boolean };

export default function ResourcesPage() {
  const [resources, setResources] = useState<ResourceWithLock[]>([]);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/resources')
      .then((res) => res.json())
      .then((data) => {
        setResources(data.resources || []);
        setEffectivePlan(data.effectivePlan || 'free');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading resources...
      </div>
    );
  }

  if (effectivePlan === 'free') {
    return (
      <UpgradePromptCard
        featureTitle="Tools & Resources"
        requiredPlan="starter"
        description="Subscribe to Starter ($5.99/mo) or Pro ($14.99/mo) to unlock curated SaaS frameworks, runbooks, swipe files, and calculators."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Tools &amp; Resources</h1>
        <p className="text-xs text-zinc-500">
          Curated frameworks, launch runbooks, swipe files, and SaaS calculators ({effectivePlan.toUpperCase()} tier).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {resources.map((res) => (
          <div key={res.id} className="ff-card rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between text-[11px] mb-3">
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-zinc-700">
                  {res.resourceType} · {res.category}
                </span>
                <span className="uppercase font-mono font-semibold text-[#ff5a00]">{res.tierRequired}</span>
              </div>
              <h2 className="text-base font-semibold text-zinc-900 flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-[#ff5a00]" />
                {res.title}
              </h2>
              <p className="mt-2 text-xs text-zinc-500 leading-relaxed">{res.description}</p>
            </div>

            {res.locked ? (
              <Link
                href={`/dashboard/billing?highlight=${res.tierRequired}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 py-2 text-xs font-medium text-white hover:bg-zinc-800"
              >
                <Lock className="h-3.5 w-3.5 text-[#ff5a00]" /> Upgrade to {res.tierRequired.toUpperCase()}
              </Link>
            ) : (
              <Link
                href={res.url || '/dashboard'}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100"
              >
                Open Tool <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
