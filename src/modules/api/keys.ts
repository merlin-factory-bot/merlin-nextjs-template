import { createClient } from '@supabase/supabase-js'
import { randomBytes, createHash } from 'crypto'

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export interface ApiKey {
  id: string
  key_prefix: string
  name: string
  created_at: string
  last_used_at: string | null
  revoked_at: string | null
}

export interface CreateKeyResult {
  key: ApiKey
  rawKey: string
}

function hashKey(raw: string): string {
  return createHash('sha256').update(raw).digest('hex')
}

function generateRawKey(type: 'sk' | 'pk' = 'sk'): string {
  const bytes = randomBytes(24)
  return `${type}_live_${bytes.toString('base64url')}`
}

export async function createApiKey(userId: string, name: string = 'Default'): Promise<CreateKeyResult> {
  const rawKey = generateRawKey('sk')
  const keyHash = hashKey(rawKey)
  const keyPrefix = rawKey.slice(0, 12) + '...'

  const supabase = getServiceClient()
  const { data, error } = await supabase
    .from('api_keys')
    .insert({
      user_id: userId,
      key_hash: keyHash,
      key_prefix: keyPrefix,
      name,
    })
    .select('id, key_prefix, name, created_at, last_used_at, revoked_at')
    .single()

  if (error) throw error

  return { key: data, rawKey }
}

export async function listApiKeys(userId: string): Promise<ApiKey[]> {
  const supabase = getServiceClient()
  const { data, error } = await supabase
    .from('api_keys')
    .select('id, key_prefix, name, created_at, last_used_at, revoked_at')
    .eq('user_id', userId)
    .is('revoked_at', null)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function revokeApiKey(userId: string, keyId: string): Promise<void> {
  const supabase = getServiceClient()
  const { error } = await supabase
    .from('api_keys')
    .update({ revoked_at: new Date().toISOString() })
    .eq('id', keyId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function validateApiKey(rawKey: string): Promise<{ valid: boolean; userId?: string; keyId?: string }> {
  const keyHash = hashKey(rawKey)

  const supabase = getServiceClient()
  const { data, error } = await supabase
    .from('api_keys')
    .select('id, user_id')
    .eq('key_hash', keyHash)
    .is('revoked_at', null)
    .single()

  if (error || !data) {
    return { valid: false }
  }

  // Update last_used_at asynchronously
  supabase
    .from('api_keys')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', data.id)
    .then(() => {})

  return { valid: true, userId: data.user_id, keyId: data.id }
}
