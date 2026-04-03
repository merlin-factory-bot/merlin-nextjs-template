'use client'

import Link from 'next/link'
import { useConsent } from '@/lib/consent'

export function SettingsClient() {
  const { consent, loading, updateConsent } = useConsent()

  return (
    <>
      {/* Privacy & Consent */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-medium text-gray-900 mb-4">Privacy &amp; Consent</h2>
        {loading ? (
          <p className="text-sm text-gray-400">Loading…</p>
        ) : (
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Analytics</span>
                <p className="text-xs text-gray-500">Help us improve by sharing usage data</p>
              </div>
              <input
                type="checkbox"
                checked={consent?.analytics_enabled ?? false}
                onChange={(e) => updateConsent({ analytics_enabled: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-gray-900"
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Marketing</span>
                <p className="text-xs text-gray-500">Receive product updates and offers</p>
              </div>
              <input
                type="checkbox"
                checked={consent?.marketing_enabled ?? false}
                onChange={(e) => updateConsent({ marketing_enabled: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-gray-900"
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Do Not Sell</span>
                <p className="text-xs text-gray-500">Opt out of sale or sharing of personal data (CCPA)</p>
              </div>
              <input
                type="checkbox"
                checked={consent?.do_not_sell ?? false}
                onChange={(e) => updateConsent({ do_not_sell: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-gray-900"
              />
            </label>
          </div>
        )}
      </div>

      {/* Data Export */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-medium text-gray-900">Data Export</h2>
            <p className="text-sm text-gray-500 mt-1">Download a copy of all your data</p>
          </div>
          <Link
            href="/settings/export-data"
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
          >
            Export
          </Link>
        </div>
      </div>

      {/* Delete Account */}
      <div className="bg-white rounded-xl border border-red-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-medium text-red-700">Delete Account</h2>
            <p className="text-sm text-gray-500 mt-1">
              Permanently delete your account and all data
            </p>
          </div>
          <Link
            href="/settings/delete-account"
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
          >
            Delete
          </Link>
        </div>
      </div>
    </>
  )
}
