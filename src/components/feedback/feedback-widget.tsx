'use client'

import { useState } from 'react'

type FeedbackType = 'bug' | 'feature' | 'other'

export function FeedbackWidget() {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<FeedbackType>('bug')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, message }),
    })
    setLoading(false)
    setSubmitted(true)
    setTimeout(() => {
      setOpen(false)
      setSubmitted(false)
      setMessage('')
      setType('bug')
    }, 1500)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 bg-black text-white text-sm px-4 py-2 rounded-full shadow-lg hover:bg-gray-800 transition-colors z-50"
      >
        Feedback
      </button>

      {open && (
        <div className="fixed inset-0 flex items-end justify-end p-6 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-80 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Send feedback</h3>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
            </div>

            {submitted ? (
              <p className="text-sm text-green-600 py-4 text-center">Thanks for your feedback!</p>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as FeedbackType)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700"
                >
                  <option value="bug">Bug</option>
                  <option value="feature">Feature request</option>
                  <option value="other">Other</option>
                </select>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your feedback..."
                  rows={4}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 resize-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-white text-sm py-2 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
