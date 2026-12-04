import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { captureServerEvent } from '@/lib/analytics/posthog-server';
import { sendWelcomeEmail } from '@/lib/email/mailer';
import { getUserProfile, upsertStartupAndSeedRoadmap } from '@/lib/db/repository';

const onboardingSchema = z.object({
  name: z.string().min(1, 'SaaS name is required.').max(120),
  websiteUrl: z.string().max(250).optional().default(''),
  description: z.string().min(5, 'Please provide a brief description of your SaaS.').max(1000),
  category: z.string().min(1),
  stage: z.string().min(1),
  goals: z.array(z.string()).min(1, 'Select at least one growth goal.'),
  marketingExperience: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const ctx = await requireAuthContext();
    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid onboarding details.' },
        { status: 400 }
      );
    }

    const result = await upsertStartupAndSeedRoadmap(ctx.userId, {
      name: parsed.data.name,
      websiteUrl: parsed.data.websiteUrl || '',
      description: parsed.data.description,
      category: parsed.data.category,
      stage: parsed.data.stage,
      goals: parsed.data.goals,
      marketingExperience: parsed.data.marketingExperience,
    });

    const profile = await getUserProfile(ctx.userId);
    await Promise.allSettled([
      captureServerEvent({
        distinctId: ctx.userId,
        event: 'startup_profile_saved',
        properties: {
          category: parsed.data.category,
          stage: parsed.data.stage,
          goals_count: parsed.data.goals.length,
          seeded_tasks: result.seededTasksCount,
        },
      }),
      profile?.notificationsEnabled !== false && profile?.email
        ? sendWelcomeEmail({
            userId: ctx.userId,
            to: profile.email,
            fullName: profile.fullName,
          })
        : Promise.resolve({ sent: false }),
    ]);

    return NextResponse.json({
      startup: result.startup,
      seededTasksCount: result.seededTasksCount,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to save onboarding.' }, { status: 500 });
  }
}
