import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { deleteCrmLead, updateCrmLead } from '@/lib/db/repository';

const updateLeadSchema = z.object({
  name: z.string().min(1).max(140).optional(),
  company: z.string().max(140).optional(),
  website: z.string().max(250).optional(),
  contactSource: z.string().max(80).optional(),
  email: z.string().max(180).optional(),
  socialProfile: z.string().max(200).optional(),
  contactDate: z.string().nullable().optional(),
  followUpDate: z.string().nullable().optional(),
  status: z.enum(['lead', 'contacted', 'replied', 'demo_booked', 'converted', 'lost']).optional(),
  demoBooked: z.boolean().optional(),
  converted: z.boolean().optional(),
  revenueCents: z.number().int().min(0).optional(),
  notes: z.string().max(2000).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireAuthContext();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid lead update.' }, { status: 400 });
    }
    const lead = await updateCrmLead(ctx.userId, id, parsed.data);
    if (!lead) {
      return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    }
    return NextResponse.json({ lead });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to update lead.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireAuthContext();
    const { id } = await context.params;
    const deleted = await deleteCrmLead(ctx.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to delete lead.' }, { status: 500 });
  }
}
