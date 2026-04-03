import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { validateCsrfToken } from '@/lib/security/csrf'
import { verifyToken } from '@/lib/verification-token'
import { sendEmail } from '@/lib/email/client'
import { AccountDeletedEmail } from '@/lib/email/templates/account-deleted'
import Stripe from 'stripe'
import React from 'react'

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

  const isPreview = process.env.PREVIEW_MODE === 'true'

  if (!isPreview) {
    const body = await request.json()
    const { token } = body
    if (!token) return NextResponse.json({ error: 'Verification token required' }, { status: 400 })

    const payload = verifyToken(token)
    if (!payload || payload.action !== 'delete' || payload.userId !== user.id) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 })
    }
  }

  const userEmail = user.email!
  const userId = user.id

  // Get Stripe customer
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id, stripe_subscription_id')
    .eq('user_id', userId)
    .single()

  let stripeDeleted = false
  let stripeError: string | null = null

  if (subscription?.stripe_customer_id) {
    const stripe = getStripe()
    try {
      if (subscription.stripe_subscription_id) {
        await stripe.subscriptions.cancel(subscription.stripe_subscription_id)
      }
      try {
        await stripe.customers.del(subscription.stripe_customer_id)
        stripeDeleted = true
      } catch (err) {
        stripeError = err instanceof Error ? err.message : 'Failed to delete Stripe customer'
        console.error('[delete] Stripe customer deletion failed:', stripeError)
        stripeDeleted = false
      }
    } catch (err) {
      stripeError = err instanceof Error ? err.message : 'Failed to cancel Stripe subscription'
      console.error('[delete] Stripe subscription cancellation failed:', stripeError)
    }
  } else {
    stripeDeleted = true
  }

  // Record deletion request
  await supabase.from('deletion_requests').insert({
    user_id: userId,
    status: 'completed',
    confirmed_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
    stripe_deleted: stripeDeleted,
    jitsu_suppressed: false,
    ...(stripeError && { error_log: stripeError }),
  })

  // Delete auth user (cascades profiles, subscriptions, consent_records)
  const adminClient = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId)
  if (deleteError) {
    console.error('[delete] Failed to delete user:', deleteError)
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
  }

  // Send confirmation email
  try {
    await sendEmail({
      to: userEmail,
      subject: 'Your account has been deleted',
      react: React.createElement(AccountDeletedEmail),
    })
  } catch (err) {
    console.error('[delete] Failed to send confirmation email:', err)
  }

  return NextResponse.json({ deleted: true })
}
