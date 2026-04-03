import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { submitFeedback } from '@/lib/feedback/submit'
import { validateCsrfToken } from '@/lib/security/csrf'

const feedbackSchema = z.object({
  type: z.enum(['bug', 'feature', 'other']),
  message: z.string().min(10).max(2000),
})

export async function POST(request: NextRequest) {
  // CSRF validation
  const csrfToken = request.headers.get('x-csrf-token')
  if (!csrfToken || !validateCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 403 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const body = await request.json()
  const parsed = feedbackSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  try {
    await submitFeedback({ type: parsed.data.type, message: parsed.data.message, userId: user?.id })
    return NextResponse.json({ ok: true })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
