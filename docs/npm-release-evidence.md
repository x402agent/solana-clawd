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

## First reproducible builds and scoped proof replay (2026-12-15)

[Build run 49616241754](https://github.com/x402agent/solana-clawd/actions/runs/49616241754), [wallet Lean run 49616241594](https://github.com/x402agent/solana-clawd/actions/runs/49616241594), and [attestation Lean run 49616241502](https://github.com/x402agent/solana-clawd/actions/runs/49616241502) completed successfully. Five downloaded CI ZIPs matched their GitHub digests; the two proof candidate JSON hashes also matched their included checksum files. All five receipts identify PR test-merge commit `251bb89ce3d23bd65a6009fb68e9766a0eeedf73`, not final merge commit `d8012afdf041410f0e1b71a0d2f4e116b6ce87a6`.

| Package and source version | Local repeated-build SHA-256 | Published archive SHA-256 (previous registry audit) | Export coverage |
| --- | --- | --- | --- |
| clawd-sdk@0.1.0 | aed525146d93e90cb152a263b9a8edaa900d30254211445ccdef8f420ae03179 | 45ff245ffe1dfb0786c0bde54ab5b9d27931fb2d3903e7b8187e1a6c2a83ad68 | complete |
| clawd-wallet@1.0.0 | 9787170f9974461bd0d9e0e14ceeed37336ff3198e4fc61d46c40f4fe5653591 | 5340b32c598a2de46661f60a7a89fb151817b5074d2f24e795ac954f22f23bfa | missing React JS and declaration |
| clawd@1.3.0 | d78e9609a0fa63a4ca94fcdebbd1c9a9bb858e6da075fbbe2db585591bb6e493 | a8f256d9d513bdad321fbf8d3dcfadfb2004d3ead7a46eb6037dfcb32813e97a | complete |

All three repeated local builds matched within their runner. None matches the historical archive for the same source version. Do not publish or relabel any of these existing versions. The seven wallet policy and five attestation lifecycle theorem receipts report kernel audit passed, runtime refinement not established, and release authorization false. Wallet candidate JSON SHA-256: `7ebe0f3a6d72314530951e8ce4fbb2ffb04e9a7a415b32c75e59bb496081a78e`. Attestation candidate JSON SHA-256: `62ce3715418aaa52ef5fcfc40e9059c6ef0fe2548b6a78a69028574c0d72747c`.

## Strict exports and separate runner candidate gate

Neither canonical nor legacy wallet source tree has a React implementation. This change removes the nonfunctional React subpath from both manifests rather than inventing an adapter, documents the compatibility impact, and makes any missing packed target fail both checks. A future public release must use a reviewed new version and account for the export change. The root wallet API remains unchanged. The build matrix now schedules two runner jobs per package, each with two local builds; the final comparison requires the same Git SHA, toolchain, complete export coverage, and matching archive/lock/file-list evidence across both jobs. This is cross-runner CI reproduction, not independent organizational certification. No publishing, signing, custody or transaction operations are part of the workflow. CI is pending.

## Expanded reproducibility candidate batch (2026-12-15)

PR #213 merged at `ea5338259d35bb180517da9411f5b80af3629df6`. Its cross-runner and Lean CI were queued or running at review; do not infer success from merge. The candidate scope expands from three to eight packages: agentwallet-vault, Leviathan SDK, TUI, perps and perps aggregator join the existing runtime, SDK and wallet. Each uses a tracked npm lock and explicit source directory. The perps lock identity was 1.4.0 while the manifest was 1.5.0; the aggregator lock identity was 0.1.0 while the manifest was 0.2.0. Only the top-level and root-package version fields were corrected after confirming the dependency declarations match; resolved dependency records are unchanged. CI now checks lock identity and dependency declarations before install and in the receipts. This does not update the root monorepo lock or legacy perps package version.

The root package, standalone prebuilt CLI, MCP package, automaton and other candidate surfaces remain outside this matrix. The standalone ships checked-in JS rather than a source compilation, MCP lacks a pack allowlist, and automaton uses a pnpm workspace build. Root workspace builds and these remaining surfaces need dedicated checks. New versions, npm ownership, provenance and independent review remain outstanding. No publication is authorized.

## Remaining distribution preflight (2026-12-15)

PR #213's [cross-runner comparison](https://github.com/x402agent/solana-clawd/actions/runs/49616902489) completed successfully. Artifact 16916796256 ZIP SHA-256 `72c650e2c4209e488c454d00e42204585600a4e43fb624e3e062144c6a629bf0` matched the downloaded ZIP. The receipt identifies PR test-merge commit `84f5b7947b04cd58a8254e17fbe0bafb63902cf2`: three of three archive hashes matched across runner jobs, including wallet after removing its broken export. This is not the final release commit.

PR #214 merged at `1c642c7c6a4fa91e480c506f929bcc0269fc4e22`; the expanded eight-package build results are still pending. The standalone manifest specifies Ink ^7.0.0 and React ^19.0.0, while its isolated lock specifies Ink ^4.4.1 and React ^18.3.1. The new preflight generates a proposed lock in an isolated copy, checks syntax of tracked prebuilt JavaScript, and reports pack contents; it never starts the CLI. This does not reconstruct source or prove runtime dependency compatibility. The MCP compile candidate uses only explicit source and manifest files and proposes a dist/README pack allowlist without changing the real manifest. Its docs system resolves resources relative to the repository root, so standalone MCP resource behavior remains unresolved. The root workspace inventory reports lock drift without modifying it. Automaton pnpm workspace reproducibility remains outstanding. All generated lock and pack candidates require review before adoption; nothing is published.

## Expanded matrix results and corrective changes (2026-12-15)

PR #215 merged at `310876d44ddcaa819356b9da81456f345366adfa`. [Distribution preflight run 49617660401](https://github.com/x402agent/solana-clawd/actions/runs/49617660401) passed. Four downloaded artifacts matched GitHub SHA-256 records: workspace report 16915284379 (fc616ccf931d460515f223d7d366a2eb3196da3326d80405af439b25fdd3e11f), standalone lock 16916144284 (874f09e01bc3d1b230d222de1f140caa1095bcc6eb138d583c78fb01b98824e3), standalone pack 16916104759 (34731f04d6447aadec9c3fbc08050ee91a6b4a67db777cf29a39e500d7249e2e), MCP pack 16917990384 (6bb5c261ba0b0666a2c4a0d480c1f5c63a717d617d9b4f796fd4638961cfec96). The workspace report commit is `7e46bc345003b16b3f0e4efb607ec1164cae5168`; all six root workspace entries and root metadata match. Standalone isolated lock remains stale in the repository; the generated lock's exact JSON SHA-256 is `b2f0f5fb476f59e74c9160743ce12fdeb73811a1ca99a3d915273b1c34009e37`, Git blob SHA-1 `42fa1cb101e3bc5f64357973149b91b171fd03d4`. It resolves Ink 7.1.1 and React 19.3.1; the prebuilt pack inventory has 156 files and the MCP isolated candidate has 47. Adopt the exact artifact after review, not a reconstructed copy. No standalone runtime or MCP standalone resource functionality is established.

[Eight-package matrix run 49617236517](https://github.com/x402agent/solana-clawd/actions/runs/49617236517) completed with failure: 12/16 replica jobs passed; final compare skipped. Both Leviathan replicas reproduced bytes but lacked four emitted x402 export targets. Both aggregator replicas failed TS5083 because the isolated source tree lacked the parent tsconfig.base.json. The repository's existing .gitattributes excludes x402 directories from Git archives; this PR preserves that boundary and removes the two unavailable Leviathan export subpaths rather than expanding archive scope. The aggregator config materializes the effective inherited compilerOptions locally with its existing overrides, include and exclude; the parent config remains unchanged. These are candidate packaging fixes and must pass CI; no publication, signing or release authorization.

## Exact standalone lock adoption (2026-12-15)

PR #216 merged at `1ec8f1b744ca0b92fdabc30aa64c073598a362f1`. Its runtime compile, distribution, inventory and organization checks passed; [expanded matrix run 49618976645](https://github.com/x402agent/solana-clawd/actions/runs/49618976645) was queued at review. The standalone isolated lock is now adopted from the reviewed CI artifact 16916144284, not regenerated. SHA-256 `b2f0f5fb476f59e74c9160743ce12fdeb73811a1ca99a3d915273b1c34009e37`; Git blob `42fa1cb101e3bc5f64357973149b91b171fd03d4` confirmed by GitHub create-blob readback. The lock retains 43 package records and the existing manifest version 1.3.0. The preflight now requires the committed lock, checks identity, uses npm ci with hooks disabled, and compares the unchanged lock against Git before static JS and pack checks. No registry version or root lockfile change is made. Runtime compatibility of prebuilt CLI and independent source reconstruction are still unestablished; the MCP resource and Automaton distribution gaps remain open. A successful preflight is not publication authorization.

## Eight-package CI reproduction and release proposal (2026-12-15)

PR #217 merged at `f6d0062885d87b582d8cc4cdddd76aafa946b158`; its remaining-distribution preflight, inventory and organization checks passed. [Expanded run 49618976645](https://github.com/x402agent/solana-clawd/actions/runs/49618976645) passed all 16 replica jobs and final comparison. Downloaded artifact 16917939151 ZIP SHA-256 matched `c75d36fba90d331ad320e1c2d7d1ae09514461f6a73e1d883411185732876e1d`. All eight packages match across runner jobs at PR test-merge commit `7a8509be294c39d8c8ff98525c0cc32c264b31c4`. [Inventory run 49619686755](https://github.com/x402agent/solana-clawd/actions/runs/49619686755), artifact 16917478094, independently matched ZIP SHA-256 `8a4c96b91b375558baa26c26b8abe4eea256c0c6e0d11b5dd61ba5a8f96b22e7`. Registry latest root 1.8.2 and runtime 2.0.0 still exceed their source versions; source lineage remains unestablished. No independent organizational certification or final-version build established.

The proposal JSON lists eight distinct prerelease versions for review, on the proposed next tag rather than latest. Version checks query every visible registry version, not only latest, reject an occupied version or same/newer visible version core, and retain explicit ownership uncertainty on 404. This is conservative availability screening, not a reservation. Runtime 3.0.0-rc.1 is only a proposed separate version line, not proof of compatibility with or succession to the unresolved 2.0.0 release. Wallet and Leviathan export removals require compatibility review. Before modifying manifests: confirm package ownership, exact repository and licensing metadata, source lineage and proposed version policy. Then update manifests/locks, ensure consumer compatibility, repeat all exact-version builds and proofs, retain reviewed archives, and independently verify provenance. Trusted publishing configuration requires npm package-owner authorization; no OIDC permissions or publish job enabled by this PR. Other distribution surfaces remain excluded from this initial proposal.

## Version proposal check and staged release builds (2026-12-15)

PR #218 merged at `0712bbe7f4a6f9c6fbdad4d7ab37b660e741822c`. [Version check run 49621273326](https://github.com/x402agent/solana-clawd/actions/runs/49621273326) passed. Downloaded artifact 16919210595 ZIP SHA-256 matched `e9e1ceae1966b9565aae092083ed186d58ace616be9af29457622886fb6de98d`; report commit `e66817f9eefe5ed5148211b7ac6f591a3a14b42f`. Seven existing package names returned version_not_seen; aggregator returned name_not_found_ownership_unverified. No reservation or authorization follows from the check.

New staged RC workflow rechecks registry version availability, then uses the existing eight-package/two-runner/two-build matrix with the proposal versions applied ONLY to isolated temporary manifests and lock identity fields. The source manifest and dependency resolutions stay unchanged. The comparison checks exact package identity, full export coverage, archive hashes, exact staged lock hash and all four staging receipts per package against the proposal digest. The two scoped Lean jobs also trigger on staging workflow changes; matching source revision is not a proof of npm runtime correspondence. The runtime currently depends on Leviathan ^0.1.0; Leviathan depends on older published runtime/SDK/wallet/perps/TUI ranges. Staged candidates do not establish inter-package compatibility or a coordinated upgrade. Metadata, licensing, ownership, lineage and allowlist review remain outstanding; no publication, OIDC grant, or executable package artifact upload. All RC receipts set releaseAuthorization false.

## Commit-bound release evidence assembly (2026-12-15)

PR #219 merged at `d0ac64efe54af6ba0b77b5ff0800f51bf7853ea3`. The PR attestation Lean workflow completed successfully; staged RC, wallet and inventory checks were unfinished at review. The exact merged-branch push runs are staged RC [49622402319](https://github.com/x402agent/solana-clawd/actions/runs/49622402319), wallet [49622402497](https://github.com/x402agent/solana-clawd/actions/runs/49622402497), and attestation [49622402523](https://github.com/x402agent/solana-clawd/actions/runs/49622402523). They were queued at review; merge does not imply success.

The new manually dispatched evidence assembly workflow requires all three successful push runs on the same exact newnew commit, verifies artifact ZIP hashes against GitHub, validates receipt identity and theorem inventories, rehashes committed package and Lean inputs, and emits the receipts and deterministic bundle JSON/checksum. It uses read-only repository and Actions permissions. ZIP members are read as data without extraction or execution. PR synthetic merges are deliberately rejected. Dispatch only after successful runs and before evidence expiration. This is candidate evidence aggregation, not independent kernel replay, runtime refinement, package ownership, trusted publishing, AXIOM/HADES certification or Solana attestation. No credentials beyond the read-only workflow token and no release authorization. The PR only adds tests and the assembler; live assembly remains pending.

## Trusted Publishing owner readiness (2026-12-15)

PR #220 merged at `38f4c4d75ea1d5a130f269b94fd0832e543a2f3b`. Required evidence push runs on d0ac64efe54af6ba0b77b5ff0800f51bf7853ea3: attestation passed; wallet and staged RC not yet complete at inspection. The staged registry job passed, with replica jobs queued. Do not dispatch evidence assembly prematurely. The new owner-readiness report inventories exact repository/directory and license metadata, pack allowlists and inter-candidate dependency declarations without asserting compatibility, ownership or publication rights. See [owner review runbook](npm-trusted-publishing.md) for proposed staged-only OIDC setup. No actual trust configuration, environment, OIDC permission, publication or manifest modification. npm and GitHub administrator review remains necessary.

## Merged-commit proof evidence retention (2026-12-15)

PR #221 merged at `cbf0a92ddffc4e439b4aba7609dbbc60ca3ad94f`. Both Lean push runs on `d0ac64efe54af6ba0b77b5ff0800f51bf7853ea3` passed. Downloaded wallet artifact 16918989265 ZIP SHA-256 `3f8be4798636bc23ece0fe52a574f4d3b27a186d3b14d9fdc98cba9892043274`, receipt SHA-256 `ff982efa0ebeded73190dc4c1e5d303ac37b95773c7bc5848f6df8fe6a03ef9b`; all five listed files were independently rehashed. Downloaded attestation artifact 16919810603 ZIP SHA-256 `7386299f7c995931219d4f45ea84a8b0c2d78be8e85a1bb1ee38f3689b66caaa`, receipt SHA-256 `8780415c8ee65536873546ba9841f5ea9c746ead4dc2fa148a3222e422c2b715`; the archive retained only the receipt and its checksum. Both receipts match the merged commit and preserve runtimeRefinement=not_established. This is integrity checking, not independent proof replay.

Future attestation CI retains the five referenced audit/build logs. The assembler now checks retained proof file hashes and re-parses the exact theorem and permitted axiom inventories. Historical receipt-only attestation evidence remains accepted for candidate aggregation with an explicit receipt_only status and missing-file list; partial archives, invalid hashes, extra theorem audit lines and forbidden axioms fail. No raw proof replay or approval implied. Staged RC job 49622402319 has registry check and two replica jobs passed; other replicas queued at inspection. Evidence assembler tests from PR #220 passed. Owner-readiness workflow still queued. The connected integration has no workflow dispatch action; use the authenticated local CLI after all required runs succeed. No publishing or chain actions.
