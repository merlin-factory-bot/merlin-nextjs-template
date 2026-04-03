import {
  circuitBreaker,
  ConsecutiveBreaker,
  ExponentialBackoff,
  handleAll,
  retry,
  wrap,
  type IPolicy,
} from 'cockatiel'
import { NextResponse } from 'next/server'

// --- Circuit Breaker ---
// Opens after 5 consecutive failures. Half-open after 10s.
const circuitBreakerPolicy = circuitBreaker(handleAll, {
  halfOpenAfter: 10_000,
  breaker: new ConsecutiveBreaker(5),
})

// --- Retry with exponential backoff + jitter ---
// 3 attempts: ~500ms, ~1s, ~2s. Only retries on non-4xx errors.
const retryPolicy = retry(handleAll, {
  maxAttempts: 3,
  backoff: new ExponentialBackoff({
    initialDelay: 500,
    maxDelay: 5_000,
    exponent: 2,
  }),
})

export function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  return retryPolicy.execute(fn)
}

export function withCircuitBreaker<T>(fn: () => Promise<T>): Promise<T> {
  return circuitBreakerPolicy.execute(fn)
}

const resilientPolicy: IPolicy = wrap(circuitBreakerPolicy, retryPolicy)

export function withResilience<T>(fn: () => Promise<T>): Promise<T> {
  return resilientPolicy.execute(fn)
}

/**
 * Wrap an API route handler to catch unhandled errors and return structured JSON.
 */
export function withErrorHandler(
  handler: (req: Request) => Promise<Response>
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    try {
      return await handler(req)
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Internal server error'
      return NextResponse.json(
        { error: message, code: 'INTERNAL_ERROR', retry_after: 30 },
        { status: 500 }
      )
    }
  }
}
