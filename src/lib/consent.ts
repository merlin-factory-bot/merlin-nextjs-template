'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getCsrfToken } from '@/lib/security/csrf-client'

export type ConsentState = {
  analytics_enabled: boolean
  marketing_enabled: boolean
  do_not_sell: boolean
  gpc_detected: boolean
}

export const DEFAULT_CONSENT: ConsentState = {
  analytics_enabled: false,
  marketing_enabled: false,
  do_not_sell: false,
  gpc_detected: false,
}

const STORAGE_KEY = 'consent'

export function getConsentFromLocalStorage(): ConsentState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as ConsentState
  } catch {
    return null
  }
}

export function saveConsentToLocalStorage(consent: ConsentState): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(consent))
}

export function useConsent() {
  const [consent, setConsent] = useState<ConsentState | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = getConsentFromLocalStorage()
    if (stored) setConsent(stored)
    setLoading(false)

    const supabase = createClient()
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const res = await fetch('/api/consent')
        if (res.ok) {
          const data = await res.json()
          if (data.record) {
            const dbConsent: ConsentState = {
              analytics_enabled: data.record.analytics_enabled,
              marketing_enabled: data.record.marketing_enabled,
              do_not_sell: data.record.do_not_sell,
              gpc_detected: data.record.gpc_detected,
            }
            saveConsentToLocalStorage(dbConsent)
            setConsent(dbConsent)
          }
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function updateConsent(updates: Partial<ConsentState>) {
    const next = { ...(consent ?? DEFAULT_CONSENT), ...updates }
    saveConsentToLocalStorage(next)
    setConsent(next)

    try {
      const csrfToken = getCsrfToken()

      await fetch('/api/consent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'x-csrf-token': csrfToken }),
        },
        body: JSON.stringify(updates),
      })
    } catch (err) {
      console.error('[consent] Failed to sync consent to server:', err)
    }
  }

  return { consent, loading, updateConsent, hasConsented: consent !== null }
}
