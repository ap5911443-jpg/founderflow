import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { exportUserWorkspaceData } from '@/lib/db/repository';

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const payload = await exportUserWorkspaceData(ctx.userId);
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="founderflow-export-${ctx.userId.slice(0, 8)}.json"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to export data.' }, { status: 500 });
  }
}
