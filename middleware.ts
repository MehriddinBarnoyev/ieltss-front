import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the request is for admin routes (except login page)
  if (pathname.startsWith("/admin") && pathname !== "/admin") {
    const token = request.cookies.get("auth_token")?.value

    if (!token) {
      // Redirect to admin login if no token
      return NextResponse.redirect(new URL("/admin", request.url))
    }

    // TODO: Add token validation here if needed
    // For now, we trust the token exists
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*"],
}
