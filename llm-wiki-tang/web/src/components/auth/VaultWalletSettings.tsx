'use client'

import dynamic from 'next/dynamic'
import { WalletConnectButton } from './WalletConnectButton'

const PrivyWalletPanel = dynamic(() => import('./PrivyWalletPanel'), {
  ssr: false,
  loading: () => <p className="text-sm text-muted-foreground">Loading wallet connector…</p>,
})

export function VaultWalletSettings() {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID
  const phantomEnabled = !!process.env.NEXT_PUBLIC_PHANTOM_APP_ID
  return <section className="space-y-4">
    <h2 className="text-base font-medium">Solana wallets</h2>
    <p className="text-sm text-muted-foreground">Wallet connections are optional and separate from your Vault sign-in. Connected addresses are not verified account ownership.</p>
    {appId ? <PrivyWalletPanel appId={appId} /> : <p className="text-sm text-muted-foreground">Privy is not configured.</p>}
    {phantomEnabled && <WalletConnectButton />}
    <p className="text-xs text-muted-foreground">No transaction signing, transfers, or wallet-based Vault authorization are enabled here.</p>
  </section>
}
