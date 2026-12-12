'use client'
import { createAuthClient } from '@neon/auth/next'

export const neonAuthClient = createAuthClient()

// The Next.js Better Auth client exposes token(), not the adapter-only getJWTToken().
export async function getVaultJWT(): Promise<string> {
  const { data, error } = await neonAuthClient.token()
  if (error || !data || typeof data.token !== 'string' || !data.token) {
    throw new Error('Unable to obtain authenticated Vault JWT')
  }
  return data.token
}
