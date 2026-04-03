import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { withResilience } from '@/lib/resilience'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}

export async function resilientQuery<T>(
  queryFn: () => PromiseLike<{ data: T; error: any }>
): Promise<T> {
  const result = await withResilience(async () => {
    const { data, error } = await queryFn()
    if (error) throw error
    return data
  })
  return result
}
