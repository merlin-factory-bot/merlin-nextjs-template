import { SubscriptionStatus } from '@/components/billing/subscription-status'
import { CheckoutButton } from '@/components/billing/checkout-button'
import { PortalButton } from '@/components/billing/portal-button'
import { NotificationPreferences } from '@/components/settings/notification-preferences'
import { SessionManager } from '@/components/settings/session-manager'
import { SettingsClient } from './settings-client'
import { createClient } from '@/lib/supabase/server'

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ upgrade?: string }>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: subscription } = user
    ? await supabase
        .from('subscriptions')
        .select('stripe_customer_id, status')
        .eq('user_id', user.id)
        .single()
    : { data: null }

  const canManageBilling = !!subscription?.stripe_customer_id
    && subscription.status !== 'canceled'
    && subscription.status !== 'incomplete_expired'

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold text-gray-900 mb-8">Settings</h1>

        <div className="space-y-4">
          {/* Subscription */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-medium text-gray-900">Subscription</h2>
                <div className="mt-1">
                  <SubscriptionStatus />
                </div>
              </div>
              <div className="flex gap-2">
                {canManageBilling && <PortalButton />}
                {params.upgrade && (
                  <CheckoutButton
                    priceId={process.env.NEXT_PUBLIC_STRIPE_PRICE_ID ?? ''}
                    label="Upgrade now"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Notifications */}
          <NotificationPreferences />

          {/* Sessions */}
          <SessionManager />

          {/* Privacy, Export, Delete — client sections */}
          <SettingsClient />
        </div>
      </div>
    </div>
  )
}
