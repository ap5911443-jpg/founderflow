import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { captureServerEvent } from '@/lib/analytics/posthog-server';
import {
  getPlatformReadinessMap,
  listLaunchChecklistCompletedIds,
  markMultipleLaunchChecklistItems,
  setLaunchChecklistItemCompleted,
} from '@/lib/db/launch-checklist-repository';
import {
  createUserTask,
  getStartupByUserId,
  getUserSubscription,
  listUserTasks,
} from '@/lib/db/repository';
import { getEffectivePlan, hasFeatureAccess } from '@/lib/entitlements';
import {
  LAUNCH_CHECKLIST_CATEGORIES,
  ULTIMATE_LAUNCH_CHECKLIST_ITEMS,
} from '@/lib/launch-checklist';

const postActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('toggle'),
    itemId: z.string().min(1),
    completed: z.boolean(),
  }),
  z.object({
    action: z.literal('apply_verified'),
  }),
  z.object({
    action: z.literal('sync_to_roadmap'),
  }),
]);

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [subscription, completedIds] = await Promise.all([
      getUserSubscription(ctx.userId),
      listLaunchChecklistCompletedIds(ctx.userId),
    ]);
    const effectivePlan = getEffectivePlan(subscription);
    const readiness = getPlatformReadinessMap();

    return NextResponse.json({
      effectivePlan,
      categories: LAUNCH_CHECKLIST_CATEGORIES,
      items: ULTIMATE_LAUNCH_CHECKLIST_ITEMS,
      completedIds,
      readiness,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load launch checklist.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const body = await req.json();
    const parsed = postActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid checklist request.' }, { status: 400 });
    }

    const subscription = await getUserSubscription(ctx.userId);
    const canEditFullChecklist = hasFeatureAccess(subscription, 'checklist_core');
    const actionData = parsed.data;

    if (actionData.action === 'toggle') {
      const targetItem = ULTIMATE_LAUNCH_CHECKLIST_ITEMS.find(
        (i) => i.id === actionData.itemId
      );
      if (!targetItem) {
        return NextResponse.json({ error: 'Checklist item not found.' }, { status: 404 });
      }
      // Free users can test Category 1 (Analytics & Tracking) as Starter Taste
      if (!canEditFullChecklist && targetItem.category !== 'analytics') {
        return NextResponse.json(
          { error: 'Upgrade to Starter or Pro to manage all 68 launch checklist items.' },
          { status: 403 }
        );
      }

      const completedIds = await setLaunchChecklistItemCompleted(
        ctx.userId,
        actionData.itemId,
        actionData.completed
      );

      await captureServerEvent({
        distinctId: ctx.userId,
        event: 'launch_checklist_toggled',
        properties: {
          item_id: actionData.itemId,
          category: targetItem.category,
          priority: targetItem.priority,
          completed: actionData.completed,
        },
      });

      return NextResponse.json({ completedIds });
    }

    if (!canEditFullChecklist) {
      return NextResponse.json(
        { error: 'Upgrade to Starter or Pro to unlock bulk checklist actions.' },
        { status: 403 }
      );
    }

    if (actionData.action === 'apply_verified') {
      const readiness = getPlatformReadinessMap();
      const verifiedIds = ULTIMATE_LAUNCH_CHECKLIST_ITEMS.filter(
        (item) => item.autoCheckKey && readiness[item.autoCheckKey]?.ready
      ).map((item) => item.id);

      const completedIds = await markMultipleLaunchChecklistItems(ctx.userId, verifiedIds);
      return NextResponse.json({ completedIds, appliedCount: verifiedIds.length });
    }

    // action === 'sync_to_roadmap'
    const [existingTasks, startup, completedIds] = await Promise.all([
      listUserTasks(ctx.userId),
      getStartupByUserId(ctx.userId),
      listLaunchChecklistCompletedIds(ctx.userId),
    ]);
    const completedSet = new Set(completedIds);
    const existingTitles = new Set(
      existingTasks.map((t) => t.title.trim().toLowerCase())
    );

    const remainingMustHaves = ULTIMATE_LAUNCH_CHECKLIST_ITEMS.filter(
      (item) =>
        item.priority === 'must_have' &&
        !completedSet.has(item.id) &&
        !existingTitles.has(item.title.trim().toLowerCase())
    );

    let createdCount = 0;
    for (const item of remainingMustHaves) {
      await createUserTask(ctx.userId, {
        startupId: startup?.id || null,
        phaseNumber: 5, // Launch Preparation phase
        title: item.title,
        priority: 'high',
        explanation: `Pre-ship launch checklist item (${item.category.replace('_', ' ')}).`,
      });
      createdCount += 1;
    }

    return NextResponse.json({
      createdCount,
      message:
        createdCount > 0
          ? `Added ${createdCount} remaining Must-Have items to Phase 5 (Launch Preparation).`
          : 'All remaining Must-Have items are already in your Roadmap.',
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to update launch checklist.' }, { status: 500 });
  }
}
