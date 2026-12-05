import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { getSubscriptionAndPlan } from '@/lib/auth/entitlement-guard';
import {
  getLaunchKitByUserId,
  launchKitPayloadSchema,
  upsertLaunchKit,
} from '@/lib/db/launch-kit-repository';

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [launchKit, { effectivePlan }] = await Promise.all([
      getLaunchKitByUserId(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
    ]);

    return NextResponse.json({ launchKit, effectivePlan });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load launch kit.' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const body = await req.json();
    const parsed = launchKitPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid launch kit details.' },
        { status: 400 }
      );
    }

    const launchKit = await upsertLaunchKit(ctx.userId, parsed.data);
    return NextResponse.json({ launchKit });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to save launch kit.' }, { status: 500 });
  }
}
