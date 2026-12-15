# npm distribution and formal release evidence

Baseline reviewed: `a9c377c487129defd943e7a6c9bbdc14bb960359` on `newnew` (2026-12-15). The older `main` branch is not the release source. GitHub returned no Release objects at review time. The green push workflow was CodeQL, not a full build. No publication or chain transaction is authorized by this document.

## Known blockers

- Root manifest is `solana-clawd@1.7.0`; the first live inventory found npm latest 1.8.2. Registry ownership and independently verified provenance remain unconfirmed.
- `packages/clawd-perps` is 1.5.0, while `sdk/packages/clawd-perps` is 1.0.0; the duplicate publishing surfaces need an explicit canonical source.
- Several manifests point to a website or a different repository, have missing source-directory metadata, or lack an explicit pack allowlist. Confirm ownership and licensing before changing metadata or publishing. Do not republish vendored or separately maintained projects.
- Existing isolated distribution CI covers some runtime/SDK/wallet surfaces, not every package. Existing Lean kernel workflows cover specific attestation and wallet-policy models, not universal TypeScript/runtime correctness.

## Read-only inventory

From a clean checkout:

```sh
node scripts/npm-release-inventory.mjs --offline
node scripts/npm-release-inventory.mjs > npm-release-inventory.json
node scripts/npm-release-inventory.mjs --strict
```

The strict mode checks candidate source metadata, exact registry version, latest tag, integrity and presence of attestation metadata, duplicate version agreement and tracked-tree cleanliness. It is not a proof, a signature check or a prepublication gate for a new version. New versions are intentionally absent until published. The explicit candidate list requires maintainer review; other repository manifests may be vendored, private or independently maintained. A 404 is not evidence of ownership, and registry errors are not evidence of absence. Never run publish against this list automatically.

## Required release sequence

1. Confirm npm organization/package ownership, canonical source, license, intended public package, version, release channel and dependency graph. Keep unrelated/vendored packages out of the release. Correct repository metadata and exports only after review; align lockfiles.
2. On the exact commit, use isolated lockfile installs, explicit build/test commands, offline/no-wallet smoke tests, pack allowlist review and fresh consumer tests for every intended package. Never invoke live trading, signing or deployment as smoke tests.
3. Independently rebuild and compare tarball bytes or document and resolve nondeterminism. Record SHA-256 and npm SHA-512 SRI, file lists, toolchain versions and source commit. Run dependency/advisory and license checks; record limitations.
4. Replay the attestation and wallet Lean workflows on the same release commit; audit axioms and retain theorem statements, proof receipts and explicit model/runtime correspondence limitations. Build and prove further properties before claiming them. Keep receipts durable, not solely in expiring CI artifacts.
5. Configure npm Trusted Publishing for the actual canonical repository, approved workflow and protected environment, using supported Node and npm versions (see https://docs.npmjs.com/trusted-publishers/). Require human release approval. Use OIDC rather than long-lived tokens where supported. Do not configure automatic publishing from pull requests.
6. Publish only the reviewed archive for a new immutable version, then verify registry tarball bytes, SRI, provenance identity and source commit independently. Verify dist-tags and install the exact registry version in a clean consumer. Create a matching Git tag and GitHub Release with durable hashes, SBOM, evidence and scope statements. If any gate fails, stop; do not overwrite a published version or silently advance latest.

## Verification terminology

- **Distribution verified:** exact registry artifact and reviewed build are linked by independently checked hashes and provenance.
- **Kernel checked:** a named Lean theorem has a checked proof with its assumptions documented.
- **Runtime refinement verified:** the implementation is proved to satisfy the model under stated assumptions. Passing tests, metadata and provenance cannot substitute for this.

Existing workflows: `runtime-package-distribution.yml`, `sdk-wallet-distribution.yml`, `attestation-lean-kernel.yml`, `wallet-lean-kernel.yml`. The new inventory workflow is read-only and does not publish. Maintainer review and independent artifact verification are outstanding.

## First live registry reconciliation (2026-12-15)

Source: [inventory run 49614334946](https://github.com/x402agent/solana-clawd/actions/runs/49614334946), artifact 16914009118; downloaded ZIP SHA-256 independently matched GitHub: `eeceed180e6b17d230d8ec6aa57e1dd6299b1da0ab747fca07d46c6c1aa2e45f`. The report records clean PR test-merge commit `1f685d7f7fbccabfa23cd68234322ff6463f6a22`, not the final merge SHA. Do not treat this as a newnew release receipt.

Of 20 candidates, nine exact source versions exist, one source version is absent from an existing package, and ten package endpoints returned 404. None of the nine exact versions included attestation metadata. These are observations, not claims of registry ownership or cryptographic provenance.

| Candidate | Source | npm latest | Required decision |
| --- | --- | --- | --- |
| solana-clawd | 1.7.0 | 1.8.2 | Recover latest source before version bump |
| @openclawdsolana/clawd | 1.3.0 | 2.0.0 | Recover latest source and reconcile canonical/legacy code |
| @openclawdsolana/clawd-perps | 1.5.0 | 1.0.0 | Review canonical vs legacy and unpublished candidate |
| clawd-automaton | 0.2.0 | 0.2.1 | Recover latest source and confirm separately maintained project |

The ten absent endpoints are clawd-perps-aggregator, solana-clawd-mcp, clawd-memory, chat-plugins-gateway, plugin-sdk, x402-client, agent-kit, agent-registry, pump-sdk and x402-agent-kit (scopes as recorded in the inventory). A 404 does not establish availability, ownership, or intent to publish.

The next inventory captures latest-version gitHead, repository and integrity separately from the exact source version. Registry outages now fail CI, while expected unpublished candidates remain reportable. The default-branch push workflow records new evidence after relevant changes. Review latest gitHead against Git history and compare packed bytes before selecting release versions; do not downgrade latest, relabel old code as newer releases, or automatically publish absent names.

## Published source recovery (2026-12-15)

Second inventory: [run 49614708883](https://github.com/x402agent/solana-clawd/actions/runs/49614708883), artifact 16915436566, verified ZIP SHA-256 `6213babaa6d32dcbf116a34eec6858384a30caf85ae642153d5c77c303cb45eb`. The clean inventory was generated at PR test-merge commit `5ea5088be381997fbd75511e4d2fe52b62788042`. PR #210 subsequently merged at `901f19352e7ca3ec2a62165a8c424dcff68e7983`.

| Registry package | Claimed gitHead | Source recovery |
| --- | --- | --- |
| solana-clawd@1.8.2 | b32a224a4b1f3b2701a19b040c409d7a34acb82f | Commit resolves in this repo; package.json still declares 1.7.0 |
| @openclawdsolana/clawd@2.0.0 | b7433fb90b1b980fc9350a534f612b9f7ac36d54 | Registry names solizardking/solanaclawd; historical manifest not retrieved |
| clawd-automaton@0.2.1 | 161d46ce8e91141328b74fbcd6c522882723385d | Claimed commit not resolved in this repo |
| @openclawdsolana/clawd-perps@1.0.0 | d07ca2a009f5294d2d2d4eabfe2a4c0d93ea9df5 | Claimed commit not resolved in this repo; also reported by SDK, wallet and standalone |
| @openclawdsolana/clawd-tui@1.2.1 | 4c447ad50a96b20bcc41034dbb5e714a809b9c6f | Commit resolves; tui/package.json declares @solanaclawd/tui@1.1.0 |

A source manifest mismatch may reflect an uncommitted publish-time version change or different build input; it does not establish wrongdoing. Recover original publish logs and build inputs. Do not treat a registry gitHead as authenticated source correspondence.

The archive integrity workflow now streams exact-source and latest registry archives (deduplicated per package/version), checks SHA-512 SRI, and records SHA-256 and size without installing, extracting or executing package contents. This establishes only byte agreement with registry metadata, not reproducibility or authenticated provenance. The checker rejects non-registry URLs, redirects, missing SRI, oversized responses and mismatched bytes. Unavailable metadata remains a blocker. A separate independent rebuild and source comparison is required before release.

## Registry byte verification and reproducible candidates (2026-12-15)

[Run 49615528673](https://github.com/x402agent/solana-clawd/actions/runs/49615528673), artifact 16916107329: downloaded ZIP independently hashed to `fe127457a795a5f80c27c21d49e0a639ffbfed66621543d922169cc5b5b37bc2`, matching GitHub. All 13 package/version archive checks reported `registry_bytes_match`. Inventory commit `65ba86645038da3bf2f816a34ffa505cf3376848` is a PR test merge, not a release commit. No source provenance or independent rebuild is established by this evidence.

The first reproducibility candidate workflow selects canonical `packages/clawd-sdk`, `packages/clawd-wallet`, and `packages/clawd` because they have isolated committed npm locks and existing build workflows. It builds two clean Git archives with fresh separate dependency caches using Node 22.16.0 / npm 10.9.2, disables lifecycle hooks, compares exact tarball SHA-256 and SHA-512, records pack paths and checks entrypoint coverage. No package startup or publication occurs. The same runner is used for both copies; independent runner reproduction remains pending. The report keeps releaseAuthorization false and distinguishes missing exports from reproducible bytes. The known wallet React export targets are missing in the prior distribution check; any unresolved export is a release blocker even if candidate reproducibility is green. Other package surfaces, the root package, fresh consumer runtime checks and authenticated provenance remain separate work.

The existing attestation and wallet kernel workflows are also triggered by changes to the reproducibility workflow/checker so that candidate build receipts and scoped Lean receipts can share the exact CI commit. Their theorem scope remains abstract model properties, not npm runtime refinement. Candidate CI and independent review remain pending.
