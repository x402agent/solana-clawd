import { getNeonAuth } from '@/lib/neon/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
type Handlers = ReturnType<ReturnType<typeof getNeonAuth>['handler']>
export const GET: Handlers['GET'] = (...args) => {
  if (process.env.NEXT_PUBLIC_AUTH_PROVIDER !== 'neon') return Promise.resolve(NextResponse.json({ error: 'Not found' }, { status: 404 }))
  return getNeonAuth().handler().GET(...args)
}
export const POST: Handlers['POST'] = (...args) => {
  if (process.env.NEXT_PUBLIC_AUTH_PROVIDER !== 'neon') return Promise.resolve(NextResponse.json({ error: 'Not found' }, { status: 404 }))
  return getNeonAuth().handler().POST(...args)
}
