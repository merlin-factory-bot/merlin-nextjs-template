import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteWebhookEndpoint } from '@/modules/api/webhooks'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ endpointId: string }> }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { endpointId } = await params
  await deleteWebhookEndpoint(user.id, endpointId)
  return NextResponse.json({ success: true })
}
