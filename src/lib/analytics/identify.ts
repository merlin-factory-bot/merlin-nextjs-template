/**
 * Auto-identify on form submission.
 *
 * useFormIdentify() attaches to any form containing an <input type="email"> field.
 * On submit, it fires jitsu.identify() with the email and tracks user_identified.
 * Jitsu's Retroactive User Recognition backfills all prior anonymous events.
 */

'use client'

import { useEffect } from 'react'
import { trackUserIdentified } from './telemetry'

/**
 * React hook that auto-identifies users when they submit forms with email fields.
 * Place in a layout or page component to cover all forms on that route.
 */
export function useFormIdentify() {
  useEffect(() => {
    function handleSubmit(e: SubmitEvent) {
      const form = e.target as HTMLFormElement
      if (!form || !(form instanceof HTMLFormElement)) return

      // Find email input — check type="email" and name/id containing "email"
      const emailInput =
        form.querySelector<HTMLInputElement>('input[type="email"]') ??
        form.querySelector<HTMLInputElement>('input[name*="email"]') ??
        form.querySelector<HTMLInputElement>('input[id*="email"]')

      if (!emailInput) return

      const email = emailInput.value?.trim()
      if (!email || !email.includes('@')) return

      const formName =
        form.getAttribute('name') ??
        form.getAttribute('id') ??
        form.getAttribute('aria-label') ??
        'unknown_form'

      trackUserIdentified({
        email,
        form_name: formName,
        page_path: window.location.pathname,
      })
    }

    document.addEventListener('submit', handleSubmit, true)
    return () => document.removeEventListener('submit', handleSubmit, true)
  }, [])
}
