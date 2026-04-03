import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { verifyToken } from '@/lib/verification-token'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const isPreview = process.env.PREVIEW_MODE === 'true'

  if (!isPreview) {
    const token = request.nextUrl.searchParams.get('token')
    if (!token) return NextResponse.json({ error: 'Verification token required' }, { status: 400 })

    const payload = verifyToken(token)
    if (!payload || payload.action !== 'export' || payload.userId !== user.id) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 })
    }
  }

  const [profileResult, subscriptionsResult, consentResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', user.id).single(),
    supabase.from('subscriptions').select('*').eq('user_id', user.id),
    supabase.from('consent_records').select('*').eq('user_id', user.id).single(),
  ])

  const exportDate = new Date().toISOString()
  const exportDateShort = exportDate.split('T')[0]

  const exportData = {
    export_metadata: {
      exported_at: exportDate,
      data_categories: ['identity', 'contact', 'billing', 'consent', 'usage'],
      processing_purposes: ['service_delivery', 'billing', 'analytics', 'legal_compliance'],
      third_parties: ['Supabase', 'Stripe', 'Jitsu', 'Vercel'],
      retention_policy: 'Data retained while account active, deleted within 30 days of account deletion',
    },
    user: {
      id: user.id,
      email: user.email,
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at,
    },
    profile: profileResult.data ?? null,
    subscriptions: subscriptionsResult.data ?? [],
    consent: consentResult.data ?? null,
  }

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="data-export-${exportDateShort}.json"`,
      'Cache-Control': 'no-store',
    },
  })
}
