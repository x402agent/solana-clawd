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


## Attestation lane (separate toolchain)

The attestation kernel workflow uses the existing Lean 4.15.0 project and nine locked dependency revisions, including Mathlib 9837ca9d65d9de6fad1ef4381750ca688774e608. No dependency update or proof statement change is intended. It obtains the upstream Mathlib cache, builds, checks the source with warnings as errors, imports the built module in AttestationAudit.lean, and requires all five named axiom reports. It checks dependency checkout revisions and committed input hashes before producing an unsigned candidate index and raw logs. Cache contents and dependency working trees are not independently reproduced or authenticated by the revision check. A separate trusted isolated build is still required.

The five model properties concern signer-list authority, schema status authority, membership for creation, successful closure and terminal closed state. They do not establish deployed SAS behavior or Rust/sBPF refinement. Statement application compatibility is not independent statement approval. CI pending; no live proof claim or certificate. The wallet preflight accepts only the wallet schema. A separate attestation preflight checks the exact five-theorem inventory, nine locked revisions, committed source and evidence hashes, and consistency of the recorded allowlisted axiom report. It does not authenticate or replay the kernel. Use `python3 scripts/attestation-proof-preflight.py` with the same explicit arguments as the wallet command, using the independently reviewed attestation run and digest. Both tools must be executed from a trusted checkout. No acceptance from self-reported status.


## Wallet CI observation — run 49390962340

[Successful CI run](https://github.com/x402agent/solana-clawd/actions/runs/49390962340), attempt 1, artifact 16809122740. The archive was downloaded and its actual SHA-256 matched GitHub metadata. All five evidence member digests, the candidate digest and sidecar, and all four committed source digests matched. The candidate checkout is the PR test merge commit d9500fcebddb5b30c4330f7ba6a242e90c8d559d, whose parents match the reviewed base and head. The retained log reports all seven wallet theorems without axiom dependencies. See [observation record](../evidence/wallet-policy-ci-observation-49390962340.json). This is an unsigned observation, not a formal admission or independent kernel replay receipt. The compiled module was not executed. No independent statement approval or runtime correspondence is established. Lean Client/hosted prover tools were not available in the reviewing environment; obtain a trusted isolated replay before submitting to AXIOM/HADES. Attestation CI remains pending at the time of this observation. No service jobs or on-chain actions were submitted.


## Fresh wallet kernel replay (public CI)

A second workflow, Wallet fresh kernel replay, recompiles the exact wallet source hash from the recorded CI evidence in a fresh runner and imports the newly built module into a separately maintained statement-compatibility fixture. It checks the exact reported Lean compiler version and requires all seven axiom-free reports. It retains the new module, logs and a replay observation with the original candidate digest and current checker/fixture hashes. No downloaded proof module is executed. A change in the pinned source hash stops the job and requires a reviewed new baseline.

This is a second execution environment under the same repository control, not independent reviewer approval, an egress-denied sandbox, Lean Client service replay, or AXIOM/HADES certification. The installer itself is downloaded from the official site; its bytes are not independently pinned. The job uses a standard public GitHub runner, no service credentials and no hosted proof requests. Only a genuine successful run and checked artifact can establish the scoped fresh replay result. All release and transaction gates stay closed.
