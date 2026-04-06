import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "./lib/auth";

/**
 * Global authentication middleware for Next.js 16+
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Allow public routes/assets
  if (
    pathname.includes('.') || // Static files (.js, .css, .png, etc)
    pathname.startsWith('/_next') || // Internal Next.js
    pathname === '/login' // The login page itself
  ) {
    return NextResponse.next();
  }

  // 2. Check for session cookie
  const session = request.cookies.get("session")?.value;

  if (!session) {
    // No session: redirect to login
    const loginUrl = new URL("/login", request.nextUrl.origin);
    return NextResponse.redirect(loginUrl);
  }

  try {
    // 3. Verify session
    await decrypt(session);
    return NextResponse.next();
  } catch (error) {
    // Invalid session: redirect to login
    const loginUrl = new URL("/login", request.nextUrl.origin);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
