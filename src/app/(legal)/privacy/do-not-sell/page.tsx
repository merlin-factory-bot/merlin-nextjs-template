'use client'

import { useEffect } from 'react'
import { useConsent } from '@/lib/consent'
import { detectGPC } from '@/lib/gpc'

export default function DoNotSellPage() {
  const { consent, loading, updateConsent } = useConsent()

  useEffect(() => {
    if (detectGPC()) {
      updateConsent({ do_not_sell: true, gpc_detected: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const gpcDetected = consent?.gpc_detected ?? false
  const doNotSell = consent?.do_not_sell ?? false

  return (
    <div className="container max-w-3xl py-16">
      <h1 className="text-4xl font-bold mb-2">Do Not Sell My Personal Information</h1>
      <p className="text-muted-foreground mb-10">Your rights under CCPA Section 1798.120</p>

      <div className="space-y-8 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Your Right to Opt Out</h2>
          <p>
            Under the California Consumer Privacy Act (CCPA), California residents have the right to opt out of
            the sale of their personal information. Section 1798.120 grants you the right to direct businesses
            that sell your personal information to third parties to stop doing so.
          </p>
          <p>
            We respect this right. Use the toggle below to record your preference. Your choice is saved
            immediately and applied to all future data processing decisions.
          </p>
        </section>

        {gpcDetected && (
          <div className="rounded-md border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-300">
            Your browser's Global Privacy Control signal has been detected. Your do-not-sell preference has
            been automatically applied.
          </div>
        )}

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Your Current Preference</h2>
          {loading ? (
            <p className="text-muted-foreground">Loading your preferences...</p>
          ) : (
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="font-medium">Do Not Sell My Personal Information</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {doNotSell
                    ? 'Your opt-out preference is active. We will not sell your personal information.'
                    : 'You have not opted out. We may share your information with third-party partners.'}
                </p>
              </div>
              <button
                onClick={() => updateConsent({ do_not_sell: !doNotSell })}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  doNotSell ? 'bg-primary' : 'bg-muted'
                }`}
                role="switch"
                aria-checked={doNotSell}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    doNotSell ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">What This Means</h2>
          <p>
            When you opt out, we will stop sharing your personal information with third-party advertising
            partners and data brokers. We will continue to share your information with service providers who
            process data on our behalf under contractual data processing agreements, as permitted by CCPA.
          </p>
          <p>
            Your preference takes effect immediately upon saving. You may change your preference at any time
            by returning to this page.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Global Privacy Control (GPC)</h2>
          <p>
            We honor the Global Privacy Control browser signal. If your browser has GPC enabled, we
            automatically apply your do-not-sell preference without requiring any additional action from you.
          </p>
        </section>
      </div>
    </div>
  )
}
