# npm Trusted Publishing — owner review runbook

Status: **NOT AUTHORIZED TO PUBLISH.** This document proposes settings only; do not establish trust until the release workflow exists, has been reviewed, and package ownership is confirmed.

## 1. Establish authority

The source repository is public, `x402agent/solana-clawd`, default branch `newnew`. The connected GitHub account reports push access but not admin. Environment and branch-protection inspection was unavailable through the integration; no environment was created or verified.

An authenticated npm maintainer should use their own local session (never paste tokens, OTPs or credentials into chat):

```sh
npm whoami --registry=https://registry.npmjs.org/
for p in @openclawdsolana/clawd-sdk @openclawdsolana/clawd-wallet @openclawdsolana/clawd agentwallet-vault @openclawdsolana/leviathan @openclawdsolana/clawd-tui @openclawdsolana/clawd-perps; do
  npm access list collaborators "$p" --registry=https://registry.npmjs.org/
done
```

Confirm actual publish and settings authority in npm's package UI. A username or collaborator listing alone does not prove OIDC is configured. The aggregator name was not found; confirm scope administration and first-publication eligibility separately. Do not stage or reserve the name: staging a new package can create a publicly visible placeholder.

## 2. Resolve metadata, provenance and dependencies

Run the read-only readiness report: `node scripts/npm-owner-readiness.mjs`. Correct canonical repository URLs and source directories only after lineage and rights review. TUI lacks license metadata; confirm applicable terms rather than assigning a license by assumption. Existing MIT metadata and repository-level licensing must be reconciled. Review every candidate archive against the approved content boundary and review installation hooks before release. Existing prerelease builds leave older dependency ranges in place; review the candidate dependency graph and do a packed-consumer compatibility test before coordinated release. No dependency ranges or license declarations are changed by this PR.

## 3. Proposed trust settings (not configured)

| Field | Proposed value |
| --- | --- |
| Provider | GitHub Actions |
| Organization | x402agent |
| Repository | solana-clawd |
| Workflow filename | npm-stage-release.yml (future; not yet created) |
| Environment | npm-release (future; admin configuration required) |
| Allowed operation | Stage publish only |
| Direct publish | Disabled |
| Separate dist-tag management | Disabled |

Prefer npm's staged publication with explicit maintainer 2FA approval. GitHub administrators must establish deployment branch restrictions and required reviewers where supported. Before enabling trust, check those restrictions and review the exact staging workflow. Grant id-token: write only to the protected staging job, not PR builds. Do not create a long-lived write token or enable automatic publication. A staged operation is a registry mutation and needs explicit approval.

The existing reproducibility jobs use Node 22.16.0 and npm 10.9.2. npm Trusted Publishing requires npm CLI 11.5.1+ and Node 22.14.0+; choose and pin a compatible newer CLI for the future staging job and verify exact archive bytes are unchanged. A toolchain change that changes packed bytes requires new receipts. Verify support for staged publishing in the selected version. Public OIDC publication can generate provenance automatically; review provenance and verify registry hashes after approval. Do not equate provenance with formal program correctness.

## 4. Evidence before any publication

Require successful exact-commit staged RC and Lean runs, the unified bundle, ownership/rights and pack-content review, independent verification, and reviewed candidate versions. Actual production manifests and cross-package dependency compatibility must be resolved. AXIOM admission, HADES reproduction and runtime refinement are not established. No staging, approval, promotion, dist-tag change, signing, or blockchain transaction without separate authorization.

References (reviewed 2026-12-15):
- https://docs.npmjs.com/trusted-publishers/
- https://docs.npmjs.com/staged-publishing/
- https://docs.npmjs.com/cli-documentation/access/
- https://docs.npmjs.com/generating-provenance-statements/
