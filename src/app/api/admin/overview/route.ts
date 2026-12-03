import { NextResponse } from 'next/server';
import { AuthError, requireAdminContext } from '@/lib/auth/session';
import { getAdminOverview } from '@/lib/db/admin-repository';
import {
  listLaunchPlatforms,
  listMarketingGuides,
  listResources,
} from '@/lib/db/repository';

export async function GET() {
  try {
    await requireAdminContext();
    const [overview, platforms, guides, resources] = await Promise.all([
      getAdminOverview(),
      listLaunchPlatforms(),
      listMarketingGuides(),
      listResources(),
    ]);

    return NextResponse.json({
      ...overview,
      platforms,
      guides,
      resources,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load admin overview.' }, { status: 500 });
  }
}
