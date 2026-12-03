import { NextResponse } from 'next/server';
import { getAppUrl, isSupabaseConfigured } from '@/lib/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Google OAuth requires Supabase Auth configuration (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY with Google provider enabled). Use email/password in local mode.',
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${getAppUrl()}/api/auth/callback?next=/onboarding`,
    },
  });

  if (error || !data.url) {
    return NextResponse.json({ error: error?.message || 'Unable to start Google login.' }, { status: 400 });
  }

  return NextResponse.json({ url: data.url });
}
