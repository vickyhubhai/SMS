import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-super-secret-jwt-key-min-32-chars'
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Exclude static files, Next.js internals, and public API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.match(/\.(png|jpg|jpeg|gif|svg)$/)
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth_token')?.value;

  // Verify the JWT if it exists
  let payload: any = null;
  if (token) {
    try {
      const verified = await jwtVerify(token, JWT_SECRET);
      payload = verified.payload;
    } catch (err) {
      // Invalid token
      payload = null;
    }
  }

  const isAuthenticated = !!payload;
  const userRole = payload?.role;

  // Handle protected dashboard routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/teacher') || pathname.startsWith('/student') || pathname === '/change-password') {
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (pathname === '/change-password') {
      if (!payload.mustChangePassword) {
        return NextResponse.redirect(new URL(`/${userRole}`, request.url));
      }
      return NextResponse.next();
    } else {
      if (payload.mustChangePassword) {
        return NextResponse.redirect(new URL('/change-password', request.url));
      }
    }

    // Role-Based Access Control
    if (pathname.startsWith('/admin') && userRole !== 'admin') {
      return NextResponse.redirect(new URL(`/${userRole}`, request.url));
    }
    if (pathname.startsWith('/teacher') && userRole !== 'teacher') {
      return NextResponse.redirect(new URL(`/${userRole}`, request.url));
    }
    if (pathname.startsWith('/student') && userRole !== 'student') {
      return NextResponse.redirect(new URL(`/${userRole}`, request.url));
    }
  }

  // Handle login route when already authenticated
  if (pathname === '/login' && isAuthenticated) {
    if (payload.mustChangePassword) {
      return NextResponse.redirect(new URL('/change-password', request.url));
    }
    return NextResponse.redirect(new URL(`/${userRole}`, request.url));
  }

  return NextResponse.next();
}

// Ensure middleware runs only on relevant paths
export const config = {
  matcher: [
    '/admin/:path*',
    '/teacher/:path*',
    '/student/:path*',
    '/change-password',
    '/login',
  ],
};
