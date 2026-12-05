import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { getSubscriptionAndPlan } from '@/lib/auth/entitlement-guard';
import { getLaunchKitByUserId, upsertLaunchKit } from '@/lib/db/launch-kit-repository';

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
    (v) => v === '' || /^https?:\/\/.+/i.test(v) || v.startsWith('/') || /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(v),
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

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [launchKit, { effectivePlan }] = await Promise.all([
      getLaunchKitByUserId(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
    ]);

    return NextResponse.json({ launchKit, effectivePlan });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load launch kit.' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const body = await req.json();
    const parsed = launchKitPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid launch kit details.' },
        { status: 400 }
      );
    }

    const launchKit = await upsertLaunchKit(ctx.userId, parsed.data);
    return NextResponse.json({ launchKit });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to save launch kit.' }, { status: 500 });
  }
}
