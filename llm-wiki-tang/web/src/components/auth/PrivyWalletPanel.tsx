'use client'

import { useState } from 'react'
import { PrivyProvider, useConnectWallet, usePrivy } from '@privy-io/react-auth'
import { toSolanaWalletConnectors, useWallets } from '@privy-io/react-auth/solana'

function WalletPanel() {
  const { ready: privyReady } = usePrivy()
  const { wallets, ready } = useWallets()
  const [error, setError] = useState('')
  const { connectWallet } = useConnectWallet({
    onSuccess: () => setError(''),
    onError: () => setError('Wallet connection was canceled or unsuccessful.'),
  })
  return <div className="space-y-3 rounded-lg border border-border p-4">
    <button type="button" disabled={!ready || !privyReady} onClick={() => { setError(''); connectWallet() }} className="rounded-lg border border-purple-500/40 px-4 py-2 text-sm hover:bg-accent disabled:opacity-50">
      {ready && privyReady ? 'Connect Solana wallet with Privy' : 'Initializing Privy…'}
    </button>
    {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    {ready && wallets.map(wallet => <div key={wallet.address} className="space-y-1">
      <p className="text-xs text-muted-foreground">Connected address (not bound to Vault identity)</p>
      <code className="break-all text-xs">{wallet.address}</code>
      <button type="button" className="block text-xs underline" onClick={async () => { try { await wallet.disconnect() } catch { setError('Unable to disconnect wallet.') } }}>Disconnect</button>
    </div>)}
  </div>
}

export default function PrivyWalletPanel({ appId }: { appId: string }) {
  return <PrivyProvider appId={appId} config={{
    appearance: { theme: 'dark', walletChainType: 'solana-only' },
    externalWallets: { solana: { connectors: toSolanaWalletConnectors({ shouldAutoConnect: false }) } },
    embeddedWallets: { solana: { createOnLogin: 'off' }, ethereum: { createOnLogin: 'off' } },
  }}><WalletPanel /></PrivyProvider>
}
