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

    const sanitized = guides.map((g) => {
      const unlocked =
        g.tierRequired === 'pro' ? canPro : canStarter;
      if (unlocked) {
        return { ...g, locked: false };
      }
      return {
        ...g,
        steps: g.steps.slice(0, 1),
        examples: [],
        templates: [],
        commonMistakes: [],
        locked: true,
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
