import { createClient } from '@supabase/supabase-js'

export async function reportError(error: unknown, context?: Record<string, unknown>) {
  const merlinSupabase = createClient(
    process.env.MERLIN_SUPABASE_URL!,
    process.env.MERLIN_SUPABASE_SERVICE_KEY!
  )

  const message = error instanceof Error ? error.message : String(error)
  const stack = error instanceof Error ? error.stack : undefined

  await merlinSupabase.from('product_errors').insert({
    product_id: process.env.MERLIN_PRODUCT_ID,
    message,
    stack,
    context: context ?? null,
  })
}
