import { describe, it, expect, vi, beforeEach } from 'vitest'
import { checkRateLimit, buildRateLimitHeaders } from '../rate-limiter'

const mockRpc = vi.fn()
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    rpc: mockRpc,
  }),
}))

describe('checkRateLimit', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns allowed=true when under limit', async () => {
    mockRpc.mockResolvedValue({
      data: { allowed: true, remaining: 4, reset_at: 1710700000 },
      error: null,
    })

    const result = await checkRateLimit('192.168.1.1', '/api/checkout', 5, 15)
    expect(result.allowed).toBe(true)
    expect(result.remaining).toBe(4)
    expect(result.limit).toBe(5)
    expect(mockRpc).toHaveBeenCalledWith('check_rate_limit', {
      p_identifier: '192.168.1.1',
      p_endpoint: '/api/checkout',
      p_max_requests: 5,
      p_window_minutes: 15,
    })
  })

  it('returns allowed=false when over limit', async () => {
    mockRpc.mockResolvedValue({
      data: { allowed: false, remaining: 0, reset_at: 1710700000 },
      error: null,
    })

    const result = await checkRateLimit('192.168.1.1', '/api/checkout', 5, 15)
    expect(result.allowed).toBe(false)
    expect(result.remaining).toBe(0)
  })

  it('returns allowed=true on Supabase error (fail open)', async () => {
    mockRpc.mockResolvedValue({
      data: null,
      error: { message: 'connection failed' },
    })

    const result = await checkRateLimit('192.168.1.1', '/api/checkout', 5, 15)
    expect(result.allowed).toBe(true)
  })
})

describe('buildRateLimitHeaders', () => {
  it('builds correct headers from rate limit result', () => {
    const headers = buildRateLimitHeaders({
      allowed: true,
      remaining: 3,
      reset_at: 1710700000,
      limit: 5,
    })

    expect(headers['RateLimit-Limit']).toBe('5')
    expect(headers['RateLimit-Remaining']).toBe('3')
    expect(headers['Retry-After']).toBeDefined()
  })
})
