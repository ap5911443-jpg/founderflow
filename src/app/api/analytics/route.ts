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
  createAnalyticsSnapshot,
  deleteAnalyticsSnapshot,
  getStartupByUserId,
  listAnalyticsSnapshots,
} from '@/lib/db/repository';

const snapshotSchema = z.object({
  recordedDate: z.string().min(4),
  sourceLabel: z.string().max(100).optional().default('Manual entry'),
  totalCustomers: z.number().int().min(0),
  activeUsers: z.number().int().min(0),
  newSignups: z.number().int().min(0),
  mrrCents: z.number().int().min(0),
  churnRate: z.number().min(0).max(100),
  cacCents: z.number().int().min(0),
  ltvCents: z.number().int().min(0),
  conversionRate: z.number().min(0).max(100),
  retentionRate: z.number().min(0).max(100),
  notes: z.string().max(1000).optional().default(''),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await getSubscriptionAndPlan(ctx.userId);
    if (effectivePlan !== 'pro') {
      return NextResponse.json({
        snapshots: [],
        effectivePlan,
        locked: true,
        requiredPlan: 'pro',
      });
    }
    const snapshots = await listAnalyticsSnapshots(ctx.userId);
    return NextResponse.json({ snapshots, effectivePlan, locked: false });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load analytics.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'analytics_advanced',
      'SaaS Analytics & Unit Economics tracking requires the Pro plan.'
    );

    const body = await req.json();
    const parsed = snapshotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid snapshot.' }, { status: 400 });
    }

    const startup = await getStartupByUserId(ctx.userId);
    const snapshot = await createAnalyticsSnapshot(ctx.userId, {
      startupId: startup?.id || null,
      ...parsed.data,
    });
    return NextResponse.json({ snapshot }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to save analytics snapshot.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id.' }, { status: 400 });
    const deleted = await deleteAnalyticsSnapshot(ctx.userId, id);
    if (!deleted) return NextResponse.json({ error: 'Snapshot not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete snapshot.' }, { status: 500 });
  }
}
