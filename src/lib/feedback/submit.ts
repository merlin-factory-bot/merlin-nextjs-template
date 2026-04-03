import { createClient } from '@supabase/supabase-js'

export async function submitFeedback({
  type,
  message,
  userId,
}: {
  type: 'bug' | 'feature' | 'other'
  message: string
  userId?: string
}) {
  const merlinSupabase = createClient(
    process.env.MERLIN_SUPABASE_URL!,
    process.env.MERLIN_SUPABASE_SERVICE_KEY!
  )

  const { error } = await merlinSupabase.from('product_feedback').insert({
    product_id: process.env.MERLIN_PRODUCT_ID,
    type,
    message,
    user_id: userId ?? null,
  })

  if (error) throw error
}
