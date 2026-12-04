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
  deleteToolIntegration,
  listToolIntegrations,
  toPublicIntegration,
  updateToolIntegrationSync,
  upsertToolIntegration,
} from '@/lib/db/integrations-repository';
import { getStartupByUserId } from '@/lib/db/repository';
import { getProviderDefinition } from '@/lib/integrations/providers';
import { runToolIntegrationSync } from '@/lib/integrations/sync';

const connectSchema = z.object({
  provider: z.enum(['stripe', 'polar', 'posthog', 'ga4', 'resend', 'intercom']),
  label: z.string().max(100).optional(),
  credentials: z.record(z.string(), z.string().max(500)),
  syncNow: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const { effectivePlan } = await getSubscriptionAndPlan(ctx.userId);
    if (effectivePlan !== 'pro') {
      return NextResponse.json({
        integrations: [],
        effectivePlan,
        locked: true,
        requiredPlan: 'pro',
      });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope');
    const all = await listToolIntegrations(ctx.userId);
    const filtered = scope
      ? all.filter((item) => item.scope === scope || item.scope === 'both')
      : all;

    return NextResponse.json({
      integrations: filtered.map(toPublicIntegration),
      effectivePlan,
      locked: false,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load connected tools.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'analytics_advanced',
      'Connecting external tools requires the Pro plan.'
    );

    const body = await req.json();
    const parsed = connectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid tool credentials.' },
        { status: 400 }
      );
    }

    const def = getProviderDefinition(parsed.data.provider);
    for (const field of def.fields) {
      if (field.required && !(parsed.data.credentials[field.key] || '').trim()) {
        return NextResponse.json({ error: `${field.label} is required.` }, { status: 400 });
      }
    }

    const startup = await getStartupByUserId(ctx.userId);
    const saved = await upsertToolIntegration(ctx.userId, {
      startupId: startup?.id || null,
      provider: def.id,
      scope: def.scope,
      label: parsed.data.label?.trim() || def.name,
      credentials: parsed.data.credentials,
      status: 'connected',
      lastSyncedAt: null,
      lastSyncSummary: 'Saved configuration',
    });

    let syncResult = null;
    if (parsed.data.syncNow) {
      syncResult = await runToolIntegrationSync(saved, startup?.id || null);
      const refreshed = await updateToolIntegrationSync(
        ctx.userId,
        saved.id,
        syncResult.ok ? 'connected' : 'error',
        syncResult.summary
      );
      if (!syncResult.ok) {
        return NextResponse.json(
          {
            error: syncResult.summary,
            integration: toPublicIntegration(refreshed || saved),
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          integration: toPublicIntegration(refreshed || saved),
          syncResult,
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { integration: toPublicIntegration(saved) },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to connect tool.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'analytics_advanced',
      'Managing connected tools requires the Pro plan.'
    );
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id.' }, { status: 400 });
    const deleted = await deleteToolIntegration(ctx.userId, id);
    if (!deleted) return NextResponse.json({ error: 'Integration not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to disconnect tool.' }, { status: 500 });
  }
}
