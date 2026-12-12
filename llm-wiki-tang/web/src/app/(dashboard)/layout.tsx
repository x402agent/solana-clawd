import { getNeonAuth } from '@/lib/neon/server'
import { NeonVaultProvider } from '@/components/auth/NeonVaultProvider'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { AuthProvider } from '@/components/auth/AuthProvider'

// Authenticated pages must render at request time, not with build-time secrets.
export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NEXT_PUBLIC_AUTH_PROVIDER === "neon") {
    const { data } = await getNeonAuth().getSession()
    if (!data?.user) redirect('/login')
    return <NeonVaultProvider><AppShell>{children}</AppShell></NeonVaultProvider>
  }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <AuthProvider userId={user.id} email={user.email!}>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  )
}
