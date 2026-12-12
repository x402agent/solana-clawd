import 'server-only'
import { createNeonAuth } from '@neon/auth/next/server'

let instance: ReturnType<typeof createNeonAuth> | undefined

export function getNeonAuth() {
  if (!instance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL
    const secret = process.env.NEON_AUTH_COOKIE_SECRET
    if (!baseUrl || !secret || secret.length < 32) {
      throw new Error('Neon Auth server configuration is missing')
    }
    instance = createNeonAuth({ baseUrl, cookies: { secret, sessionDataTtl: 60 } })
  }
  return instance
}
