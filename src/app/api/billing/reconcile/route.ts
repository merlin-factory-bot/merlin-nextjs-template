import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-02-25.clover',
  })
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function GET(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: 'Payments not configured' }, { status: 503 })
  }

  // Auth: require CRON_SECRET (set in product env vars during deploy)
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Skip in preview mode
  if (process.env.PREVIEW_MODE === 'true') {
    return NextResponse.json({ skipped: true, reason: 'preview_mode' })
  }

  const stripe = getStripe()
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: subscriptions, error } = await supabase
    .from('subscriptions')
    .select('stripe_subscription_id, status, price_id, current_period_end, trial_end, paused_at')
    .not('status', 'eq', 'canceled')

  if (error || !subscriptions) {
    return NextResponse.json({ error: 'Failed to fetch subscriptions' }, { status: 500 })
  }

  let checked = 0
  let corrected = 0
  const errors: string[] = []

  for (const sub of subscriptions) {
    if (!sub.stripe_subscription_id) continue

    try {
      const stripeSub = await stripe.subscriptions.retrieve(sub.stripe_subscription_id)
      const raw = stripeSub as unknown as Record<string, unknown>

      const stripeStatus = raw['pause_collection'] ? 'paused' : stripeSub.status
      const stripePeriodEnd = typeof raw['current_period_end'] === 'number'
        ? new Date((raw['current_period_end'] as number) * 1000).toISOString()
        : null
      const stripeTrialEnd = typeof raw['trial_end'] === 'number'
        ? new Date((raw['trial_end'] as number) * 1000).toISOString()
        : null

      const updates: Record<string, unknown> = {}

      if (sub.status !== stripeStatus) updates.status = stripeStatus
      if (sub.price_id !== stripeSub.items.data[0]?.price.id) {
        updates.price_id = stripeSub.items.data[0]?.price.id
      }
      if (stripePeriodEnd && sub.current_period_end !== stripePeriodEnd) {
        updates.current_period_end = stripePeriodEnd
      }
      if (stripeTrialEnd !== sub.trial_end) updates.trial_end = stripeTrialEnd
      if (stripeStatus === 'paused' && !sub.paused_at) {
        updates.paused_at = new Date().toISOString()
      }
      if (stripeStatus !== 'paused' && sub.paused_at) {
        updates.paused_at = null
      }

      if (Object.keys(updates).length > 0) {
        await supabase
          .from('subscriptions')
          .update(updates)
          .eq('stripe_subscription_id', sub.stripe_subscription_id)
        corrected++
      }

      checked++
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      errors.push(`${sub.stripe_subscription_id}: ${message}`)
    }

    // Rate limit: 10 req/s (sleep after every 10th check)
    if (checked > 0 && checked % 10 === 0) await sleep(1000)
  }

  return NextResponse.json({ checked, corrected, errors: errors.length > 0 ? errors : undefined })
}
