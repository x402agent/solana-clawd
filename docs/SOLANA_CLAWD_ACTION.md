# Solana Clawd Action

One GitHub entry point, with separate verdicts for the build, hosted prover, AXIOM admission, HADES reproduction and devnet preview. This bootstrap is not a completed deployment pipeline.

## What works in this draft

- Offline action checks plus a separate job that calls the existing pinned Lean 4.36.0 WalletPolicy replay. Only its replay JSON and checksum are retained by the lane. Its result is not proof about the PR binary. No PR source is sent to the hosted prover.
- Explicit manual, default-branch smoke check against the fixed public fixture at https://prover.lean.trading/v1/demo/verify. This sends an empty JSON object, never source, binaries, keys or wallet material.
- Strict result classification and a fail-closed release state. A positive fixture result is a provider observation about that fixture, not a proof of a PR, deployed executable, or production readiness. Missing, malformed and rejected answers do not pass.

Use the action from a repository workflow after checking out an exact reviewed ref (and with Node 24 available):

```yaml
- uses: ./.github/actions/solana-clawd
```

## Wire the real release pipeline

1. **Build:** Select the first program and its exact build toolchain. Compile on a fresh secretless runner. Bind repository, full commit, workflow attempt, SHA-256 of the ELF, manifest and reviewed theorem statement digests. Retain binaries and raw evidence privately. Do not execute code or scripts from a downloaded artifact in a privileged job.
2. **Prover:** Use prover.lean.trading for the exact reviewed Lean source. First provision a scoped CI identity and approve what can leave the repo, job isolation and retention. Verify the actual API contract, pinned Lean/toolchain and reviewed theorem/axiom inventory. A hosted worker response is not independent certification.
3. **AXIOM:** Submit that exact evidence subject to an authenticated intake, then verify the receipt issuer and subject. Missing, expired, mismatched or unauthenticated receipts block promotion.
4. **HADES:** Independently rebuild and replay, compare exact subject digests, and verify the reviewer receipt and scope. Reusing the prover result is not independent reproduction.
5. **Devnet preview:** After the previous gates, pass a separately approved artifact to a devnet-only deployment broker. No signer in PR jobs. Use a per-repo/PR lease and one sticky status comment; update that lease only for the latest verified revision. Cleanup closes only the recorded preview using the broker's preview authority, with a lease expiry as backstop. Rent is funded by the broker or explicitly approved devnet-only funding, not magically free. Mainnet, Squads and treasury operations are not part of the action.

Do not wire privileged steps to unreviewed PR code or allow the candidate to define its verifier policy. Use [GitHub's security guidance](https://docs.github.com/en/actions/reference/security/secure-use) and [AXIOM's verification contract](https://github.com/Solizardking/lean-primitives/blob/main/VERIFY.md). The HADES public portal is read-only; it is not a certification API.
