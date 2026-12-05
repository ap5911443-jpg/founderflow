import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import {
  EntitlementError,
  entitlementErrorResponse,
  requireFeatureEntitlement,
} from '@/lib/auth/entitlement-guard';
import {
  buildDirectoryPackets,
  isSafeWebhookUrl,
  upsertLaunchKit,
} from '@/lib/db/launch-kit-repository';
import { listLaunchPlatforms, upsertUserLaunchSubmission } from '@/lib/db/repository';
import { launchKitPayloadSchema } from '@/app/api/directory/launch-kit/route';
import type { UserLaunchSubmission } from '@/types/domain';

const launchBlastSchema = z.object({
  launchKit: launchKitPayloadSchema,
  platformIds: z.array(z.string().min(1)).max(50).optional(),
  markAsStatus: z.enum(['preparing', 'submitted']).default('preparing'),
  triggerWebhook: z.boolean().default(true),
});

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    await requireFeatureEntitlement(
      ctx.userId,
      'launch_directory',
      '1-Click Multi-Directory Launch Blast requires an active Starter or Pro plan.'
    );

    const body = await req.json();
    const parsed = launchBlastSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid launch blast payload.' },
        { status: 400 }
      );
    }

    const { launchKit: kitInput, platformIds, markAsStatus, triggerWebhook } = parsed.data;
    if (kitInput.features.length === 0) {
      return NextResponse.json(
        { error: 'Add at least 1 key feature before launching to directories.' },
        { status: 400 }
      );
    }

    const allPlatforms = await listLaunchPlatforms();
    const targetIdSet = platformIds && platformIds.length > 0 ? new Set(platformIds) : null;
    const targetPlatforms = targetIdSet
      ? allPlatforms.filter((p) => targetIdSet.has(p.id))
      : allPlatforms;

    if (targetPlatforms.length === 0) {
      return NextResponse.json(
        { error: 'Select at least one launch directory to target.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const savedKit = await upsertLaunchKit(ctx.userId, {
      ...kitInput,
      lastBlastAt: now,
    });

    // Optional real webhook dispatch when user configures Zapier / Make / n8n / custom runner URL
    let webhookOutcome:
      | { attempted: boolean; ok: boolean; statusCode?: number; error?: string }
      | undefined;

    if (triggerWebhook && savedKit.webhookUrl) {
      const urlCheck = isSafeWebhookUrl(savedKit.webhookUrl);
      if (!urlCheck.ok) {
        return NextResponse.json({ error: urlCheck.reason }, { status: 400 });
      }

      const previewPackets = buildDirectoryPackets(savedKit, targetPlatforms, markAsStatus);
      try {
        const res = await fetch(urlCheck.url.toString(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'FounderFlow-LaunchBlast/1.0',
          },
          body: JSON.stringify({
            event: 'founderflow.directory_launch_blast',
            dispatchedAt: now,
            markAsStatus,
            launchKit: {
              productName: savedKit.productName,
              websiteUrl: savedKit.websiteUrl,
              tagline: savedKit.tagline,
              description: savedKit.description,
              category: savedKit.category,
              pricingModel: savedKit.pricingModel,
              features: savedKit.features,
              logoUrl: savedKit.logoUrl,
              imageUrls: savedKit.imageUrls,
              videoUrl: savedKit.videoUrl,
              makerName: savedKit.makerName,
              twitterHandle: savedKit.twitterHandle,
            },
            directories: previewPackets,
          }),
          signal: AbortSignal.timeout(8000),
        });

        webhookOutcome = {
          attempted: true,
          ok: res.ok,
          statusCode: res.status,
          error: res.ok ? undefined : `HTTP ${res.status}`,
        };
      } catch (err) {
        webhookOutcome = {
          attempted: true,
          ok: false,
          error: err instanceof Error ? err.message : 'Webhook request failed',
        };
      }
    }

    const packets = buildDirectoryPackets(
      savedKit,
      targetPlatforms,
      markAsStatus,
      webhookOutcome
    );

    const updatedSubmissions: UserLaunchSubmission[] = [];
    for (const packet of packets) {
      const noteStamp = `${new Date().toISOString().slice(0, 10)} 1-Click Launch Kit (${savedKit.productName}): ${packet.tagline} | ${packet.trackedUrl}`;
      const sub = await upsertUserLaunchSubmission(ctx.userId, packet.platformId, {
        status: markAsStatus,
        personalNotes: noteStamp,
      });
      updatedSubmissions.push(sub);
    }

    return NextResponse.json({
      launchKit: savedKit,
      packets,
      updatedSubmissions,
      webhookResult: webhookOutcome ?? { attempted: false, ok: false },
      summary: {
        targetedCount: packets.length,
        markAsStatus,
        blastedAt: now,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof EntitlementError) {
      return entitlementErrorResponse(err);
    }
    return NextResponse.json({ error: 'Failed to execute 1-click launch blast.' }, { status: 500 });
  }
}
