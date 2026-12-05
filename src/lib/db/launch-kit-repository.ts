import crypto from 'node:crypto';
import net from 'node:net';
import { z } from 'zod';
import { isSupabaseConfigured } from '@/lib/config';
import { getLocalDb } from '@/lib/db/local-sqlite';
import { getStartupByUserId, getUserProfile } from '@/lib/db/repository';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type {
  DirectoryLaunchPacket,
  LaunchKit,
  LaunchPlatform,
  LaunchPricingModel,
} from '@/types/domain';

function parseStringArray(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      return [];
    }
  }
  return [];
}

function mapLaunchKitRow(row: Record<string, unknown>): LaunchKit {
  const pricing = String(row.pricing_model ?? 'freemium') as LaunchPricingModel;
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    productName: String(row.product_name ?? ''),
    websiteUrl: String(row.website_url ?? ''),
    tagline: String(row.tagline ?? ''),
    description: String(row.description ?? ''),
    category: String(row.category ?? 'AI SaaS'),
    pricingModel: ['free', 'freemium', 'paid', 'open_source'].includes(pricing)
      ? pricing
      : 'freemium',
    features: parseStringArray(row.features),
    logoUrl: String(row.logo_url ?? ''),
    imageUrls: parseStringArray(row.image_urls),
    videoUrl: String(row.video_url ?? ''),
    makerName: String(row.maker_name ?? ''),
    makerEmail: String(row.maker_email ?? ''),
    twitterHandle: String(row.twitter_handle ?? ''),
    webhookUrl: String(row.webhook_url ?? ''),
    lastBlastAt: row.last_blast_at ? String(row.last_blast_at) : null,
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function isMissingLaunchKitsTable(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    Boolean(err.message && err.message.toLowerCase().includes('launch_kits'))
  );
}

export async function getLaunchKitByUserId(userId: string): Promise<LaunchKit> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('launch_kits')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (!error && data) {
        return mapLaunchKitRow(data);
      }
      if (error && !isMissingLaunchKitsTable(error)) {
        console.warn('[launch-kit] Supabase read failed:', error.message);
      }
    }
  } else {
    const db = getLocalDb();
    const row = db
      .prepare('SELECT * FROM launch_kits WHERE user_id = ?')
      .get(userId) as Record<string, unknown> | undefined;
    if (row) {
      return mapLaunchKitRow(row);
    }
  }

  // Fallback default Launch Kit hydrated from saved Startup profile & User profile
  const [startup, profile] = await Promise.all([
    getStartupByUserId(userId),
    getUserProfile(userId),
  ]);

  return {
    id: '',
    userId,
    startupId: startup?.id ?? null,
    productName: startup?.name ?? '',
    websiteUrl: startup?.websiteUrl ?? '',
    tagline: '',
    description: startup?.description ?? '',
    category: startup?.category ?? 'AI SaaS',
    pricingModel: 'freemium',
    features: [],
    logoUrl: '',
    imageUrls: [],
    videoUrl: '',
    makerName: profile?.fullName ?? '',
    makerEmail: profile?.email ?? '',
    twitterHandle: '',
    webhookUrl: '',
    lastBlastAt: null,
    updatedAt: new Date().toISOString(),
  };
}

export type LaunchKitUpsertInput = {
  productName: string;
  websiteUrl: string;
  tagline: string;
  description: string;
  category: string;
  pricingModel: LaunchPricingModel;
  features: string[];
  logoUrl: string;
  imageUrls: string[];
  videoUrl: string;
  makerName: string;
  makerEmail: string;
  twitterHandle: string;
  webhookUrl: string;
  lastBlastAt?: string | null;
};

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || /^https?:\/\/.+/i.test(v), 'Must be a valid http(s) URL.');

const optionalAssetUrl = z
  .string()
  .trim()
  .max(250000)
  .refine(
    (v) =>
      v === '' ||
      /^https?:\/\/.+/i.test(v) ||
      v.startsWith('/') ||
      /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(v),
    'Asset must be a valid URL, path, or PNG/JPG/WebP image.'
  );

export const launchKitPayloadSchema = z.object({
  productName: z.string().trim().min(1, 'Product name is required.').max(120),
  websiteUrl: z
    .string()
    .trim()
    .min(1, 'Product website URL is required.')
    .max(500)
    .refine((v) => /^https?:\/\/.+/i.test(v), 'Website URL must start with http:// or https://.'),
  tagline: z.string().trim().min(4, 'Add a concise tagline.').max(120),
  description: z.string().trim().min(10, 'Add a product pitch/description.').max(3000),
  category: z.string().trim().max(80).default('AI SaaS'),
  pricingModel: z.enum(['free', 'freemium', 'paid', 'open_source']).default('freemium'),
  features: z.array(z.string().trim().min(1).max(160)).max(12).default([]),
  logoUrl: optionalAssetUrl.default(''),
  imageUrls: z.array(optionalAssetUrl).max(10).default([]),
  videoUrl: optionalHttpUrl.default(''),
  makerName: z.string().trim().max(120).default(''),
  makerEmail: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === '' || z.string().email().safeParse(v).success, 'Enter a valid maker email.')
    .default(''),
  twitterHandle: z.string().trim().max(80).default(''),
  webhookUrl: optionalHttpUrl.default(''),
});

export async function upsertLaunchKit(
  userId: string,
  input: LaunchKitUpsertInput
): Promise<LaunchKit> {
  const now = new Date().toISOString();
  const startup = await getStartupByUserId(userId);
  const cleanFeatures = input.features.map((f) => f.trim()).filter(Boolean).slice(0, 12);
  const cleanImages = input.imageUrls.map((u) => u.trim()).filter(Boolean).slice(0, 10);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const payload: Record<string, unknown> = {
        user_id: userId,
        startup_id: startup?.id ?? null,
        product_name: input.productName.trim(),
        website_url: input.websiteUrl.trim(),
        tagline: input.tagline.trim(),
        description: input.description.trim(),
        category: input.category.trim() || 'AI SaaS',
        pricing_model: input.pricingModel,
        features: cleanFeatures,
        logo_url: input.logoUrl.trim(),
        image_urls: cleanImages,
        video_url: input.videoUrl.trim(),
        maker_name: input.makerName.trim(),
        maker_email: input.makerEmail.trim(),
        twitter_handle: input.twitterHandle.trim(),
        webhook_url: input.webhookUrl.trim(),
        updated_at: now,
      };
      if (input.lastBlastAt !== undefined) {
        payload.last_blast_at = input.lastBlastAt;
      }

      const { data, error } = await supabase
        .from('launch_kits')
        .upsert(payload, { onConflict: 'user_id' })
        .select('*')
        .single();

      if (!error && data) {
        return mapLaunchKitRow(data);
      }
      if (error && !isMissingLaunchKitsTable(error)) {
        throw error;
      }
    }
  }

  const db = getLocalDb();
  const existing = db
    .prepare('SELECT id, last_blast_at FROM launch_kits WHERE user_id = ?')
    .get(userId) as { id: string; last_blast_at: string | null } | undefined;

  const nextBlastAt =
    input.lastBlastAt !== undefined ? input.lastBlastAt : existing?.last_blast_at ?? null;

  if (existing) {
    db.prepare(
      `UPDATE launch_kits
       SET startup_id = ?, product_name = ?, website_url = ?, tagline = ?, description = ?,
           category = ?, pricing_model = ?, features = ?, logo_url = ?, image_urls = ?,
           video_url = ?, maker_name = ?, maker_email = ?, twitter_handle = ?, webhook_url = ?,
           last_blast_at = ?, updated_at = ?
       WHERE user_id = ?`
    ).run(
      startup?.id ?? null,
      input.productName.trim(),
      input.websiteUrl.trim(),
      input.tagline.trim(),
      input.description.trim(),
      input.category.trim() || 'AI SaaS',
      input.pricingModel,
      JSON.stringify(cleanFeatures),
      input.logoUrl.trim(),
      JSON.stringify(cleanImages),
      input.videoUrl.trim(),
      input.makerName.trim(),
      input.makerEmail.trim(),
      input.twitterHandle.trim(),
      input.webhookUrl.trim(),
      nextBlastAt,
      now,
      userId
    );
  } else {
    db.prepare(
      `INSERT INTO launch_kits (
         id, user_id, startup_id, product_name, website_url, tagline, description, category,
         pricing_model, features, logo_url, image_urls, video_url, maker_name, maker_email,
         twitter_handle, webhook_url, last_blast_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      userId,
      startup?.id ?? null,
      input.productName.trim(),
      input.websiteUrl.trim(),
      input.tagline.trim(),
      input.description.trim(),
      input.category.trim() || 'AI SaaS',
      input.pricingModel,
      JSON.stringify(cleanFeatures),
      input.logoUrl.trim(),
      JSON.stringify(cleanImages),
      input.videoUrl.trim(),
      input.makerName.trim(),
      input.makerEmail.trim(),
      input.twitterHandle.trim(),
      input.webhookUrl.trim(),
      nextBlastAt,
      now
    );
  }

  const saved = db
    .prepare('SELECT * FROM launch_kits WHERE user_id = ?')
    .get(userId) as Record<string, unknown>;
  return mapLaunchKitRow(saved);
}

export function buildTrackedLaunchUrl(websiteUrl: string, platformSlug: string): string {
  try {
    const u = new URL(websiteUrl);
    u.searchParams.set('utm_source', platformSlug);
    u.searchParams.set('utm_medium', 'directory');
    u.searchParams.set('utm_campaign', 'launch');
    return u.toString();
  } catch {
    return websiteUrl;
  }
}

export function buildDirectoryPackets(
  kit: Pick<
    LaunchKit,
    | 'productName'
    | 'websiteUrl'
    | 'tagline'
    | 'description'
    | 'category'
    | 'pricingModel'
    | 'features'
    | 'logoUrl'
    | 'imageUrls'
    | 'videoUrl'
    | 'makerName'
    | 'twitterHandle'
  >,
  platforms: LaunchPlatform[],
  targetStatus: 'preparing' | 'submitted' = 'preparing',
  webhookOutcome?: { attempted: boolean; ok: boolean; statusCode?: number; error?: string }
): DirectoryLaunchPacket[] {
  const pricingLabelMap: Record<LaunchPricingModel, string> = {
    free: 'Free',
    freemium: 'Freemium',
    paid: 'Paid SaaS',
    open_source: 'Open Source',
  };
  const pricingLabel = pricingLabelMap[kit.pricingModel] || 'Freemium';
  const featureLines = kit.features.map((f) => `• ${f}`).join('\n');

  return platforms.map((platform) => {
    const trackedUrl = buildTrackedLaunchUrl(kit.websiteUrl, platform.slug);
    let headlineTitle = `${kit.productName} — ${kit.tagline}`;
    let shortPitch = kit.tagline.slice(0, 60);
    let fullBody = `${kit.description}\n\nKey Features:\n${featureLines}\n\nPricing: ${pricingLabel} | Category: ${kit.category}\nURL: ${trackedUrl}`;

    if (platform.slug === 'product-hunt') {
      headlineTitle = kit.productName;
      shortPitch = kit.tagline.slice(0, 60);
      fullBody = `Hey Product Hunt! I'm ${kit.makerName || 'the maker'} behind ${kit.productName}.\n\n${kit.description}\n\nWhat it does:\n${featureLines}\n\nTry it live: ${trackedUrl}\nWould love your honest feedback on onboarding and workflow!`;
    } else if (platform.slug === 'hacker-news') {
      headlineTitle = `Show HN: ${kit.productName} — ${kit.tagline}`;
      shortPitch = headlineTitle;
      fullBody = `${kit.description}\n\nCore capabilities:\n${featureLines}\n\nPricing: ${pricingLabel}\nLive product: ${trackedUrl}\n\nBuilt to stay lightweight and direct — happy to answer technical questions below.`;
    } else if (platform.slug === 'indie-hackers') {
      headlineTitle = `Launching ${kit.productName}: ${kit.tagline}`;
      fullBody = `Hey Indie Hackers!\n\nJust launched ${kit.productName} (${trackedUrl}).\n\n${kit.description}\n\nKey features:\n${featureLines}\n\nPricing: ${pricingLabel}. Feedback welcome!`;
    } else if (platform.slug === 'g2' || platform.slug === 'capterra' || platform.slug === 'alternativeto') {
      headlineTitle = kit.productName;
      fullBody = `${kit.productName} (${kit.category}, ${pricingLabel})\n\n${kit.description}\n\nCapabilities:\n${featureLines}\n\nOfficial Website: ${trackedUrl}`;
    }

    if (kit.videoUrl) {
      fullBody += `\nDemo Video: ${kit.videoUrl}`;
    }

    const dispatchMode: DirectoryLaunchPacket['dispatchMode'] =
      webhookOutcome?.attempted ? 'webhook_dispatched' : 'portal_packet';

    let dispatchStatus: DirectoryLaunchPacket['dispatchStatus'] =
      targetStatus === 'submitted' ? 'submitted' : 'ready';
    let statusNote =
      targetStatus === 'submitted'
        ? 'Marked submitted & submission packet prepared. Verify listing directly on portal.'
        : 'Submission packet prepared & tracked. Open portal URL to confirm final submission.';

    if (webhookOutcome?.attempted) {
      if (webhookOutcome.ok) {
        dispatchStatus = 'webhook_sent';
        statusNote = `Dispatched to automation webhook (HTTP ${webhookOutcome.statusCode ?? 200}). Confirm final review on portal.`;
      } else {
        dispatchStatus = 'webhook_failed';
        statusNote = `Webhook returned error (${webhookOutcome.error || `HTTP ${webhookOutcome.statusCode || 500}`}); manual portal packet remains ready.`;
      }
    }

    return {
      platformId: platform.id,
      platformSlug: platform.slug,
      platformName: platform.name,
      category: platform.category,
      submissionUrl: platform.submissionUrl,
      trackedUrl,
      headlineTitle,
      tagline: shortPitch,
      shortPitch,
      fullBody,
      features: kit.features,
      logoUrl: kit.logoUrl,
      imageUrls: kit.imageUrls,
      videoUrl: kit.videoUrl,
      dispatchMode,
      dispatchStatus,
      statusNote,
    };
  });
}

export function isSafeWebhookUrl(rawUrl: string): { ok: true; url: URL } | { ok: false; reason: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, reason: 'Webhook URL must be a valid URL.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, reason: 'Webhook URL must use http or https.' };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return { ok: false, reason: 'Private or local webhook hosts are not allowed.' };
  }

  const ipVersion = net.isIP(host);
  if (ipVersion === 4) {
    const parts = host.split('.').map(Number);
    if (
      parts[0] === 10 ||
      parts[0] === 127 ||
      parts[0] === 0 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168)
    ) {
      return { ok: false, reason: 'Private IP webhook targets are not allowed.' };
    }
  } else if (ipVersion === 6) {
    if (host === '::1' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80')) {
      return { ok: false, reason: 'Private IPv6 webhook targets are not allowed.' };
    }
  }

  return { ok: true, url: parsed };
}
