import { NextResponse } from 'next/server'
import {
  checkDatabase,
  checkAuth,
  checkStripe,
  checkExternal,
} from '@/lib/health-checks'

export const dynamic = 'force-dynamic'

export async function GET() {
  const [database, auth, stripe, external] = await Promise.all([
    checkDatabase(),
    checkAuth(),
    checkStripe(),
    checkExternal(),
  ])

  const checks = { database, auth, stripe, external }

  let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy'

  if (database.status === 'fail' || auth.status === 'fail') {
    status = 'unhealthy'
  } else if (stripe.status === 'fail' || external.status === 'fail') {
    status = 'degraded'
  }

  const body = {
    status,
    timestamp: new Date().toISOString(),
    checks,
  }

  return NextResponse.json(body, {
    status: status === 'healthy' ? 200 : 503,
  })
}
