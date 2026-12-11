# Wallet policy evidence (independent CI)
Receipt: evidence/clawd-wallet-policy-evidence.json
SHA-256: c043149af6dca36f80ed4f6d664ba2d2c558e7fec2c87d96c9157517bdc4ee62

Verified official Lean 4.36.0 kernel output and axiom artifact from Actions run 48856605464. Seven abstract policy theorems passed; no axiom dependencies. No runtime refinement or hosted prover attestation is claimed.

Proposed Solana memo (not submitted):
clawd:wallet-policy:v1:sha256:c043149af6dca36f80ed4f6d664ba2d2c558e7fec2c87d96c9157517bdc4ee62

Publish only using an independently reviewed signer and a memo-only transaction; verify finalized readback, network and signature. No signing keys in CI. No publication claimed.

Advisory candidate from run 48858111373: 5 findings (0 critical, 1 high, 4 moderate). Remaining high finding is a different ws 8.x installation, not ethers' patched copy. The four moderate findings are the Solana/Jayson dependency chain. Full audit remains failing. Build AgentWallet before root tsc to produce required declaration files.
