import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  getSubscriptionAndPlan,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import { createCrmLead, getStartupByUserId, listCrmLeads } from '@/lib/db/repository';
import { STARTER_LIMITS } from '@/lib/entitlements';

const leadSchema = z.object({
  name: z.string().min(1).max(140),
  company: z.string().max(140).optional().default(''),
  website: z.string().max(250).optional().default(''),
  contactSource: z.string().max(80).optional().default('Cold Outreach'),
  email: z.string().max(180).optional().default(''),
  socialProfile: z.string().max(200).optional().default(''),
  contactDate: z.string().nullable().optional().default(null),
  followUpDate: z.string().nullable().optional().default(null),
  status: z.enum(['lead', 'contacted', 'replied', 'demo_booked', 'converted', 'lost']).optional().default('lead'),
  demoBooked: z.boolean().optional().default(false),
  converted: z.boolean().optional().default(false),
  revenueCents: z.number().int().min(0).optional().default(0),
  notes: z.string().max(2000).optional().default(''),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [leads, { effectivePlan }] = await Promise.all([
      listCrmLeads(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
    ]);
    return NextResponse.json({
      leads,
      effectivePlan,
      limit: effectivePlan === 'starter' ? STARTER_LIMITS.maxCrmLeads : null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load CRM leads.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await requireFeatureEntitlement(
      ctx.userId,
      'crm_basic',
      'Customer CRM requires an active Starter or Pro subscription.'
    );

    if (effectivePlan === 'starter') {
      const existing = await listCrmLeads(ctx.userId);
      if (existing.length >= STARTER_LIMITS.maxCrmLeads) {
        throw new EntitlementError(
          `Starter plan includes up to ${STARTER_LIMITS.maxCrmLeads} CRM leads. Upgrade to Pro for unlimited CRM.`,
          'pro'
        );
      }
    }

    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid lead input.' }, { status: 400 });
    }

    const startup = await getStartupByUserId(ctx.userId);
    const lead = await createCrmLead(ctx.userId, {
      startupId: startup?.id || null,
      ...parsed.data,
    });
    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to create CRM lead.' }, { status: 500 });
  }
}
