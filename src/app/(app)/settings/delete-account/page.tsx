import { createClient } from '@/lib/supabase/server'
import { DeleteAccountClient } from './delete-account-client'

export default async function DeleteAccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('user_id', user!.id)
    .in('status', ['active', 'trialing'])
    .single()

  const hasActiveSubscription = !!subscription
  const previewMode = process.env.PREVIEW_MODE === 'true'

  return (
    <DeleteAccountClient
      hasActiveSubscription={hasActiveSubscription}
      previewMode={previewMode}
    />
  )
}
