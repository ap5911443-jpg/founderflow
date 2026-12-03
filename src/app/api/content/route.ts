import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  getSubscriptionAndPlan,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import { createContentItem, getStartupByUserId, listContentItems } from '@/lib/db/repository';
import { STARTER_LIMITS } from '@/lib/entitlements';

const contentSchema = z.object({
  title: z.string().min(2).max(180),
  platform: z.enum(['x', 'linkedin', 'reddit', 'instagram', 'youtube', 'blog']),
  format: z.string().max(60).optional().default('Post'),
  draft: z.string().max(5000).optional().default(''),
  publishDate: z.string().nullable().optional().default(null),
  status: z.enum(['idea', 'draft', 'scheduled', 'published']).optional().default('idea'),
  campaign: z.string().max(120).optional().default(''),
  performanceNotes: z.string().max(1000).optional().default(''),
  impressions: z.number().int().min(0).optional().default(0),
  clicks: z.number().int().min(0).optional().default(0),
  conversions: z.number().int().min(0).optional().default(0),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [items, { effectivePlan }] = await Promise.all([
      listContentItems(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
    ]);
    return NextResponse.json({
      items,
      effectivePlan,
      limit: effectivePlan === 'starter' ? STARTER_LIMITS.maxContentItems : null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load content calendar.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await requireFeatureEntitlement(
      ctx.userId,
      'content_calendar_basic',
      'Content Calendar requires an active Starter or Pro subscription.'
    );

    if (effectivePlan === 'starter') {
      const existing = await listContentItems(ctx.userId);
      if (existing.length >= STARTER_LIMITS.maxContentItems) {
        throw new EntitlementError(
          `Starter plan includes up to ${STARTER_LIMITS.maxContentItems} content items. Upgrade to Pro for unlimited content scheduling.`,
          'pro'
        );
      }
    }

    const body = await req.json();
    const parsed = contentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid content payload.' }, { status: 400 });
    }

    const startup = await getStartupByUserId(ctx.userId);
    const item = await createContentItem(ctx.userId, {
      startupId: startup?.id || null,
      ...parsed.data,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to create content item.' }, { status: 500 });
  }
}
