import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { getSubscriptionAndPlan } from '@/lib/auth/entitlement-guard';
import { listMarketingGuides } from '@/lib/db/repository';
import { hasFeatureAccess } from '@/lib/entitlements';

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [guides, { subscription, effectivePlan }] = await Promise.all([
      listMarketingGuides(),
      getSubscriptionAndPlan(ctx.userId),
    ]);

    const canStarter = hasFeatureAccess(subscription, 'playbook_starter');
    const canPro = hasFeatureAccess(subscription, 'playbook_advanced');
    const freeSampleId =
      guides.find((g) => g.slug === '30-day-starter-plan')?.id ??
      guides.find((g) => g.tierRequired !== 'pro')?.id ??
      guides[0]?.id;

    const sanitized = guides.map((g) => {
      const isFreeSample = effectivePlan === 'free' && g.id === freeSampleId;
      const unlocked =
        isFreeSample || (g.tierRequired === 'pro' ? canPro : canStarter);
      if (unlocked) {
        return { ...g, locked: false, isFreeSample };
      }
      return {
        ...g,
        steps: g.steps.slice(0, 1),
        examples: [],
        templates: [],
        commonMistakes: [],
        freeTools: [],
        paidTools: [],
        sevenDayPlan: [],
        creativeCampaignIdea: undefined,
        importantNote: undefined,
        locked: true,
        isFreeSample: false,
      };
    });

    return NextResponse.json({ guides: sanitized, effectivePlan });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load marketing playbooks.' }, { status: 500 });
  }
}
