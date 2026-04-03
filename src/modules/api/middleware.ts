import { NextRequest, NextResponse } from 'next/server'
import { validateApiKey } from './keys'
import { checkRateLimit, buildRateLimitHeaders } from '@/lib/security/rate-limiter'

const API_VERSION = '2024-01-01'

export async function withApiAuth(
  request: NextRequest,
  handler: (req: NextRequest, userId: string) => Promise<NextResponse>
): Promise<NextResponse> {
  // Extract API key from Authorization header
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json(
      { error: 'Missing or invalid Authorization header' },
      { status: 401 }
    )
  }

  const rawKey = authHeader.slice(7)
  const { valid, userId, keyId } = await validateApiKey(rawKey)

  if (!valid || !userId) {
    return NextResponse.json(
      { error: 'Invalid API key' },
      { status: 401 }
    )
  }

  // Rate limiting per API key
  const rateLimitResult = await checkRateLimit(
    keyId ?? userId,
    request.nextUrl.pathname,
    1000, // requests per window
    60    // 60-minute window
  )

  const rateLimitHeaders = buildRateLimitHeaders(rateLimitResult)

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      {
        status: 429,
        headers: {
          ...rateLimitHeaders,
          'X-API-Version': API_VERSION,
        },
      }
    )
  }

  const response = await handler(request, userId)

  // Add standard headers to all API responses
  const headers = new Headers(response.headers)
  headers.set('X-API-Version', API_VERSION)
  Object.entries(rateLimitHeaders).forEach(([k, v]) => headers.set(k, v))

  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
