import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import { deleteUserTask, listUserTasks, updateUserTask } from '@/lib/db/repository';

const updateTaskSchema = z.object({
  title: z.string().min(2).max(180).optional(),
  explanation: z.string().max(1000).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  status: z.enum(['not_started', 'in_progress', 'completed', 'blocked']).optional(),
  dueDate: z.string().nullable().optional(),
  notes: z.string().max(4000).optional(),
  phaseNumber: z.number().int().min(1).max(14).optional(),
  isOptional: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
        { status: 400 }
      );
    }

    const existing = (await listUserTasks(ctx.userId)).find((t) => t.id === id);
    if (!existing) {
      return NextResponse.json({ error: 'Task not found.' }, { status: 404 });
    }

    if (existing.phaseNumber > 1) {
      await requireFeatureEntitlement(
        ctx.userId,
        'checklist_core',
        'Phases 2–14 require a Starter or Pro subscription.'
      );
    }

    const updated = await updateUserTask(ctx.userId, id, parsed.data);
    return NextResponse.json({ task: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to update task.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'checklist_core',
      'Deleting roadmap tasks requires a Starter or Pro subscription.'
    );
    const { id } = await context.params;
    const deleted = await deleteUserTask(ctx.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: 'Task not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to delete task.' }, { status: 500 });
  }
}
