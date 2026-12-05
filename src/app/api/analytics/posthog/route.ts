import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { getSubscriptionAndPlan } from '@/lib/auth/entitlement-guard';
import {
  fetchPostHogProductOverview,
  type PostHogOverviewRange,
} from '@/lib/analytics/posthog-overview';

export async function GET(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await getSubscriptionAndPlan(ctx.userId);
    if (effectivePlan !== 'pro') {
      return NextResponse.json({
        locked: true,
        requiredPlan: 'pro',
        overview: null,
      });
    }

    const { searchParams } = new URL(req.url);
    const rawRange = searchParams.get('range');
    const range: PostHogOverviewRange =
      rawRange === '7d' || rawRange === '30d' ? rawRange : 'today';

    const overview = await fetchPostHogProductOverview(ctx.userId, range);
    return NextResponse.json({
      locked: false,
      overview,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: 'Failed to load PostHog analytics overview.' },
      { status: 500 }
    );
  }
}
