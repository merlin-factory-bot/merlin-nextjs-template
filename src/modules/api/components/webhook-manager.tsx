'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'

interface WebhookEndpoint {
  id: string
  url: string
  events: string[]
  active: boolean
  consecutive_failures: number
  created_at: string
}

interface WebhookDelivery {
  id: string
  event_type: string
  status: number | null
  attempts: number
  last_attempt_at: string | null
  created_at: string
}

export function WebhookManager() {
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newSecret, setNewSecret] = useState<string | null>(null)
  const [url, setUrl] = useState('')
  const [events, setEvents] = useState('')
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null)
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([])
  const [loadingDeliveries, setLoadingDeliveries] = useState(false)

  const loadEndpoints = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/webhooks')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setEndpoints(data.endpoints)
    } catch {
      toast.error('Failed to load webhook endpoints')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEndpoints()
  }, [loadEndpoints])

  async function createEndpoint() {
    if (!url) {
      toast.error('URL is required')
      return
    }
    setCreating(true)
    try {
      const eventList = events.split(',').map(e => e.trim()).filter(Boolean)
      const res = await fetch('/api/v1/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, events: eventList }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setNewSecret(data.secret)
      setUrl('')
      setEvents('')
      await loadEndpoints()
      toast.success('Webhook endpoint created')
    } catch {
      toast.error('Failed to create webhook endpoint')
    } finally {
      setCreating(false)
    }
  }

  async function deleteEndpoint(id: string) {
    try {
      const res = await fetch(`/api/v1/webhooks/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      if (selectedEndpoint === id) setSelectedEndpoint(null)
      await loadEndpoints()
      toast.success('Webhook endpoint deleted')
    } catch {
      toast.error('Failed to delete endpoint')
    }
  }

  async function viewDeliveries(endpointId: string) {
    setSelectedEndpoint(endpointId)
    setLoadingDeliveries(true)
    try {
      const res = await fetch(`/api/v1/webhooks/${endpointId}/deliveries`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setDeliveries(data.deliveries)
    } catch {
      toast.error('Failed to load deliveries')
    } finally {
      setLoadingDeliveries(false)
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-medium text-gray-900 mb-4">Webhooks</h2>

      {/* Secret reveal */}
      {newSecret && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm font-medium text-yellow-800 mb-2">
            Copy your webhook secret now — it won&apos;t be shown again.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-sm bg-white px-3 py-2 rounded border border-yellow-200 font-mono break-all">
              {newSecret}
            </code>
            <button
              onClick={() => copyToClipboard(newSecret)}
              className="px-3 py-2 rounded-lg bg-yellow-600 text-white text-sm font-medium hover:bg-yellow-700"
              aria-label="Copy webhook secret to clipboard"
            >
              Copy
            </button>
          </div>
          <button
            onClick={() => setNewSecret(null)}
            className="mt-2 text-xs text-yellow-700 hover:text-yellow-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Create endpoint */}
      <div className="space-y-2 mb-4">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/webhook"
          className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-sm"
          aria-label="Webhook URL"
        />
        <div className="flex gap-2">
          <input
            type="text"
            value={events}
            onChange={(e) => setEvents(e.target.value)}
            placeholder="Events (comma-separated, e.g. user.created, order.completed)"
            className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm"
            aria-label="Webhook events"
          />
          <button
            onClick={createEndpoint}
            disabled={creating}
            className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50 whitespace-nowrap"
          >
            {creating ? 'Creating…' : 'Add endpoint'}
          </button>
        </div>
      </div>

      {/* Endpoint list */}
      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : endpoints.length === 0 ? (
        <p className="text-sm text-gray-500">No webhook endpoints configured.</p>
      ) : (
        <div className="space-y-2">
          {endpoints.map((ep) => (
            <div key={ep.id}>
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900 truncate">{ep.url}</p>
                    {!ep.active && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
                        Disabled
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {ep.events.length > 0 ? ep.events.join(', ') : 'All events'}
                    {ep.consecutive_failures > 0 && (
                      <span className="text-red-500 ml-2">
                        {ep.consecutive_failures} failures
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex gap-1 ml-2">
                  <button
                    onClick={() => viewDeliveries(ep.id)}
                    className="px-2 py-1 rounded text-xs text-gray-600 hover:bg-gray-100"
                    aria-label={`View deliveries for ${ep.url}`}
                  >
                    Logs
                  </button>
                  <button
                    onClick={() => deleteEndpoint(ep.id)}
                    className="px-2 py-1 rounded text-xs text-red-600 hover:bg-red-50"
                    aria-label={`Delete webhook endpoint ${ep.url}`}
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Delivery log */}
              {selectedEndpoint === ep.id && (
                <div className="ml-4 mt-2 mb-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <h3 className="text-xs font-medium text-gray-700 mb-2">Recent Deliveries</h3>
                  {loadingDeliveries ? (
                    <p className="text-xs text-gray-400">Loading…</p>
                  ) : deliveries.length === 0 ? (
                    <p className="text-xs text-gray-500">No deliveries yet.</p>
                  ) : (
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {deliveries.map((d) => (
                        <div key={d.id} className="flex items-center justify-between text-xs py-1">
                          <span className="text-gray-700">{d.event_type}</span>
                          <div className="flex items-center gap-2">
                            <span className={d.status && d.status < 300 ? 'text-green-600' : 'text-red-500'}>
                              {d.status ?? 'failed'}
                            </span>
                            <span className="text-gray-400">
                              {d.attempts} attempt{d.attempts !== 1 ? 's' : ''}
                            </span>
                            <span className="text-gray-400">
                              {new Date(d.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedEndpoint(null)}
                    className="mt-2 text-xs text-gray-500 hover:text-gray-700"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
