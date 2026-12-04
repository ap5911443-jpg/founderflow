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
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading resources...
      </div>
    );
  }

  if (effectivePlan === 'free') {
    return (
      <UpgradePromptCard
        featureTitle="Tools & Resources"
        requiredPlan="starter"
        description="Subscribe to Starter or Pro to unlock curated frameworks, runbooks, and calculators."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Tools &amp; Resources</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {resources.map((res) => (
          <div key={res.id} className="rounded-xl border border-zinc-200/80 bg-white p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between text-[11px] mb-3">
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-zinc-600">
                  {res.resourceType} · {res.category}
                </span>
                <span className="uppercase font-mono font-medium text-zinc-500">{res.tierRequired}</span>
              </div>
              <h2 className="text-sm font-semibold text-zinc-950 flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-zinc-400" />
                {res.title}
              </h2>
              <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">{res.description}</p>
            </div>

            {res.locked ? (
              <Link
                href={`/dashboard/billing?highlight=${res.tierRequired}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-950 py-2 text-xs font-medium text-white hover:bg-zinc-800"
              >
                <Lock className="h-3.5 w-3.5" /> Upgrade to {res.tierRequired.toUpperCase()}
              </Link>
            ) : (
              <Link
                href={res.url || '/dashboard'}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-50"
              >
                Open <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
