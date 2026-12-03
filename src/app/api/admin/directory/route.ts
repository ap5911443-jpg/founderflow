import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAdminContext } from '@/lib/auth/session';
import {
  adminCreateLaunchPlatform,
  adminDeleteLaunchPlatform,
} from '@/lib/db/admin-repository';

const platformSchema = z.object({
  slug: z.string().min(2).max(80),
  name: z.string().min(2).max(100),
  logoKey: z.string().min(1).default('growth'),
  description: z.string().min(5).max(500),
  websiteUrl: z.string().url(),
  submissionUrl: z.string().url(),
  category: z.string().min(2).max(80),
  pricingType: z.enum(['free', 'paid', 'freemium']),
  pricingDetail: z.string().max(250).default(''),
  submissionRequirements: z.string().max(400).default(''),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  isVerifiedPolicy: z.boolean().default(false),
  verificationNote: z
    .string()
    .default('Verify current submission requirements directly on the official website.'),
});

export async function POST(req: Request) {
  try {
    await requireAdminContext();
    const body = await req.json();
    const parsed = platformSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid platform data.' },
        { status: 400 }
      );
    }
    const platform = await adminCreateLaunchPlatform(parsed.data);
    return NextResponse.json({ platform }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to create platform.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdminContext();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing platform id.' }, { status: 400 });
    await adminDeleteLaunchPlatform(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete platform.' }, { status: 500 });
  }
}
