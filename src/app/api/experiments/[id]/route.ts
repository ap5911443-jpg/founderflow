import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { deleteExperiment, updateExperiment } from '@/lib/db/repository';

const updateExpSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  channel: z.string().min(1).max(80).optional(),
  objective: z.string().max(400).optional(),
  hypothesis: z.string().max(600).optional(),
  budgetCents: z.number().int().min(0).optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  visitors: z.number().int().min(0).optional(),
  signups: z.number().int().min(0).optional(),
  activatedUsers: z.number().int().min(0).optional(),
  payingCustomers: z.number().int().min(0).optional(),
  status: z.enum(['planned', 'running', 'completed', 'paused']).optional(),
  resultSummary: z.string().max(1000).optional(),
  lessonsLearned: z.string().max(1000).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireAuthContext();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateExpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input.' }, { status: 400 });
    }
    const experiment = await updateExperiment(ctx.userId, id, parsed.data);
    if (!experiment) {
      return NextResponse.json({ error: 'Experiment not found.' }, { status: 404 });
    }
    return NextResponse.json({ experiment });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to update experiment.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireAuthContext();
    const { id } = await context.params;
    const deleted = await deleteExperiment(ctx.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: 'Experiment not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete experiment.' }, { status: 500 });
  }
}
