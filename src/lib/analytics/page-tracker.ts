/**
 * Auto page_viewed tracking on Next.js route changes.
 * Place in root layout to fire on every navigation.
 */

'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { trackPageViewed } from './telemetry'

export function usePageTracking() {
  const pathname = usePathname()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    trackPageViewed({
      page_path: pathname,
      page_title: document.title,
      referrer: document.referrer || undefined,
      utm_source: params.get('utm_source') ?? undefined,
      utm_medium: params.get('utm_medium') ?? undefined,
      utm_campaign: params.get('utm_campaign') ?? undefined,
      utm_term: params.get('utm_term') ?? undefined,
      utm_content: params.get('utm_content') ?? undefined,
    })
  }, [pathname])
}
