import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { validateCsrfToken } from '@/lib/security/csrf'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: record } = await supabase
    .from('consent_records')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return NextResponse.json({ record })
}

export async function POST(request: NextRequest) {
  const csrfToken = request.headers.get('x-csrf-token')
  if (!csrfToken || !validateCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 403 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { analytics_enabled, marketing_enabled, do_not_sell, gpc_detected } = body

  const { data: record, error } = await supabase
    .from('consent_records')
    .upsert(
      {
        user_id: user.id,
        ...(analytics_enabled !== undefined && { analytics_enabled }),
        ...(marketing_enabled !== undefined && { marketing_enabled }),
        ...(do_not_sell !== undefined && { do_not_sell }),
        ...(gpc_detected !== undefined && { gpc_detected }),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ record })
}
