import { describe, it, expect } from 'vitest'
import { generateCsrfToken, validateCsrfToken } from '../csrf'

describe('CSRF tokens', () => {
  it('generates a non-empty token', () => {
    const token = generateCsrfToken()
    expect(token).toBeTruthy()
    expect(token.length).toBeGreaterThan(20)
  })

  it('generates unique tokens each call', () => {
    const token1 = generateCsrfToken()
    const token2 = generateCsrfToken()
    expect(token1).not.toBe(token2)
  })

  it('validates a correct token-secret pair', () => {
    const secret = 'test-secret-key-1234567890abcdef'
    const token = generateCsrfToken(secret)
    expect(validateCsrfToken(token, secret)).toBe(true)
  })

  it('rejects a tampered token', () => {
    const secret = 'test-secret-key-1234567890abcdef'
    const token = generateCsrfToken(secret)
    expect(validateCsrfToken(token + 'x', secret)).toBe(false)
  })

  it('rejects a token with wrong secret', () => {
    const token = generateCsrfToken('secret-a')
    expect(validateCsrfToken(token, 'secret-b')).toBe(false)
  })
})
