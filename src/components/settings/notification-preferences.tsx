'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface NotificationPrefs {
  product_updates: boolean
  marketing: boolean
}

const DB_FIELD_MAP: Record<keyof NotificationPrefs, string> = {
  product_updates: 'product_updates_enabled',
  marketing: 'marketing_enabled',
}

export function NotificationPreferences() {
  const [prefs, setPrefs] = useState<NotificationPrefs>({ product_updates: true, marketing: false })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadPreferences()
  }, [])

  async function loadPreferences() {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('consent_records')
        .select('marketing_enabled, product_updates_enabled')
        .eq('user_id', user.id)
        .single()

      if (data) {
        setPrefs({
          product_updates: data.product_updates_enabled ?? true,
          marketing: data.marketing_enabled ?? false,
        })
      }
    } catch {
      // No consent record yet — use defaults
    } finally {
      setLoading(false)
    }
  }

  async function updatePreference(key: keyof NotificationPrefs, value: boolean) {
    setSaving(true)
    const prev = { ...prefs }
    setPrefs({ ...prefs, [key]: value })

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const dbField = DB_FIELD_MAP[key]
      const { error } = await supabase
        .from('consent_records')
        .upsert({
          user_id: user.id,
          [dbField]: value,
        }, { onConflict: 'user_id' })

      if (error) throw error
      toast.success('Preference updated')
    } catch {
      setPrefs(prev)
      toast.error('Failed to update preference')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-medium text-gray-900">Notifications</h2>
        <p className="text-sm text-gray-400 mt-1">Loading…</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-medium text-gray-900 mb-4">Notifications</h2>

      <div className="space-y-3">
        {/* Security alerts — always on */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-sm font-medium text-gray-700">Security alerts</span>
            <p className="text-xs text-gray-500">Account security and login notifications</p>
          </div>
          <span className="text-xs text-gray-400 px-2 py-1 bg-gray-100 rounded">Always on</span>
        </div>

        {/* Product updates */}
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <span className="text-sm font-medium text-gray-700">Product updates</span>
            <p className="text-xs text-gray-500">New features and improvements</p>
          </div>
          <input
            type="checkbox"
            checked={prefs.product_updates}
            onChange={(e) => updatePreference('product_updates', e.target.checked)}
            disabled={saving}
            className="h-4 w-4 rounded border-gray-300 text-gray-900"
            aria-label="Toggle product update emails"
          />
        </label>

        {/* Marketing */}
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <span className="text-sm font-medium text-gray-700">Marketing &amp; promotions</span>
            <p className="text-xs text-gray-500">Tips, offers, and product news</p>
          </div>
          <input
            type="checkbox"
            checked={prefs.marketing}
            onChange={(e) => updatePreference('marketing', e.target.checked)}
            disabled={saving}
            className="h-4 w-4 rounded border-gray-300 text-gray-900"
            aria-label="Toggle marketing emails"
          />
        </label>
      </div>
    </div>
  )
}
