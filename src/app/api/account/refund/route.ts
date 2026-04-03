import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { validateCsrfToken } from '@/lib/security/csrf'
import Stripe from 'stripe'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-02-25.clover' })
}

export async function POST(request: NextRequest) {
  const csrfToken = request.headers.get('x-csrf-token')
  if (!csrfToken || !validateCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 403 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Per-user rate limit: 1 refund per 24h
  const { data: limitOk, error: limitError } = await supabase.rpc('check_rate_limit', {
    p_identifier: user.id,
    p_endpoint: '/api/account/refund',
    p_max_requests: 1,
    p_window_minutes: 1440,
  })
  if (limitError || !limitOk) {
    return NextResponse.json({ error: 'Refund already requested in the last 24 hours.' }, { status: 429 })
  }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id, stripe_subscription_id, status')
    .eq('user_id', user.id)
    .in('status', ['active', 'trialing'])
    .single()

  if (!subscription?.stripe_customer_id) {
    return NextResponse.json({ error: 'No active subscription found.' }, { status: 400 })
  }

  const stripe = getStripe()

  // Get latest invoice
  const invoices = await stripe.invoices.list({
    customer: subscription.stripe_customer_id,
    limit: 1,
  })

  const invoice = invoices.data[0]
  if (!invoice?.charge) {
    return NextResponse.json({ error: 'No charge found to refund.' }, { status: 400 })
  }

  const chargeId = typeof invoice.charge === 'string' ? invoice.charge : invoice.charge.id

  await stripe.refunds.create({ charge: chargeId })

  if (subscription.stripe_subscription_id) {
    await stripe.subscriptions.cancel(subscription.stripe_subscription_id)
  }

  await supabase
    .from('subscriptions')
    .update({ status: 'canceled' })
    .eq('user_id', user.id)

  return NextResponse.json({ refunded: true })
}
