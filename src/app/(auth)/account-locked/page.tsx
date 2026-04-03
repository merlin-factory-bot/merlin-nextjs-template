'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { getCsrfToken } from '@/lib/security/csrf-client'

export default function AccountLockedPage() {
  const searchParams = useSearchParams()
  const initialMinutes = Math.min(Math.max(0, Number(searchParams.get('minutes') ?? 0)), 120)
  const [minutesLeft, setMinutesLeft] = useState(initialMinutes)
  const [refunding, setRefunding] = useState(false)
  const [refunded, setRefunded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (minutesLeft <= 0) return
    const timer = setInterval(() => {
      setMinutesLeft((prev) => (prev > 1 ? prev - 1 : 0))
    }, 60000)
    return () => clearInterval(timer)
  }, [minutesLeft])

  async function handleRefund() {
    setRefunding(true)
    setError(null)
    try {
      const res = await fetch('/api/account/refund', {
        method: 'POST',
        headers: { 'x-csrf-token': getCsrfToken() ?? '' },
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Refund failed. Please try again.')
        return
      }
      setRefunded(true)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setRefunding(false)
    }
  }

  if (refunded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-xl border border-gray-200 p-8 text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-3">Refund processed</h1>
          <p className="text-gray-600 mb-6">
            Your subscription has been cancelled and a refund has been issued. Your account remains active.
          </p>
          <Link
            href="/login"
            className="inline-block px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700"
          >
            Return to login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-xl border border-gray-200 p-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-3">Account temporarily locked</h1>
        <p className="text-gray-600 mb-6">
          Too many failed login attempts. Choose an option below to regain access.
        </p>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
            <h2 className="text-sm font-medium text-gray-900 mb-1">Wait for auto-unlock</h2>
            <p className="text-sm text-gray-500">
              {minutesLeft > 0
                ? `Your account will unlock in ${minutesLeft} minute${minutesLeft === 1 ? '' : 's'}.`
                : 'Your account should be unlocked now. Try logging in again.'}
            </p>
            {minutesLeft === 0 && (
              <Link
                href="/login"
                className="mt-2 inline-block text-sm font-medium text-gray-900 underline"
              >
                Go to login
              </Link>
            )}
          </div>

          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
            <h2 className="text-sm font-medium text-gray-900 mb-1">Reset your password</h2>
            <p className="text-sm text-gray-500 mb-2">
              Reset your password to immediately regain access.
            </p>
            <Link
              href="/login?reset=true"
              className="text-sm font-medium text-gray-900 underline"
            >
              Reset password
            </Link>
          </div>

          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
            <h2 className="text-sm font-medium text-gray-900 mb-1">Cancel and get a refund</h2>
            <p className="text-sm text-gray-500 mb-2">
              Cancel your subscription and receive a refund. Your account will remain intact.
            </p>
            <button
              onClick={handleRefund}
              disabled={refunding}
              className="text-sm font-medium text-red-600 underline disabled:opacity-50"
            >
              {refunding ? 'Processing...' : 'Request refund'}
            </button>
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
