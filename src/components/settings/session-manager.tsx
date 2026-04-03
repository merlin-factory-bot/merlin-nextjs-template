'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export function SessionManager() {
  const [signingOut, setSigningOut] = useState<'others' | 'all' | null>(null)

  async function signOutOthers() {
    setSigningOut('others')
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signOut({ scope: 'others' })
      if (error) throw error
      toast.success('Signed out of all other devices')
    } catch {
      toast.error('Failed to sign out other sessions')
    } finally {
      setSigningOut(null)
    }
  }

  async function signOutAll() {
    setSigningOut('all')
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signOut({ scope: 'global' })
      if (error) throw error
      window.location.href = '/login'
    } catch {
      toast.error('Failed to sign out')
      setSigningOut(null)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-medium text-gray-900 mb-1">Sessions</h2>
      <p className="text-sm text-gray-500 mb-4">
        Manage your active sessions across devices. Sign out remotely if you left an account logged in elsewhere.
      </p>

      <div className="flex gap-2">
        <button
          onClick={signOutOthers}
          disabled={signingOut !== null}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          aria-label="Sign out of all other devices"
        >
          {signingOut === 'others' ? 'Signing out…' : 'Sign out other devices'}
        </button>
        <button
          onClick={signOutAll}
          disabled={signingOut !== null}
          className="px-3 py-1.5 rounded-lg border border-red-200 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
          aria-label="Sign out of all devices including this one"
        >
          {signingOut === 'all' ? 'Signing out…' : 'Sign out everywhere'}
        </button>
      </div>
    </div>
  )
}
