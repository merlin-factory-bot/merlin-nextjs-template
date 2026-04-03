import { createHash } from 'crypto'

const HIBP_API = 'https://api.pwnedpasswords.com/range/'

export function hashPasswordPrefix(password: string): { prefix: string; suffix: string } {
  const hash = createHash('sha1').update(password).digest('hex').toUpperCase()
  return {
    prefix: hash.slice(0, 5),
    suffix: hash.slice(5),
  }
}

export async function isPasswordBreached(password: string): Promise<boolean> {
  try {
    const { prefix, suffix } = hashPasswordPrefix(password)
    const response = await fetch(`${HIBP_API}${prefix}`, {
      headers: { 'User-Agent': 'MerlinAbuse-Protection/1.0' },
    })

    if (!response.ok) return false

    const text = await response.text()
    const lines = text.split('\r\n')

    for (const line of lines) {
      const [hashSuffix] = line.split(':')
      if (hashSuffix === suffix) return true
    }

    return false
  } catch {
    return false
  }
}
