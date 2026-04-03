import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { validateCsrfToken } from '@/lib/security/csrf'
import { createVerificationToken, verifyToken } from '@/lib/verification-token'
import { sendEmail } from '@/lib/email/client'
import { VerificationEmail } from '@/lib/email/templates/verification'
import { config } from '@/product.config'
import React from 'react'

export async function POST(request: NextRequest) {
  const csrfToken = request.headers.get('x-csrf-token')
  if (!csrfToken || !validateCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 403 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { action } = body
  if (action !== 'delete' && action !== 'export' && action !== 'transfer') {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  // Rate limit: check for pending request in last 24h
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { data: existing } = await supabase
    .from('deletion_requests')
    .select('id')
    .eq('user_id', user.id)
    .eq('status', 'pending')
    .gte('requested_at', since)
    .single()

  if (existing) {
    return NextResponse.json({ error: 'A request is already pending. Check your email.' }, { status: 429 })
  }

  const token = createVerificationToken({ userId: user.id, action })

  if (process.env.PREVIEW_MODE === 'true') {
    return NextResponse.json({ token })
  }

  const verificationUrl = `https://${config.domain}/api/account/verify?token=${encodeURIComponent(token)}&action=${action}`

  await sendEmail({
    to: user.email!,
    subject: action === 'delete' ? `Confirm account deletion` : `Confirm data export`,
    react: React.createElement(VerificationEmail, { verificationUrl, action }),
  })

  return NextResponse.json({ sent: true })
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')
  const action = searchParams.get('action')

  if (!token || !action) {
    return NextResponse.json({ error: 'Missing token or action' }, { status: 400 })
  }

  const payload = verifyToken(token)
  if (!payload || payload.action !== action) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 })
  }

  return NextResponse.json({ valid: true, userId: payload.userId, action: payload.action })
}
