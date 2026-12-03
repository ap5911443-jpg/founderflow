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
  listLaunchPlatforms,
  listUserLaunchSubmissions,
  upsertUserLaunchSubmission,
} from '@/lib/db/repository';

const submissionSchema = z.object({
  platformId: z.string().min(1),
  status: z.enum(['not_submitted', 'preparing', 'submitted', 'featured', 'skipped']).optional(),
  isFavorite: z.boolean().optional(),
  personalNotes: z.string().max(2000).optional(),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [platforms, submissions, { effectivePlan }] = await Promise.all([
      listLaunchPlatforms(),
      listUserLaunchSubmissions(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
    ]);

    return NextResponse.json({ platforms, submissions, effectivePlan });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load launch directory.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'launch_directory',
      'Saving launch directory submissions requires an active Starter or Pro plan.'
    );

    const body = await req.json();
    const parsed = submissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid submission data.' },
        { status: 400 }
      );
    }

    const submission = await upsertUserLaunchSubmission(ctx.userId, parsed.data.platformId, {
      status: parsed.data.status,
      isFavorite: parsed.data.isFavorite,
      personalNotes: parsed.data.personalNotes,
    });

    return NextResponse.json({ submission });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to save submission.' }, { status: 500 });
  }
}
