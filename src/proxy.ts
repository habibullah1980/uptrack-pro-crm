import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = request.nextUrl;

  const isProtectedRoute = pathname.startsWith('/dashboard') || 
                           pathname.startsWith('/sales') || 
                           pathname.startsWith('/team') || 
                           pathname.startsWith('/analytics') || 
                           pathname.startsWith('/targets') || 
                           pathname.startsWith('/reports') || 
                           pathname.startsWith('/notifications') || 
                           pathname.startsWith('/settings') ||
                           pathname.startsWith('/chat') ||
                           pathname.startsWith('/ai');

  const isPublicRoute = pathname === '/login' || 
                        pathname === '/register' || 
                        pathname === '/forgot-password';

  // Check if Supabase env variables are valid (not placeholders)
  const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && 
                      process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' && 
                      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && 
                      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder_anon_key';

  let isAuthenticated = false;

  if (hasSupabase) {
    try {
      let response = NextResponse.next({
        request: {
          headers: request.headers,
        },
      });

      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value }) =>
                request.cookies.set(name, value)
              );
              response = NextResponse.next({
                request,
              });
              cookiesToSet.forEach(({ name, value, options }) =>
                response.cookies.set(name, value, options)
              );
            },
          },
        }
      );

      const { data: { user } } = await supabase.auth.getUser();
      isAuthenticated = !!user;

      if (isProtectedRoute && !isAuthenticated) {
        url.pathname = '/login';
        return NextResponse.redirect(url);
      }

      if (isPublicRoute && isAuthenticated) {
        url.pathname = '/dashboard';
        return NextResponse.redirect(url);
      }

      return response;
    } catch (e) {
      console.error('Supabase proxy error, falling back to local cookies:', e);
    }
  }

  // Fallback to cookie-based authentication for local development
  const sessionCookie = request.cookies.get('uptrack_session');
  isAuthenticated = !!sessionCookie;

  if (isProtectedRoute && !isAuthenticated) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (isPublicRoute && isAuthenticated) {
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all routes except static assets
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
