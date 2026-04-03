import { NextRequest, NextResponse } from 'next/server'
import { handleWebhook } from '@/lib/stripe/webhooks'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  try {
    const result = await handleWebhook(body, signature)
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook error'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
