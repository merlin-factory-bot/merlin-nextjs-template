import { createClient } from '@supabase/supabase-js'
import { createHmac, randomBytes } from 'crypto'

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export interface WebhookEndpoint {
  id: string
  url: string
  events: string[]
  active: boolean
  consecutive_failures: number
  created_at: string
}

export interface WebhookDelivery {
  id: string
  event_type: string
  status: number | null
  attempts: number
  last_attempt_at: string | null
  created_at: string
}

export interface CreateEndpointResult {
  endpoint: WebhookEndpoint
  secret: string
}

export async function createWebhookEndpoint(
  userId: string,
  url: string,
  events: string[]
): Promise<CreateEndpointResult> {
  const secret = `whsec_${randomBytes(24).toString('base64url')}`

  const supabase = getServiceClient()
  const { data, error } = await supabase
    .from('webhook_endpoints')
    .insert({
      user_id: userId,
      url,
      events,
      signing_secret: secret,
    })
    .select('id, url, events, active, consecutive_failures, created_at')
    .single()

  if (error) throw error
  return { endpoint: data, secret }
}

export async function listWebhookEndpoints(userId: string): Promise<WebhookEndpoint[]> {
  const supabase = getServiceClient()
  const { data, error } = await supabase
    .from('webhook_endpoints')
    .select('id, url, events, active, consecutive_failures, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function deleteWebhookEndpoint(userId: string, endpointId: string): Promise<void> {
  const supabase = getServiceClient()
  const { error } = await supabase
    .from('webhook_endpoints')
    .delete()
    .eq('id', endpointId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function verifyEndpointOwnership(userId: string, endpointId: string): Promise<boolean> {
  const supabase = getServiceClient()
  const { data } = await supabase
    .from('webhook_endpoints')
    .select('id')
    .eq('id', endpointId)
    .eq('user_id', userId)
    .single()

  return !!data
}

export async function listWebhookDeliveries(endpointId: string, limit = 100): Promise<WebhookDelivery[]> {
  const supabase = getServiceClient()
  const { data, error } = await supabase
    .from('webhook_deliveries')
    .select('id, event_type, status, attempts, last_attempt_at, created_at')
    .eq('endpoint_id', endpointId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

function signPayload(payload: string, secret: string): string {
  const timestamp = Math.floor(Date.now() / 1000)
  const signedPayload = `${timestamp}.${payload}`
  const signature = createHmac('sha256', secret)
    .update(signedPayload)
    .digest('hex')
  return `t=${timestamp},v1=${signature}`
}

const MAX_ATTEMPTS = 3
const MAX_CONSECUTIVE_FAILURES = 10

/**
 * Attempt a single webhook delivery. Serverless-safe — no blocking retries.
 * Creates a delivery record, attempts once, records the outcome.
 * Failed deliveries are retried by `retryPendingDeliveries()` via /api/cron/webhooks.
 */
export async function deliverWebhook(
  endpointId: string,
  eventType: string,
  payload: object,
  secret: string
): Promise<void> {
  const supabase = getServiceClient()
  const payloadStr = JSON.stringify(payload)
  const signature = signPayload(payloadStr, secret)

  // Create delivery record
  const { data: delivery, error: insertError } = await supabase
    .from('webhook_deliveries')
    .insert({
      endpoint_id: endpointId,
      event_type: eventType,
      payload,
    })
    .select('id')
    .single()

  if (insertError || !delivery) {
    throw new Error(`Failed to create webhook delivery record: ${insertError?.message ?? 'no data returned'}`)
  }

  const { data: endpoint } = await supabase
    .from('webhook_endpoints')
    .select('active, url')
    .eq('id', endpointId)
    .single()

  if (!endpoint?.active) return

  await attemptDelivery(supabase, delivery.id, endpointId, endpoint.url, payloadStr, signature, eventType)
}

async function attemptDelivery(
  supabase: ReturnType<typeof getServiceClient>,
  deliveryId: string,
  endpointId: string,
  url: string,
  payloadStr: string,
  signature: string,
  eventType: string
): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Webhook-Event': eventType,
      },
      body: payloadStr,
      signal: AbortSignal.timeout(10_000),
    })

    // Atomic increment via RPC — no race condition
    await supabase.rpc('record_delivery_attempt', {
      p_delivery_id: deliveryId,
      p_status: response.status,
    })

    if (response.ok) {
      await supabase
        .from('webhook_endpoints')
        .update({ consecutive_failures: 0 })
        .eq('id', endpointId)
      return true
    }
  } catch {
    await supabase.rpc('record_delivery_attempt', {
      p_delivery_id: deliveryId,
    })
  }

  return false
}

/**
 * Retry failed webhook deliveries. Called from /api/cron/webhooks.
 * Picks up deliveries with attempts < MAX_ATTEMPTS and no successful status.
 */
export async function retryPendingDeliveries(): Promise<{ retried: number; succeeded: number }> {
  const supabase = getServiceClient()

  const { data: pending } = await supabase
    .from('webhook_deliveries')
    .select('id, endpoint_id, event_type, payload')
    .lt('attempts', MAX_ATTEMPTS)
    .or('status.is.null,status.gte.300')
    .order('created_at', { ascending: true })
    .limit(50)

  if (!pending?.length) return { retried: 0, succeeded: 0 }

  let succeeded = 0

  for (const delivery of pending) {
    const { data: endpoint } = await supabase
      .from('webhook_endpoints')
      .select('url, active, signing_secret')
      .eq('id', delivery.endpoint_id)
      .single()

    if (!endpoint?.active) continue

    const payloadStr = JSON.stringify(delivery.payload)
    const signature = signPayload(payloadStr, endpoint.signing_secret)

    const ok = await attemptDelivery(
      supabase, delivery.id, delivery.endpoint_id,
      endpoint.url, payloadStr, signature, delivery.event_type
    )

    if (ok) {
      succeeded++
    } else {
      const { data: updated } = await supabase
        .from('webhook_deliveries')
        .select('attempts')
        .eq('id', delivery.id)
        .single()

      if (updated && updated.attempts >= MAX_ATTEMPTS) {
        const { data: ep } = await supabase
          .from('webhook_endpoints')
          .select('consecutive_failures')
          .eq('id', delivery.endpoint_id)
          .single()

        const failures = (ep?.consecutive_failures ?? 0) + 1
        await supabase
          .from('webhook_endpoints')
          .update({
            consecutive_failures: failures,
            active: failures < MAX_CONSECUTIVE_FAILURES,
          })
          .eq('id', delivery.endpoint_id)
      }
    }
  }

  return { retried: pending.length, succeeded }
}
