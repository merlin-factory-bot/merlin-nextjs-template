type CheckStatus = 'ok' | 'fail' | 'skip'

export interface CheckResult {
  status: CheckStatus
  latency_ms: number
}

export type HealthCheck = () => Promise<CheckResult>

const TIMEOUT_MS = 5_000

async function timedCheck(fn: () => Promise<void>): Promise<CheckResult> {
  const start = Date.now()
  try {
    await Promise.race([
      fn(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)
      ),
    ])
    return { status: 'ok', latency_ms: Date.now() - start }
  } catch {
    return { status: 'fail', latency_ms: Date.now() - start }
  }
}

export async function checkDatabase(): Promise<CheckResult> {
  return timedCheck(async () => {
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    const { error } = await supabase.rpc('now' as any)
    if (error && !error.message.includes('not found')) throw error
  })
}

export async function checkAuth(): Promise<CheckResult> {
  return timedCheck(async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
    })
    if (!res.ok) throw new Error(`Auth health: ${res.status}`)
  })
}

export async function checkStripe(): Promise<CheckResult> {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return { status: 'skip', latency_ms: 0 }

  return timedCheck(async () => {
    const res = await fetch('https://api.stripe.com/v1/balance', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`Stripe: ${res.status}`)
  })
}

const externalChecks: HealthCheck[] = []

export function registerExternalCheck(check: HealthCheck) {
  externalChecks.push(check)
}

export async function checkExternal(): Promise<CheckResult> {
  if (externalChecks.length === 0) return { status: 'skip', latency_ms: 0 }

  const start = Date.now()
  try {
    const results = await Promise.all(externalChecks.map((c) => c()))
    const anyFail = results.some((r) => r.status === 'fail')
    return {
      status: anyFail ? 'fail' : 'ok',
      latency_ms: Date.now() - start,
    }
  } catch {
    return { status: 'fail', latency_ms: Date.now() - start }
  }
}
