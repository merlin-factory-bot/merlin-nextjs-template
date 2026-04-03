import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { checkRateLimit, buildRateLimitHeaders } from '@/lib/security/rate-limiter'
import { generateCsrfToken } from '@/lib/security/csrf'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // API rate limiting for all /api/* routes (except webhook — Stripe needs unrestricted access)
  if (pathname.startsWith('/api/') && !pathname.startsWith('/api/webhook') && !pathname.startsWith('/api/health')) {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

    // Determine rate limit based on endpoint type
    const isAuthEndpoint = pathname.includes('/auth') || pathname.includes('/login') || pathname.includes('/signup') || pathname.includes('/reset')
    const maxRequests = isAuthEndpoint ? 10 : 60
    const windowMinutes = 1

    const rateLimit = await checkRateLimit(ip, pathname, maxRequests, windowMinutes)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: buildRateLimitHeaders(rateLimit) }
      )
    }
  }

  // Auth session management for protected routes
  const response = await updateSession(request)

  // Set CSRF token cookie on page requests (not API calls)
  if (!pathname.startsWith('/api/') && !request.cookies.get('csrf-token')) {
    const token = generateCsrfToken()
    response.cookies.set('csrf-token', token, {
      httpOnly: false, // Must be readable by client JS
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })
  }

  // Cache-Control for Cloudflare: serve stale content during origin outages
  if (!pathname.startsWith('/api/')) {
    response.headers.set(
      'Cache-Control',
      'public, s-maxage=60, stale-while-revalidate=300'
    )
  }

  return response
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/settings/:path*',
    '/onboarding/:path*',
    '/login',
    '/privacy/:path*',
    '/terms',
    '/account-deleted',
    '/account-locked',
    '/api/:path*',
  ],
}
