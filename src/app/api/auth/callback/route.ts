import { NextResponse } from 'next/server';
import { getAppUrl, isSupabaseConfigured } from '@/lib/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  const requestUrl = new URL(req.url);
  const origin = requestUrl.origin || getAppUrl();
  const code = requestUrl.searchParams.get('code');
  const nextParam = requestUrl.searchParams.get('next');
  const oauthError =
    requestUrl.searchParams.get('error_description') ||
    requestUrl.searchParams.get('error');

  if (oauthError) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(oauthError)}`
    );
  }

  if (isSupabaseConfigured() && code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return NextResponse.redirect(
          `${origin}/login?error=${encodeURIComponent(error.message)}`
        );
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_completed')
          .eq('id', data.user.id)
          .maybeSingle();

        const defaultNext = profile?.onboarding_completed ? '/dashboard' : '/onboarding';
        const target =
          nextParam && nextParam.startsWith('/') ? nextParam : defaultNext;
        return NextResponse.redirect(`${origin}${target}`);
      }
    }
  }

  const fallback =
    nextParam && nextParam.startsWith('/') ? nextParam : '/dashboard';
  return NextResponse.redirect(`${origin}${fallback}`);
}
