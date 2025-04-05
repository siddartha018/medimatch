import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
// import { getUserRole } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  try {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    const pathname = request.nextUrl.pathname;

    // Public routes that don't require authentication
    const publicRoutes = [
      '/',
      '/auth/login',
      '/auth/register',
      '/auth/forgot-password',
      '/auth/callback',
      '/medicines',
    ];

    // Check if the current route is public
    const isPublicRoute = publicRoutes.some(route => pathname === route);

    // If user is not authenticated and trying to access a protected route
    if (!session && !isPublicRoute) {
      const redirectUrl = new URL('/auth/login', request.url);
      redirectUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // If user is authenticated and trying to access auth routes
    if (session && (pathname.startsWith('/auth/') && pathname !== '/auth/callback')) {
      return NextResponse.redirect(new URL('/medicines', request.url));
    }

    // Role-based access control
    // if (session) {
    //   const { data: { user } } = await supabase.auth.getUser();
      
    //   if (user) {
    //     const userRole = await getUserRole(user.id);
        
    //     // Doctor-only routes
    //     if ((pathname.startsWith('/dashboard/doctor') || pathname.startsWith('/add-medicine')) && userRole !== 'DOCTOR') {
    //       return NextResponse.redirect(new URL('/medicines', request.url));
    //     }

    //     // Admin-only routes
    //     if (pathname.startsWith('/dashboard/admin') && userRole !== 'ADMIN') {
    //       return NextResponse.redirect(new URL('/medicines', request.url));
    //     }
    //   }
    // }

    return response;
  } catch (error) {
    console.error('Middleware error:', error);
    return response;
  }
}

// Specify which routes this middleware should run for
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}; 