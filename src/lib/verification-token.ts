import { createHmac, randomBytes, timingSafeEqual } from 'crypto'

function getSecret(): string {
  const secret = process.env.JWT_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!secret) throw new Error('JWT_SECRET or SUPABASE_SERVICE_ROLE_KEY must be set')
  return secret
}

function base64url(input: string | Buffer): string {
  const buf = typeof input === 'string' ? Buffer.from(input) : input
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

export function createVerificationToken(
  payload: { userId: string; action: 'delete' | 'export' },
  expiresIn = '24h'
): string {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))

  const ms = expiresIn.endsWith('h')
    ? parseInt(expiresIn) * 3600 * 1000
    : parseInt(expiresIn) * 60 * 1000

  const claims = base64url(
    JSON.stringify({
      ...payload,
      exp: Math.floor((Date.now() + ms) / 1000),
      jti: randomBytes(8).toString('hex'),
    })
  )

  const sig = base64url(
    createHmac('sha256', getSecret()).update(`${header}.${claims}`).digest()
  )

  return `${header}.${claims}.${sig}`
}

export function verifyToken(token: string): { userId: string; action: 'delete' | 'export' } | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [header, claims, sig] = parts
    const expectedBuf = createHmac('sha256', getSecret()).update(`${header}.${claims}`).digest()
    const sigBuf = Buffer.from(sig, 'base64url')

    if (expectedBuf.length !== sigBuf.length || !timingSafeEqual(expectedBuf, sigBuf)) return null

    const payload = JSON.parse(Buffer.from(claims, 'base64').toString())
    if (payload.exp < Math.floor(Date.now() / 1000)) return null

    return { userId: payload.userId, action: payload.action }
  } catch {
    return null
  }
}
