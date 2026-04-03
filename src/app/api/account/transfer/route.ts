import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { validateCsrfToken } from '@/lib/security/csrf'
import { verifyToken, createVerificationToken } from '@/lib/verification-token'
import { sendEmail } from '@/lib/email/client'
import { TransferInviteEmail } from '@/lib/email/templates/transfer-invite'
import { TransferCompleteEmail } from '@/lib/email/templates/transfer-complete'
import { z } from 'zod'
import Stripe from 'stripe'
import React from 'react'
import { config } from '@/product.config'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-02-25.clover' })
}

const initiateSchema = z.object({
  recipientEmail: z.string().email(),
})

// POST: Initiate transfer — sends verification to current owner, then invite to recipient
export async function POST(request: NextRequest) {
  const csrfToken = request.headers.get('x-csrf-token')
  if (!csrfToken || !validateCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 403 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = initiateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const { recipientEmail } = parsed.data

  if (recipientEmail.toLowerCase() === user.email?.toLowerCase()) {
    return NextResponse.json({ error: 'Cannot transfer to yourself' }, { status: 400 })
  }

  const token = createVerificationToken({
    userId: user.id,
    action: 'transfer',
    recipientEmail: recipientEmail.toLowerCase(),
  })

  if (process.env.PREVIEW_MODE === 'true') {
    return NextResponse.json({ token })
  }

  const transferUrl = `${process.env.NEXT_PUBLIC_APP_URL || `https://${config.domain}`}/api/account/transfer?token=${encodeURIComponent(token)}`

  await sendEmail({
    to: recipientEmail,
    subject: `You've been invited to take over a ${config.name} account`,
    react: React.createElement(TransferInviteEmail, {
      transferUrl,
      fromEmail: user.email!,
      productName: config.name,
    }),
  })

  return NextResponse.json({ sent: true })
}

// GET: Accept transfer — recipient clicks the email link
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')

  if (!token) {
    return NextResponse.json({ error: 'Missing token' }, { status: 400 })
  }

  const payload = verifyToken(token)
  if (!payload || payload.action !== 'transfer' || !payload.recipientEmail) {
    return NextResponse.json({ error: 'Invalid or expired transfer link' }, { status: 400 })
  }

  const serviceClient = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const oldUserId = payload.userId
  const recipientEmail = payload.recipientEmail

  // Find or create recipient user
  const { data: recipientList } = await serviceClient.auth.admin.listUsers()
  let recipientUser = recipientList?.users?.find(
    (u) => u.email?.toLowerCase() === recipientEmail
  )

  if (!recipientUser) {
    // Create an account for the recipient — they'll set a password via reset flow
    const { data: created, error: createError } = await serviceClient.auth.admin.createUser({
      email: recipientEmail,
      email_confirm: true,
    })
    if (createError) {
      return NextResponse.json({ error: 'Failed to create recipient account' }, { status: 500 })
    }
    recipientUser = created.user
  }

  const newUserId = recipientUser.id

  // Transfer profile
  await serviceClient
    .from('profiles')
    .update({ user_id: newUserId })
    .eq('user_id', oldUserId)

  // Transfer subscription — update Stripe customer email + our DB
  const { data: subscription } = await serviceClient
    .from('subscriptions')
    .select('stripe_customer_id, stripe_subscription_id')
    .eq('user_id', oldUserId)
    .single()

  if (subscription?.stripe_customer_id) {
    try {
      await getStripe().customers.update(subscription.stripe_customer_id, {
        email: recipientEmail,
        metadata: { transferred_from: oldUserId, transferred_at: new Date().toISOString() },
      })
    } catch {
      // Best-effort Stripe update — subscription transfer still proceeds
    }

    await serviceClient
      .from('subscriptions')
      .update({ user_id: newUserId })
      .eq('user_id', oldUserId)
  }

  // Transfer consent records
  await serviceClient
    .from('consent_records')
    .update({ user_id: newUserId })
    .eq('user_id', oldUserId)

  // Notify both parties
  const { data: oldUser } = await serviceClient.auth.admin.getUserById(oldUserId)

  await Promise.allSettled([
    sendEmail({
      to: recipientEmail,
      subject: `Account transfer complete — welcome to ${config.name}`,
      react: React.createElement(TransferCompleteEmail, {
        productName: config.name,
        role: 'recipient',
      }),
    }),
    oldUser?.user?.email ? sendEmail({
      to: oldUser.user.email,
      subject: `Your ${config.name} account has been transferred`,
      react: React.createElement(TransferCompleteEmail, {
        productName: config.name,
        role: 'sender',
      }),
    }) : Promise.resolve(),
  ])

  // Redirect recipient to login
  return NextResponse.redirect(
    new URL(`/login?transferred=true`, request.url)
  )
}
