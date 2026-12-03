import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  getSubscriptionAndPlan,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import {
  createRetentionAction,
  getStartupByUserId,
  listRetentionActions,
  updateRetentionAction,
} from '@/lib/db/repository';

const createRetentionSchema = z.object({
  title: z.string().min(2).max(160),
  category: z.enum(['onboarding', 'activation', 'churn_prevention', 'expansion']),
  triggerCondition: z.string().max(400).optional().default(''),
  actionPlan: z.string().max(1200).optional().default(''),
  status: z.enum(['planned', 'active', 'completed']).optional().default('planned'),
  impactNotes: z.string().max(600).optional().default(''),
});

const patchRetentionSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['planned', 'active', 'completed']).optional(),
  impactNotes: z.string().max(600).optional(),
  actionPlan: z.string().max(1200).optional(),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await getSubscriptionAndPlan(ctx.userId);
    if (effectivePlan !== 'pro') {
      return NextResponse.json({
        actions: [],
        effectivePlan,
        locked: true,
        requiredPlan: 'pro',
      });
    }
    const actions = await listRetentionActions(ctx.userId);
    return NextResponse.json({ actions, effectivePlan, locked: false });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load retention actions.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'retention_tools',
      'Customer Retention workflows require the Pro plan.'
    );
    const body = await req.json();
    const parsed = createRetentionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input.' }, { status: 400 });
    }
    const startup = await getStartupByUserId(ctx.userId);
    const action = await createRetentionAction(ctx.userId, {
      startupId: startup?.id || null,
      ...parsed.data,
    });
    return NextResponse.json({ action }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to create retention action.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(ctx.userId, 'retention_tools');
    const body = await req.json();
    const parsed = patchRetentionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid update.' }, { status: 400 });
    }
    const updated = await updateRetentionAction(ctx.userId, parsed.data.id, parsed.data);
    if (!updated) return NextResponse.json({ error: 'Action not found.' }, { status: 404 });
    return NextResponse.json({ action: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to update retention action.' }, { status: 500 });
  }
}
