import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  getSubscriptionAndPlan,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import { createExperiment, getStartupByUserId, listExperiments } from '@/lib/db/repository';
import { STARTER_LIMITS } from '@/lib/entitlements';

const experimentSchema = z.object({
  title: z.string().min(2).max(160),
  channel: z.string().min(1).max(80),
  objective: z.string().max(400).optional().default(''),
  hypothesis: z.string().max(600).optional().default(''),
  budgetCents: z.number().int().min(0).optional().default(0),
  startDate: z.string().nullable().optional().default(null),
  endDate: z.string().nullable().optional().default(null),
  visitors: z.number().int().min(0).optional().default(0),
  signups: z.number().int().min(0).optional().default(0),
  activatedUsers: z.number().int().min(0).optional().default(0),
  payingCustomers: z.number().int().min(0).optional().default(0),
  status: z.enum(['planned', 'running', 'completed', 'paused']).optional().default('planned'),
  resultSummary: z.string().max(1000).optional().default(''),
  lessonsLearned: z.string().max(1000).optional().default(''),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [experiments, { effectivePlan }] = await Promise.all([
      listExperiments(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
    ]);
    return NextResponse.json({
      experiments,
      effectivePlan,
      limit: effectivePlan === 'starter' ? STARTER_LIMITS.maxExperiments : null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load experiments.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await requireFeatureEntitlement(
      ctx.userId,
      'dashboard_overview',
      'Tracking marketing experiments requires a Starter or Pro subscription.'
    );

    if (effectivePlan === 'starter') {
      const existing = await listExperiments(ctx.userId);
      if (existing.length >= STARTER_LIMITS.maxExperiments) {
        throw new EntitlementError(
          `Starter plan includes up to ${STARTER_LIMITS.maxExperiments} experiments. Upgrade to Pro for unlimited experiments.`,
          'pro'
        );
      }
    }

    const body = await req.json();
    const parsed = experimentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid experiment payload.' },
        { status: 400 }
      );
    }

    const startup = await getStartupByUserId(ctx.userId);
    const experiment = await createExperiment(ctx.userId, {
      startupId: startup?.id || null,
      ...parsed.data,
    });

    return NextResponse.json({ experiment }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to create experiment.' }, { status: 500 });
  }
}
