import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAdminContext } from '@/lib/auth/session';
import { adminCreateResource, adminDeleteResource } from '@/lib/db/admin-repository';

const resourceSchema = z.object({
  title: z.string().min(2).max(150),
  description: z.string().min(5).max(500),
  category: z.string().min(2).max(80),
  url: z.string().min(1).max(300),
  resourceType: z.string().min(2).max(60).default('Template'),
  tierRequired: z.enum(['starter', 'pro']).default('starter'),
});

export async function POST(req: Request) {
  try {
    await requireAdminContext();
    const body = await req.json();
    const parsed = resourceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid resource data.' },
        { status: 400 }
      );
    }
    const resource = await adminCreateResource(parsed.data);
    return NextResponse.json({ resource }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to create resource.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdminContext();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing resource id.' }, { status: 400 });
    await adminDeleteResource(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete resource.' }, { status: 500 });
  }
}
