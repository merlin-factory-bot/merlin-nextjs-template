import { createClient, SupabaseClient } from '@supabase/supabase-js'

let serviceClient: SupabaseClient | null = null

function getServiceClient() {
  if (!serviceClient) {
    serviceClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }
  return serviceClient
}

export interface LockStatus {
  locked: boolean
  lockedUntil: Date | null
  minutesRemaining: number | null
}

const UNLOCKED: LockStatus = { locked: false, lockedUntil: null, minutesRemaining: null }

const lockCache = new Map<string, { status: LockStatus; expiresAt: number }>()
const CACHE_TTL_MS = 60_000

export async function checkAccountLock(email: string): Promise<LockStatus> {
  const cached = lockCache.get(email)
  if (cached && Date.now() < cached.expiresAt) return cached.status

  const supabase = getServiceClient()
  const { data } = await supabase
    .from('auth_attempts')
    .select('locked_until')
    .eq('email', email)
    .single()

  if (!data?.locked_until) {
    lockCache.set(email, { status: UNLOCKED, expiresAt: Date.now() + CACHE_TTL_MS })
    return UNLOCKED
  }

  const lockedUntil = new Date(data.locked_until)
  const now = new Date()

  if (now >= lockedUntil) {
    lockCache.set(email, { status: UNLOCKED, expiresAt: Date.now() + CACHE_TTL_MS })
    return UNLOCKED
  }

  const minutesRemaining = Math.ceil((lockedUntil.getTime() - now.getTime()) / 60000)
  const status: LockStatus = { locked: true, lockedUntil, minutesRemaining }
  lockCache.set(email, { status, expiresAt: Date.now() + CACHE_TTL_MS })
  return status
}
