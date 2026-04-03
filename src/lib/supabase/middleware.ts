import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { checkAccountLock } from '@/lib/security/account-lock'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  if (!user && pathname.startsWith('/dashboard')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user && pathname === '/login') {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  if (user?.email && !pathname.startsWith('/account-locked') && !pathname.startsWith('/api/')) {
    try {
      const lockStatus = await checkAccountLock(user.email)
      if (lockStatus.locked) {
        const url = request.nextUrl.clone()
        url.pathname = '/account-locked'
        url.searchParams.set('minutes', String(lockStatus.minutesRemaining ?? 0))
        return NextResponse.redirect(url)
      }
    } catch (err) {
      // Fail-open: a DB error must not lock out all users. Log and continue.
      console.error('[account-lock] Failed to check lock status:', err)
    }
  }

  return supabaseResponse
}
