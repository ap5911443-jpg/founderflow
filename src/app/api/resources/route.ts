import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { getSubscriptionAndPlan } from '@/lib/auth/entitlement-guard';
import { listResources } from '@/lib/db/repository';
import { hasFeatureAccess } from '@/lib/entitlements';

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [resources, { subscription, effectivePlan }] = await Promise.all([
      listResources(),
      getSubscriptionAndPlan(ctx.userId),
    ]);

    const canStarter = hasFeatureAccess(subscription, 'resources_essential');
    const canPro = hasFeatureAccess(subscription, 'resources_pro');

    const filtered = resources.map((r) => {
      const unlocked = r.tierRequired === 'pro' ? canPro : canStarter;
      return {
        ...r,
        url: unlocked ? r.url : '',
        locked: !unlocked,
      };
    });

    return NextResponse.json({ resources: filtered, effectivePlan });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load resources.' }, { status: 500 });
  }
}
