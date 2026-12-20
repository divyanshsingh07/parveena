import { customerCookieOptions, supabaseConfig, supabaseCookieOptions } from '@/lib/supabase-config';
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  const connection = supabaseConfig();
  let response = NextResponse.next({ request });
  if (!connection) return response;

  const client = createServerClient(connection.url, connection.key, {
    cookieOptions: request.nextUrl.pathname.startsWith('/account') ? customerCookieOptions : supabaseCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (updates) => {
        for (const { name, value } of updates) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of updates) response.cookies.set(name, value, options);
      },
    },
  });
  await client.auth.getClaims();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

// The PDF route handles its own session and size checks without Proxy buffering.
export const config = { matcher: ['/admin', '/admin/((?!catalogue/[^/]+/pdf/?$).*)', '/account/:path*'] };
