import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import {
  getToolIntegrationById,
  toPublicIntegration,
  updateToolIntegrationSync,
} from '@/lib/db/integrations-repository';
import { getStartupByUserId } from '@/lib/db/repository';
import { runToolIntegrationSync } from '@/lib/integrations/sync';

const syncSchema = z.object({
  id: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'analytics_advanced',
      'Syncing connected tools requires the Pro plan.'
    );

    const body = await req.json();
    const parsed = syncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid integration id.' }, { status: 400 });
    }

    const existing = await getToolIntegrationById(ctx.userId, parsed.data.id);
    if (!existing) {
      return NextResponse.json({ error: 'Integration not found.' }, { status: 404 });
    }

    const startup = await getStartupByUserId(ctx.userId);
    const result = await runToolIntegrationSync(existing, startup?.id || null);
    const updated = await updateToolIntegrationSync(
      ctx.userId,
      existing.id,
      result.ok ? 'connected' : 'error',
      result.summary
    );

    if (!result.ok) {
      return NextResponse.json(
        {
          error: result.summary,
          integration: toPublicIntegration(updated || existing),
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      integration: toPublicIntegration(updated || existing),
      syncResult: result,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Sync failed.' }, { status: 500 });
  }
}
