import { describe, it, expect, vi } from 'vitest'
import { isPasswordBreached, hashPasswordPrefix } from '../password-check'

describe('hashPasswordPrefix', () => {
  it('returns uppercase SHA-1 prefix and suffix', () => {
    const { prefix, suffix } = hashPasswordPrefix('password')
    expect(prefix).toBe('5BAA6')
    expect(suffix).toBe('1E4C9B93F3F0682250B6CF8331B7EE68FD8')
  })

  it('returns 5-char prefix', () => {
    const { prefix } = hashPasswordPrefix('any-password')
    expect(prefix.length).toBe(5)
  })
})

describe('isPasswordBreached', () => {
  it('returns true for known breached password', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve(
        '1E4C9B93F3F0682250B6CF8331B7EE68FD8:9545824\r\n' +
        'AABBCCDD:123\r\n'
      ),
    })

    const result = await isPasswordBreached('password')
    expect(result).toBe(true)
  })

  it('returns false for unknown password', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('AABBCCDD:123\r\nEEFFGGHH:456\r\n'),
    })

    const result = await isPasswordBreached('super-unique-password-xyz-123')
    expect(result).toBe(false)
  })

  it('returns false on API failure (fail open)', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network error'))

    const result = await isPasswordBreached('password')
    expect(result).toBe(false)
  })
})
