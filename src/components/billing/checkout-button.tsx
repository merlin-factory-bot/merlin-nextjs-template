'use client'

import { trackCheckoutStarted } from '@/lib/analytics/telemetry'

interface CheckoutButtonProps {
  priceId: string
  planName?: string
  price?: number
  billingInterval?: 'monthly' | 'annual'
  label?: string
}

export function CheckoutButton({
  priceId,
  planName = 'unknown',
  price = 0,
  billingInterval = 'monthly',
  label = 'Upgrade',
}: CheckoutButtonProps) {
  async function handleCheckout() {
    await trackCheckoutStarted({
      plan_name: planName,
      price,
      billing_interval: billingInterval,
    })

    const csrfToken = document.cookie
      .split('; ')
      .find((c) => c.startsWith('csrf-token='))
      ?.split('=')[1]

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken && { 'x-csrf-token': csrfToken }),
      },
      body: JSON.stringify({ priceId }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
  }

  return (
    <button
      onClick={handleCheckout}
      className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
    >
      {label}
    </button>
  )
}
