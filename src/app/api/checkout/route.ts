import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createCheckoutSession } from '@/lib/stripe/client'
import { config } from '@/product.config'
import { checkRateLimit, buildRateLimitHeaders } from '@/lib/security/rate-limiter'
import { validateCsrfToken } from '@/lib/security/csrf'

const checkoutSchema = z.object({
  priceId: z.string().min(1),
})

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: 'Payments not configured' }, { status: 503 })
  }

  // CSRF validation
  const csrfToken = request.headers.get('x-csrf-token')
  if (!csrfToken || !validateCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 403 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit: per-user (3 attempts / 15 min)
  const userRateLimit = await checkRateLimit(user.id, '/api/checkout', 3, 15)
  if (!userRateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many checkout attempts. Please try again later.' },
      { status: 429, headers: buildRateLimitHeaders(userRateLimit) }
    )
  }

  // Rate limit: per-IP (5 attempts / 15 min)
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const ipRateLimit = await checkRateLimit(ip, '/api/checkout', 5, 15)
  if (!ipRateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many checkout attempts from this location. Please try again later.' },
      { status: 429, headers: buildRateLimitHeaders(ipRateLimit) }
    )
  }

  // Email verification gate: OAuth users pass automatically,
  // email/password users must verify their email first
  const provider = user.app_metadata?.provider
  const emailConfirmed = user.email_confirmed_at != null
  if (provider === 'email' && !emailConfirmed) {
    return NextResponse.json(
      { error: 'Please verify your email address before subscribing.' },
      { status: 403 }
    )
  }

  const body = await request.json()
  const parsed = checkoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten().fieldErrors }, { status: 400 })
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin

  const session = await createCheckoutSession({
    userId: user.id,
    email: user.email!,
    priceId: parsed.data.priceId,
    successUrl: `${siteUrl}/dashboard`,
    cancelUrl: `${siteUrl}/settings`,
    trialDays: config.pricing.trialDays,
  })

  return NextResponse.json({ url: session.url })
}
