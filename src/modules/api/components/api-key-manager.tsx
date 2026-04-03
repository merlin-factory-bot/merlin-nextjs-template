'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'

interface ApiKey {
  id: string
  key_prefix: string
  name: string
  created_at: string
  last_used_at: string | null
}

export function ApiKeyManager() {
  const [keys, setKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newKeyRaw, setNewKeyRaw] = useState<string | null>(null)
  const [keyName, setKeyName] = useState('')

  const loadKeys = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/keys')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setKeys(data.keys)
    } catch {
      toast.error('Failed to load API keys')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadKeys()
  }, [loadKeys])

  async function createKey() {
    setCreating(true)
    try {
      const res = await fetch('/api/v1/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: keyName || 'Default' }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setNewKeyRaw(data.rawKey)
      setKeyName('')
      await loadKeys()
      toast.success('API key created')
    } catch {
      toast.error('Failed to create API key')
    } finally {
      setCreating(false)
    }
  }

  async function revokeKey(keyId: string) {
    try {
      const res = await fetch(`/api/v1/keys/${keyId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      await loadKeys()
      toast.success('API key revoked')
    } catch {
      toast.error('Failed to revoke key')
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-medium text-gray-900 mb-4">API Keys</h2>

      {/* New key reveal */}
      {newKeyRaw && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm font-medium text-yellow-800 mb-2">
            Copy your API key now — it won&apos;t be shown again.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-sm bg-white px-3 py-2 rounded border border-yellow-200 font-mono break-all">
              {newKeyRaw}
            </code>
            <button
              onClick={() => copyToClipboard(newKeyRaw)}
              className="px-3 py-2 rounded-lg bg-yellow-600 text-white text-sm font-medium hover:bg-yellow-700"
              aria-label="Copy API key to clipboard"
            >
              Copy
            </button>
          </div>
          <button
            onClick={() => setNewKeyRaw(null)}
            className="mt-2 text-xs text-yellow-700 hover:text-yellow-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Create new key */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={keyName}
          onChange={(e) => setKeyName(e.target.value)}
          placeholder="Key name (optional)"
          className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm"
          aria-label="API key name"
        />
        <button
          onClick={createKey}
          disabled={creating}
          className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
        >
          {creating ? 'Creating…' : 'Create key'}
        </button>
      </div>

      {/* Key list */}
      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : keys.length === 0 ? (
        <p className="text-sm text-gray-500">No API keys yet.</p>
      ) : (
        <div className="space-y-2">
          {keys.map((key) => (
            <div
              key={key.id}
              className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">{key.name}</p>
                <p className="text-xs text-gray-500 font-mono">{key.key_prefix}</p>
                {key.last_used_at && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    Last used {new Date(key.last_used_at).toLocaleDateString()}
                  </p>
                )}
              </div>
              <button
                onClick={() => revokeKey(key.id)}
                className="px-2 py-1 rounded text-xs text-red-600 hover:bg-red-50"
                aria-label={`Revoke API key ${key.name}`}
              >
                Revoke
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
