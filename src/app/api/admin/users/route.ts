import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthError, requireAdminContext } from '@/lib/auth/session';
import { adminUpdateUserRole } from '@/lib/db/admin-repository';

const roleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['founder', 'admin']),
});

export async function PATCH(req: Request) {
  try {
    await requireAdminContext();
    const body = await req.json();
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid user role update.' }, { status: 400 });
    }
    await adminUpdateUserRole(parsed.data.userId, parsed.data.role);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to update user role.' }, { status: 500 });
  }
}
