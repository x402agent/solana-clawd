'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { neonAuthClient } from '@/lib/neon/client'

export function NeonAuthForm({ signup = false }: { signup?: boolean }) {
  const router = useRouter()
  const params = useSearchParams()
  const oauth = params.has('client_id')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!oauth || signup) return
    neonAuthClient.getSession().then(({ data }) => {
      if (data?.user) return neonAuthClient.oauth2.continue({ selected: true })
    }).catch(() => setError('Unable to resume authorization. Retry sign-in.'))
  }, [oauth, signup])
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      if (signup) {
        const result = await neonAuthClient.signUp.email({ email, password, name, callbackURL: '/login' })
        if (result.error) throw new Error(result.error.message || 'Registration failed')
        setNotice('Check your email to verify your account before signing in.')
      } else {
        const result = await neonAuthClient.signIn.email({ email, password })
        if (result.error) throw new Error(result.error.message || 'Sign-in failed')
        if (!oauth) { router.replace('/wikis'); router.refresh() }
        else setNotice('Continuing authorization with Neon Auth…')
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Authentication failed') }
    finally { setBusy(false) }
  }
  async function google() {
    setError('')
    try {
      const result = await neonAuthClient.signIn.social({ provider: 'google', callbackURL: oauth ? '/login' + window.location.search : '/wikis' })
      if (result.error) throw new Error(result.error.message || 'Google sign-in failed')
    } catch (err) { setError(err instanceof Error ? err.message : 'Google sign-in failed') }
  }
  return <main className="flex min-h-screen items-center justify-center p-8"><div className="w-full max-w-sm space-y-5">
    <h1 className="text-2xl font-bold">{signup ? 'Create your Clawd Vault account' : 'Sign in to Clawd Vault'}</h1>
    <button type="button" onClick={google} className="w-full rounded-lg border p-3">Continue with Google</button>
    <form onSubmit={submit} className="space-y-4">
      {signup && <label className="block">Name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full rounded border bg-background p-2" /></label>}
      <label className="block">Email<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded border bg-background p-2" /></label>
      <label className="block">Password<input type="password" required minLength={8} autoComplete={signup?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded border bg-background p-2" /></label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-primary p-3 text-primary-foreground">{busy?'Working…':signup?'Create account':'Sign in'}</button>
    </form>
    <a className="underline" href={signup?'/login':'/signup'}>{signup?'Already registered? Sign in':'Create an account'}</a>
  </div></main>
}
