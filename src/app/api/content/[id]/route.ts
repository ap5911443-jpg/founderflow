import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { deleteContentItem, updateContentItem } from '@/lib/db/repository';

const updateContentSchema = z.object({
  title: z.string().min(2).max(180).optional(),
  platform: z.enum(['x', 'linkedin', 'reddit', 'instagram', 'youtube', 'blog']).optional(),
  format: z.string().max(60).optional(),
  draft: z.string().max(5000).optional(),
  publishDate: z.string().nullable().optional(),
  status: z.enum(['idea', 'draft', 'scheduled', 'published']).optional(),
  campaign: z.string().max(120).optional(),
  performanceNotes: z.string().max(1000).optional(),
  impressions: z.number().int().min(0).optional(),
  clicks: z.number().int().min(0).optional(),
  conversions: z.number().int().min(0).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireAuthContext();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid update.' }, { status: 400 });
    }
    const item = await updateContentItem(ctx.userId, id, parsed.data);
    if (!item) {
      return NextResponse.json({ error: 'Content item not found.' }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to update content item.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireAuthContext();
    const { id } = await context.params;
    const deleted = await deleteContentItem(ctx.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: 'Content item not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete content item.' }, { status: 500 });
  }
}
