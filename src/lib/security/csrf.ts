import { randomBytes, createHmac } from 'crypto'

export function generateCsrfToken(secret?: string): string {
  const key = secret ?? process.env.CSRF_SECRET ?? 'default-csrf-secret'
  const nonce = randomBytes(32).toString('hex')
  const hmac = createHmac('sha256', key).update(nonce).digest('hex')
  return `${nonce}.${hmac}`
}

export function validateCsrfToken(token: string, secret?: string): boolean {
  const key = secret ?? process.env.CSRF_SECRET ?? 'default-csrf-secret'
  const parts = token.split('.')
  if (parts.length !== 2) return false

  const [nonce, providedHmac] = parts
  const expectedHmac = createHmac('sha256', key).update(nonce).digest('hex')

  if (expectedHmac.length !== providedHmac.length) return false
  let mismatch = 0
  for (let i = 0; i < expectedHmac.length; i++) {
    mismatch |= expectedHmac.charCodeAt(i) ^ providedHmac.charCodeAt(i)
  }
  return mismatch === 0
}
