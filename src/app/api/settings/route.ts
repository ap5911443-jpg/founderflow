import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, clearLocalSessionCookie, requireAuthContext } from '@/lib/auth/session';
import {
  deleteUserAccount,
  getStartupByUserId,
  getUserProfile,
  getUserSubscription,
  updateUserProfile,
  upsertStartupAndSeedRoadmap,
} from '@/lib/db/repository';

const settingsPatchSchema = z.object({
  fullName: z.string().min(1).max(120).optional(),
  notificationsEnabled: z.boolean().optional(),
  startup: z
    .object({
      name: z.string().min(1).max(120),
      websiteUrl: z.string().max(250).optional().default(''),
      description: z.string().max(1000).optional().default(''),
      category: z.string().min(1),
      stage: z.string().min(1),
      goals: z.array(z.string()),
      marketingExperience: z.string().min(1),
    })
    .optional(),
});

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [profile, startup, subscription] = await Promise.all([
      getUserProfile(ctx.userId),
      getStartupByUserId(ctx.userId),
      getUserSubscription(ctx.userId),
    ]);
    return NextResponse.json({ profile, startup, subscription });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load settings.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const body = await req.json();
    const parsed = settingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' }, { status: 400 });
    }

    const profile = await updateUserProfile(ctx.userId, {
      fullName: parsed.data.fullName,
      notificationsEnabled: parsed.data.notificationsEnabled,
    });

    let startup = await getStartupByUserId(ctx.userId);
    if (parsed.data.startup) {
      const res = await upsertStartupAndSeedRoadmap(ctx.userId, parsed.data.startup);
      startup = res.startup;
    }

    return NextResponse.json({ profile, startup });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to update settings.' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const ctx = await requireAuthContext();
    await deleteUserAccount(ctx.userId);
    await clearLocalSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete account.' }, { status: 500 });
  }
}
