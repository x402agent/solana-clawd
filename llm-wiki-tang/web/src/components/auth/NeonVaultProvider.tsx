'use client'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useUserStore, useKBStore } from '@/stores'
import { apiFetch } from '@/lib/api'
import { neonAuthClient } from '@/lib/neon/client'

export function NeonVaultProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const path = usePathname()
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true, refreshing = false
    // Clear legacy persisted bearer tokens before loading any tenant data.
    try { localStorage.removeItem('llmwiki:user') } catch {}
    useUserStore.getState().signOut()
    useKBStore.setState({ knowledgeBases: [], loading: false, error: null })
    async function sync() {
      if (refreshing || !active) return
      refreshing = true
      try {
        const { data } = await neonAuthClient.getSession()
        if (!data?.user) {
          if (active) { useUserStore.getState().signOut(); useKBStore.setState({ knowledgeBases: [], loading: false, error: null }); setReady(false); router.replace('/login'); router.refresh() }
          return
        }
        const token = await neonAuthClient.getJWTToken()
        if (!token) throw new Error('Missing session JWT')
        const me = await apiFetch<{id:string;email:string;onboarded:boolean}>('/v1/me',token)
        if (!me.id) throw new Error('Vault identity unavailable')
        if (!active) return
        const state = useUserStore.getState()
        if (state.user?.id && state.user.id !== me.id) useKBStore.setState({ knowledgeBases: [], loading: false, error: null })
        const first = state.user?.id !== me.id
        state.setUser({id:me.id,email:me.email}); state.setAccessToken(token); state.setOnboarded(me.onboarded); state.setAuthLoading(false)
        setFailed(false); setReady(true)
        if(first) void useKBStore.getState().fetchKBs()
      } catch {
        if (active) { useUserStore.getState().signOut(); useKBStore.setState({knowledgeBases:[],loading:false,error:null}); setReady(false); setFailed(true) }
      } finally { refreshing = false }
    }
    void sync()
    const interval = window.setInterval(sync, 30000)
    window.addEventListener('focus',sync)
    return () => { active=false; window.clearInterval(interval); window.removeEventListener('focus',sync) }
  }, [router])
  const onboarded = useUserStore(s=>s.onboarded)
  useEffect(()=>{ if(ready && onboarded===false && path!='/onboarding') router.replace('/onboarding') },[ready,onboarded,path,router])
  if (!ready) return <div className="p-8">{failed ? 'Vault access could not be verified. Check your email verification and try again.' : 'Verifying Vault session…'} {failed && <a className="underline" href="/login">Sign in</a>}</div>
  return <>{children}</>
}
