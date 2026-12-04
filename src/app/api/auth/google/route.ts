import { NextResponse } from 'next/server';
import { getAppUrl, isSupabaseConfigured } from '@/lib/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Google OAuth requires Supabase Auth configuration (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY with Google provider enabled).',
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 500 });
  }

  const requestOrigin = req.headers.get('origin') || new URL(req.url).origin || getAppUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${requestOrigin}/api/auth/callback`,
    },
  });

  if (error || !data.url) {
    const rawMsg = error?.message || 'Unable to start Google login.';
    const friendlyMsg = rawMsg.toLowerCase().includes('provider')
      ? 'Google sign-in is disabled in your Supabase project. Enable Google under Supabase → Authentication → Providers → Google.'
      : rawMsg;
    return NextResponse.json({ error: friendlyMsg }, { status: 400 });
  }

  return NextResponse.json({ url: data.url });
}
