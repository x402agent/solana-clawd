'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { neonAuthClient } from '@/lib/neon/client'
import { apiFetch } from '@/lib/api'

function host(value: string) { try { return new URL(value).host || new URL(value).protocol } catch { return 'Invalid or missing URL' } }
export function NeonConsent() {
  const params = useSearchParams()
  const clientId = params.get('client_id') || ''
  const resource = params.get('resource') || ''
  const scopes = params.get('scope') || ''
  const redirect = params.get('redirect_uri') || ''
  const [details,setDetails] = useState<{client_name?:string;client_uri?:string}|null>(null)
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const expected = process.env.NEXT_PUBLIC_MCP_URL
  useEffect(()=>{
    let alive=true
    async function load(){
      try {
        const {data}=await neonAuthClient.getSession()
        if(!data?.user){setError('Sign in again through your MCP client.');return}
        const token=await neonAuthClient.getJWTToken()
        if(!token) throw new Error('Missing session')
        await apiFetch('/v1/me',token)
        if(!clientId||!redirect||!expected||resource!==expected) throw new Error('Unexpected OAuth resource or request')
        const res=await fetch('/api/auth/oauth2/public-client?client_id='+encodeURIComponent(clientId),{cache:'no-store',credentials:'same-origin'})
        if(!res.ok) throw new Error('Client details unavailable')
        const d=await res.json()
        if(alive)setDetails(d)
      }catch(e){if(alive)setError(e instanceof Error?e.message:'Unable to validate request')}
    }
    void load();return()=>{alive=false}
  },[clientId,resource,redirect,expected])
  async function respond(accept:boolean){
    if(busy||!details||error)return
    setBusy(true)
    try{
      const result=await neonAuthClient.oauth2.consent({accept})
      if(result.error)throw new Error(result.error.message||'Consent failed')
    }catch(e){setError(e instanceof Error?e.message:'Consent failed');setBusy(false)}
  }
  return <main className="mx-auto max-w-md space-y-4 p-8">
    <h1 className="text-xl font-bold">Authorize access to Clawd Vault</h1>
    {error&&<p role="alert" className="text-destructive">{error}</p>}
    {details?<><p>Client: {details.client_name||clientId} (self-reported name)</p><p>Client ID: {clientId}</p><p>Client host: {details.client_uri?host(details.client_uri):'Not supplied'}</p><p>Redirect host: {host(redirect)}</p><p className="break-all">Resource: {resource}</p><p>Requested scopes: {scopes||'None'}</p><p>Approval may allow reading, creating, editing and archiving your Vault research. A client name does not establish its identity. Loopback clients run on your device.</p><div className="flex gap-3"><button disabled={busy||!!error} className="rounded border p-2" onClick={()=>respond(false)}>Deny</button><button disabled={busy||!!error} className="rounded bg-primary p-2 text-primary-foreground" onClick={()=>respond(true)}>Approve</button></div></>:!error?<p>Checking request…</p>:null}
  </main>
}
