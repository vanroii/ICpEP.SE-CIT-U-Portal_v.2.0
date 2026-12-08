import { NextResponse, type NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next') || '/app/home';
  if (code) {
    const { error } = await supabaseServer().auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL('/login?error=' + encodeURIComponent('That link is invalid or has expired.'), url.origin));
  }
  return NextResponse.redirect(new URL(next.startsWith('/') ? next : '/app/home', url.origin));
}
