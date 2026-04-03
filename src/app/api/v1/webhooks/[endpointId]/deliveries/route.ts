import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { listWebhookDeliveries, verifyEndpointOwnership } from '@/modules/api/webhooks'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ endpointId: string }> }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { endpointId } = await params

  const owned = await verifyEndpointOwnership(user.id, endpointId)
  if (!owned) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const deliveries = await listWebhookDeliveries(endpointId)
  return NextResponse.json({ deliveries })
}
