# npm distribution and formal release evidence

Baseline reviewed: `a9c377c487129defd943e7a6c9bbdc14bb960359` on `newnew` (2026-12-15). The older `main` branch is not the release source. GitHub returned no Release objects at review time. The green push workflow was CodeQL, not a full build. No publication or chain transaction is authorized by this document.

## Known blockers

- Root manifest is `solana-clawd@1.7.0`. Live npm version, dist-tags, ownership, integrity and provenance could not be confirmed in the review environment.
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

Existing workflows: `runtime-package-distribution.yml`, `sdk-wallet-distribution.yml`, `attestation-lean-kernel.yml`, `wallet-lean-kernel.yml`. The new inventory workflow is read-only and does not publish. Maintainer review and live registry evidence are outstanding.
