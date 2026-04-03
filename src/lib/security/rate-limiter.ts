import { createClient } from '@supabase/supabase-js'

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  reset_at: number
  limit: number
}

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function checkRateLimit(
  identifier: string,
  endpoint: string,
  maxRequests: number,
  windowMinutes: number
): Promise<RateLimitResult> {
  try {
    const supabase = getServiceClient()
    const { data, error } = await supabase.rpc('check_rate_limit', {
      p_identifier: identifier,
      p_endpoint: endpoint,
      p_max_requests: maxRequests,
      p_window_minutes: windowMinutes,
    })

    if (error || !data) {
      return { allowed: true, remaining: maxRequests, reset_at: 0, limit: maxRequests }
    }

    return { ...data, limit: maxRequests } as RateLimitResult
  } catch {
    return { allowed: true, remaining: maxRequests, reset_at: 0, limit: maxRequests }
  }
}

export function buildRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const retryAfter = result.reset_at
    ? Math.max(0, result.reset_at - Math.floor(Date.now() / 1000))
    : 60

  return {
    'RateLimit-Limit': String(result.limit),
    'RateLimit-Remaining': String(result.remaining),
    'Retry-After': String(retryAfter),
  }
}
