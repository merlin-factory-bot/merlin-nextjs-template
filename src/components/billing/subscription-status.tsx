import { createClient } from '@/lib/supabase/server'

export async function SubscriptionStatus() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('status, current_period_end, trial_end, paused_at')
    .eq('user_id', user.id)
    .single()

  const isActive = subscription?.status === 'active'
  const isTrialing = subscription?.status === 'trialing'
  const isPaused = subscription?.status === 'paused'
  const isPastDue = subscription?.status === 'past_due'

  if (!isActive && !isTrialing && !isPaused && !isPastDue) {
    return (
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
          Inactive
        </span>
      </div>
    )
  }

  const badgeStyles = isPaused
    ? 'bg-yellow-100 text-yellow-800'
    : isPastDue
      ? 'bg-red-100 text-red-800'
      : isTrialing
        ? 'bg-blue-100 text-blue-800'
        : 'bg-green-100 text-green-800'

  const label = isPaused
    ? 'Paused'
    : isPastDue
      ? 'Past Due'
      : isTrialing
        ? 'Trial'
        : 'Active'

  return (
    <div className="flex items-center gap-2">
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeStyles}`}
      >
        {label}
      </span>
      {isTrialing && subscription?.trial_end && (
        <span className="text-xs text-gray-500">
          Trial ends {new Date(subscription.trial_end).toLocaleDateString()}
        </span>
      )}
      {isPaused && subscription?.paused_at && (
        <span className="text-xs text-gray-500">
          Paused {new Date(subscription.paused_at).toLocaleDateString()}
        </span>
      )}
      {isActive && subscription?.current_period_end && (
        <span className="text-xs text-gray-500">
          Renews {new Date(subscription.current_period_end).toLocaleDateString()}
        </span>
      )}
    </div>
  )
}
