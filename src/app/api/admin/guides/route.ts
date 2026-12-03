import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAdminContext } from '@/lib/auth/session';
import { adminCreateMarketingGuide } from '@/lib/db/admin-repository';

const guideSchema = z.object({
  slug: z.string().min(2).max(80),
  channelName: z.string().min(2).max(100),
  category: z.string().min(2).max(80),
  overview: z.string().min(10).max(800),
  whoShouldUse: z.string().min(5).max(500),
  whyItWorks: z.string().min(5).max(500),
  steps: z.array(z.string()).min(1),
  estimatedCost: z.string().min(1).max(80),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  tierRequired: z.enum(['starter', 'pro']).default('starter'),
});

export async function POST(req: Request) {
  try {
    await requireAdminContext();
    const body = await req.json();
    const parsed = guideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid guide payload.' },
        { status: 400 }
      );
    }
    const guide = await adminCreateMarketingGuide({
      ...parsed.data,
      examples: [],
      templates: [],
      recommendedTools: [],
      usefulLinks: [],
      commonMistakes: [],
      performanceMetrics: [],
    });
    return NextResponse.json({ guide }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to create marketing guide.' }, { status: 500 });
  }
}
