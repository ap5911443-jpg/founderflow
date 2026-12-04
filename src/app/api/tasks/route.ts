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
  createUserTask,
  ensureUserRoadmapSeeded,
  getStartupByUserId,
  listRoadmapPhases,
  listUserTasks,
} from '@/lib/db/repository';

const createTaskSchema = z.object({
  phaseNumber: z.number().int().min(1).max(14),
  title: z.string().min(2, 'Task title is required.').max(180),
  explanation: z.string().max(1000).optional().default(''),
  whyItMatters: z.string().max(1000).optional().default(''),
  steps: z.array(z.string()).optional().default([]),
  recommendedTools: z.array(z.string()).optional().default([]),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional().default('medium'),
  estimatedMinutes: z.number().int().min(5).max(1200).optional().default(30),
  dueDate: z.string().nullable().optional(),
  completionCriteria: z.string().max(500).optional().default(''),
  isOptional: z.boolean().optional().default(false),
  notes: z.string().max(2000).optional().default(''),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const startup = await getStartupByUserId(ctx.userId);
    await ensureUserRoadmapSeeded(ctx.userId, startup?.id || null, startup?.stage);

    const [phases, tasks, { effectivePlan }] = await Promise.all([
      listRoadmapPhases(),
      listUserTasks(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
    ]);

    const visibleTasks =
      effectivePlan === 'free' ? tasks.filter((t) => t.phaseNumber === 1) : tasks;

    return NextResponse.json({
      phases,
      tasks: visibleTasks,
      lockedTaskCount: effectivePlan === 'free' ? tasks.filter((t) => t.phaseNumber > 1).length : 0,
      effectivePlan,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load roadmap tasks.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const body = await req.json();
    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid task input.' },
        { status: 400 }
      );
    }

    await requireFeatureEntitlement(
      ctx.userId,
      'roadmap_core',
      'Creating roadmap tasks requires a Starter or Pro subscription.'
    );

    const startup = await getStartupByUserId(ctx.userId);
    const task = await createUserTask(ctx.userId, {
      startupId: startup?.id || null,
      ...parsed.data,
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to create task.' }, { status: 500 });
  }
}
