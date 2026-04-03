/**
 * Session detection for session_started events.
 *
 * Uses localStorage to track last activity timestamp.
 * A new session starts when the user returns after 30+ minutes of inactivity.
 * This is custom template logic — not built into the Jitsu SDK.
 */

'use client'

import { useEffect } from 'react'
import { trackSessionStarted } from './telemetry'

const SESSION_KEY = 'merlin_last_activity'
const SESSION_TIMEOUT_MS = 30 * 60 * 1000 // 30 minutes

function detectDevice(): { device_type: string; browser: string; os: string } {
  const ua = navigator.userAgent
  const device_type = /Mobi|Android/i.test(ua) ? 'mobile' : 'desktop'

  let browser = 'unknown'
  if (ua.includes('Firefox')) browser = 'firefox'
  else if (ua.includes('Edg')) browser = 'edge'
  else if (ua.includes('Chrome')) browser = 'chrome'
  else if (ua.includes('Safari')) browser = 'safari'

  let os = 'unknown'
  if (ua.includes('Win')) os = 'windows'
  else if (ua.includes('Mac')) os = 'macos'
  else if (ua.includes('Linux')) os = 'linux'
  else if (ua.includes('Android')) os = 'android'
  else if (/iPhone|iPad|iPod/.test(ua)) os = 'ios'

  return { device_type, browser, os }
}

/**
 * React hook that fires session_started on first page view per 30-min window.
 * Place in root layout to cover all routes.
 */
export function useSessionTracking() {
  useEffect(() => {
    const lastActivity = localStorage.getItem(SESSION_KEY)
    const now = Date.now()
    const isNewSession =
      !lastActivity || now - parseInt(lastActivity, 10) > SESSION_TIMEOUT_MS

    if (isNewSession) {
      const { device_type, browser, os } = detectDevice()
      trackSessionStarted({
        referrer: document.referrer || undefined,
        device_type,
        browser,
        os,
        landing_page_path: window.location.pathname,
      })
    }

    localStorage.setItem(SESSION_KEY, now.toString())
  }, [])
}
