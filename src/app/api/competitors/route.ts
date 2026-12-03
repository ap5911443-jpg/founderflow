import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  getSubscriptionAndPlan,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import { createCompetitor, deleteCompetitor, getStartupByUserId, listCompetitors } from '@/lib/db/repository';

const competitorSchema = z.object({
  name: z.string().min(1).max(140),
  website: z.string().max(250).optional().default(''),
  category: z.string().max(100).optional().default(''),
  pricing: z.string().max(200).optional().default(''),
  features: z.array(z.string()).optional().default([]),
  positioning: z.string().max(500).optional().default(''),
  strengths: z.array(z.string()).optional().default([]),
  weaknesses: z.array(z.string()).optional().default([]),
  marketingChannels: z.array(z.string()).optional().default([]),
  notes: z.string().max(2000).optional().default(''),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await getSubscriptionAndPlan(ctx.userId);
    if (effectivePlan !== 'pro') {
      return NextResponse.json({
        competitors: [],
        effectivePlan,
        locked: true,
        requiredPlan: 'pro',
      });
    }
    const competitors = await listCompetitors(ctx.userId);
    return NextResponse.json({ competitors, effectivePlan, locked: false });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load competitors.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'competitor_tracker',
      'Competitor Research & Comparison requires the Pro plan.'
    );

    const body = await req.json();
    const parsed = competitorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid competitor input.' }, { status: 400 });
    }

    const startup = await getStartupByUserId(ctx.userId);
    const competitor = await createCompetitor(ctx.userId, {
      startupId: startup?.id || null,
      ...parsed.data,
    });
    return NextResponse.json({ competitor }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to add competitor.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id.' }, { status: 400 });
    const deleted = await deleteCompetitor(ctx.userId, id);
    if (!deleted) return NextResponse.json({ error: 'Competitor not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete competitor.' }, { status: 500 });
  }
}
