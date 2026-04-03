'use client'

import { useState } from 'react'
import Link from 'next/link'
import { getCsrfToken } from '@/lib/security/csrf-client'

export function ExportDataClient({ previewMode }: { previewMode: boolean }) {
  const [status, setStatus] = useState<'idle' | 'sent' | 'loading' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleExport() {
    setStatus('loading')
    setErrorMsg('')

    if (previewMode) {
      window.location.href = '/api/account/export'
      setStatus('idle')
      return
    }

    const csrfToken = getCsrfToken()

    const res = await fetch('/api/account/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken && { 'x-csrf-token': csrfToken }),
      },
      body: JSON.stringify({ action: 'export' }),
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

        <h1 className="text-2xl font-semibold text-gray-900 mb-8">Export Your Data</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-medium text-gray-900 mb-2">Download a copy of your data</h2>
          <p className="text-sm text-gray-600 mb-4">
            Export all your account data as a JSON file. Includes your profile, subscription
            history, consent records, and GDPR Article 15 metadata.
          </p>

          {status === 'sent' && (
            <div className="text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-4">
              Check your email for a link to download your data export.
            </div>
          )}

          {status === 'error' && (
            <p className="text-sm text-red-600 mb-4">{errorMsg}</p>
          )}

          <button
            onClick={handleExport}
            disabled={status === 'loading' || status === 'sent'}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === 'loading' ? 'Processing…' : 'Export my data'}
          </button>
        </div>
      </div>
    </div>
  )
}
