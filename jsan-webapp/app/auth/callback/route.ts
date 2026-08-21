import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

function safeNextPath(raw: string | null): string {
  if (!raw) return '/dashboard';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/dashboard';
  return raw;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNextPath(searchParams.get('next'));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  if (next === '/reset-password') {
    return NextResponse.redirect(`${origin}/forgot-password?error=reset_link_failed`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
