import { jitsuAnalytics } from '@jitsu/js'

export const jitsu = jitsuAnalytics({
  writeKey: process.env.NEXT_PUBLIC_JITSU_WRITE_KEY!,
  host: process.env.NEXT_PUBLIC_JITSU_HOST,
})
