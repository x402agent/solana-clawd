# CLAWD formal verification pipeline — first evidence lane

Research-only handoff. No deployment, signing, trading, custody authorization or attestation submission.

| Stage | Target | Current scope |
| --- | --- | --- |
| Source and specification | WalletPolicy.lean and WalletPolicyAudit.lean | Seven abstract authorization/publication properties; independent statement approval pending |
| Lean kernel | Wallet Lean kernel verification workflow, Lean 4.36.0 | Build, separate statement compatibility checks and complete axiom audit; await this revision's CI |
| Lean Client | Independent isolated replay | Recompute all candidate digests, inspect exact statement types and audit axioms; pending |
| Hosted prover | https://prove.lean.trading | Optional candidate generation or check after authenticated service/retention/cost review; pending |
| AXIOM | [Verification protocol](https://github.com/Solizardking/lean-primitives/blob/main/VERIFY.md) | Independently authenticated admission of exact reviewed evidence; pending |
| HADES | Independent reproduction and certification | Pending; no certification asserted |
| Solana evidence | Finalized readback only after separate authorization | Disabled |

The CI job prepares an artifact named wallet-lean-kernel-evidence with raw kernel/version/axiom logs, the compiled Lean module and a candidate JSON index binding the checkout revision, source hashes, artifact hashes and workflow attempt. Failed jobs may upload partial logs; absence of candidate.json or a successful trusted job conclusion means no candidate acceptance. The candidate is unsigned and is not an AXIOM protocol receipt. Retrieve the exact artifact through trusted CI, verify the run conclusion, recompute every digest and replay with a separately trusted checker. Never accept a candidate solely from its own status fields. On missing or mismatched evidence: UNKNOWN / BEACH.

The audit imports the proof module and checks explicit theorem applications against stated expected types; it is not independent reviewer approval, exact elaborated type equivalence, nor a correspondence proof of TypeScript behavior. GitHub CI is not an independently controlled, egress-denied proof sandbox. No hosted requests are issued automatically. A prover may propose a proof, but cannot authorize its own result.

## Next lanes

1. Wallet implementation correspondence: freeze reviewed types and model-to-runtime relation, establish coverage of public entrypoints and migration paths.
2. Attestation lifecycle: retain the existing Lean 4.15.0 / mathlib v4.15.0 project; pin the dependency closure and independently audit its five existing theorem statements before replay.
3. Runtime, SDK, router and MCP: specify bounded properties and corresponding implementation semantics before generating proofs. Distribution tests and compilation are not proofs.
4. Kani and on-chain programs: establish harness coverage and executable refinement separately; no blanket platform verification.

The existing formal_verification/gate.ts is not invoked by this lane; it has separate attestation behavior. No private material, wallet credentials or service tokens are required by this evidence workflow.
