import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createWebhookEndpoint, listWebhookEndpoints } from '@/modules/api/webhooks'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const endpoints = await listWebhookEndpoints(user.id)
  return NextResponse.json({ endpoints })
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { url, events } = await request.json()
  if (!url) return NextResponse.json({ error: 'URL is required' }, { status: 400 })

  const result = await createWebhookEndpoint(user.id, url, events || [])
  return NextResponse.json({ endpoint: result.endpoint, secret: result.secret })
}
