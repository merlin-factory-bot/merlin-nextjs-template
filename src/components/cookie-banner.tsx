'use client'

import { useState, useEffect } from 'react'
import { useConsent } from '@/lib/consent'

export function CookieBanner() {
  const { hasConsented, updateConsent } = useConsent()
  const [visible, setVisible] = useState(false)
  const [customizing, setCustomizing] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    if (!hasConsented) {
      const timer = setTimeout(() => setVisible(true), 300)
      return () => clearTimeout(timer)
    }
  }, [hasConsented])

  if (!visible) return null

  function dismiss() {
    setVisible(false)
  }

  async function acceptAll() {
    await updateConsent({ analytics_enabled: true, marketing_enabled: true, do_not_sell: false })
    setVisible(false)
  }

  async function rejectAll() {
    await updateConsent({ analytics_enabled: false, marketing_enabled: false, do_not_sell: true })
    setVisible(false)
  }

  async function saveCustom() {
    await updateConsent({ analytics_enabled: analytics, marketing_enabled: marketing, do_not_sell: !analytics && !marketing })
    setVisible(false)
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 animate-in slide-in-from-bottom-4 duration-300"
    >
      <div className="mx-auto max-w-2xl rounded-xl border border-border bg-background shadow-lg p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">Cookie preferences</p>
            <p className="mt-1 text-sm text-muted-foreground">
              We use cookies to improve your experience. Choose what you allow.{' '}
              <a href="/privacy" className="underline underline-offset-2 hover:text-foreground transition-colors">
                Privacy policy
              </a>
            </p>
          </div>
          <button
            onClick={dismiss}
            aria-label="Dismiss"
            className="shrink-0 rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
          </button>
        </div>

        {customizing && (
          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <label className="flex items-center justify-between gap-3">
              <div>
                <span className="text-sm font-medium text-foreground">Analytics</span>
                <p className="text-xs text-muted-foreground">Helps us understand how you use the app.</p>
              </div>
              <button
                role="switch"
                aria-checked={analytics}
                onClick={() => setAnalytics(!analytics)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${analytics ? 'bg-primary' : 'bg-input'}`}
              >
                <span
                  className={`pointer-events-none inline-block size-4 rounded-full bg-white shadow-sm transition-transform ${analytics ? 'translate-x-4' : 'translate-x-0'}`}
                />
              </button>
            </label>
            <label className="flex items-center justify-between gap-3">
              <div>
                <span className="text-sm font-medium text-foreground">Marketing</span>
                <p className="text-xs text-muted-foreground">Allows personalized promotions and offers.</p>
              </div>
              <button
                role="switch"
                aria-checked={marketing}
                onClick={() => setMarketing(!marketing)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${marketing ? 'bg-primary' : 'bg-input'}`}
              >
                <span
                  className={`pointer-events-none inline-block size-4 rounded-full bg-white shadow-sm transition-transform ${marketing ? 'translate-x-4' : 'translate-x-0'}`}
                />
              </button>
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {customizing ? (
            <button
              onClick={saveCustom}
              className="rounded-lg bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Save preferences
            </button>
          ) : (
            <button
              onClick={acceptAll}
              className="rounded-lg bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Accept all
            </button>
          )}
          <button
            onClick={rejectAll}
            className="rounded-lg border border-border bg-background px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            Reject all
          </button>
          {!customizing && (
            <button
              onClick={() => setCustomizing(true)}
              className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              Customize
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
