'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getCsrfToken } from '@/lib/security/csrf-client'

export function DeleteAccountClient({
  hasActiveSubscription,
  previewMode,
}: {
  hasActiveSubscription: boolean
  previewMode: boolean
}) {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'sent' | 'loading' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleDelete() {
    setStatus('loading')
    setErrorMsg('')

    const csrfToken = getCsrfToken()

    if (previewMode) {
      // Skip email — call delete directly with token from verify
      const verifyRes = await fetch('/api/account/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'x-csrf-token': csrfToken }),
        },
        body: JSON.stringify({ action: 'delete' }),
      })

      if (!verifyRes.ok) {
        setStatus('error')
        setErrorMsg('Failed to initiate deletion.')
        return
      }

      const { token } = await verifyRes.json()

      const deleteRes = await fetch('/api/account/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'x-csrf-token': csrfToken }),
        },
        body: JSON.stringify({ token }),
      })

      if (!deleteRes.ok) {
        setStatus('error')
        setErrorMsg('Failed to delete account.')
        return
      }

      router.push('/account-deleted')
      return
    }

    const res = await fetch('/api/account/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken && { 'x-csrf-token': csrfToken }),
      },
      body: JSON.stringify({ action: 'delete' }),
    })

    if (!res.ok) {
      const data = await res.json()
      setStatus('error')
      setErrorMsg(data.error ?? 'Something went wrong.')
      return
    }

    setStatus('sent')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <Link href="/settings" className="text-sm text-gray-500 hover:text-gray-700 mb-6 inline-block">
          ← Back to Settings
        </Link>

        <h1 className="text-2xl font-semibold text-gray-900 mb-8">Delete Account</h1>

        <div className="bg-white rounded-xl border border-red-200 p-6">
          <h2 className="font-medium text-red-700 mb-3">This action is permanent</h2>
          <p className="text-sm text-gray-600 mb-2">
            All your data will be deleted, your subscription will be cancelled, and you will lose
            access immediately. This cannot be undone.
          </p>

          {hasActiveSubscription && (
            <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3">
              You have an active subscription. It will be cancelled immediately upon deletion.
            </p>
          )}

          {status === 'sent' && (
            <div className="mt-4 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
              Check your email for a confirmation link to complete the deletion.
            </div>
          )}

          {status === 'error' && (
            <p className="mt-4 text-sm text-red-600">{errorMsg}</p>
          )}

          {status !== 'sent' && (
            <button
              onClick={handleDelete}
              disabled={status === 'loading'}
              className="mt-6 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'loading' ? 'Processing…' : 'Delete my account'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
