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


## Independent replay preflight

Use a trusted checkout of the preflight implementation, not code from a downloaded artifact. Retrieve the artifact from the successful, authenticated GitHub run and inspect the exact run ID, attempt, repository, checkout SHA and artifact identity. Extract safely into a fresh local directory. Obtain the expected candidate digest from the reviewed package and retain it in the reviewer record; the unsigned digest is not proof of origin.

```sh
python3 scripts/wallet-proof-preflight.py /path/to/extracted-evidence \
  --commit REVIEWED_CHECKOUT_SHA --run REVIEWED_RUN_ID \
  --attempt REVIEWED_ATTEMPT --candidate-sha256 REVIEWED_DIGEST
```

The tool checks the fixed manifest, all member hashes against committed Git bytes and the extracted package, and prevents promotion from the unsigned candidate. It does not authenticate GitHub, interpret proof logs as truth or execute the downloaded olean. After preflight, in a separate approved isolated environment with Lean 4.36.0 installed, rebuild WalletPolicy from the reviewed commit and replay the separately reviewed audit against the freshly built module. Record actual kernel version, output, statement types, axiom dependencies and exit status; compare against independent reviewer-approved specifications. Do not use the downloaded compiled module as the trusted checker. Until that replay occurs, kernel replay remains pending. The hosted prover, AXIOM and HADES stages remain separate.
