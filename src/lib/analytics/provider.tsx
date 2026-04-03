'use client'

import { usePageTracking } from './page-tracker'
import { useSessionTracking } from './session'
import { useFormIdentify } from './identify'
import { useConsent } from '@/lib/consent'

function TelemetryHooks() {
  usePageTracking()
  useSessionTracking()
  useFormIdentify()
  return null
}

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const { consent } = useConsent()
  const enabled = Boolean(process.env.NEXT_PUBLIC_JITSU_WRITE_KEY) && consent?.analytics_enabled === true
  return (
    <>
      {enabled && <TelemetryHooks />}
      {children}
    </>
  )
}
