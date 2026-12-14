# Repository consolidation plan

Baseline: [merged navigation cleanup](https://github.com/x402agent/solana-clawd/tree/d51f63d4ac23864405aeb0448facbf898c5c3e37) — commit `d51f63d4ac23864405aeb0448facbf898c5c3e37`. The recursive Git tree was complete, with 19,429 blobs, six gitlinks, 209,252,864 logical blob bytes, 1,213 exact duplicate-object groups, 1,585 extra duplicate paths and 25,439,103 logical duplicate bytes. These are committed-tree measurements, not working-directory or packed Git storage sizes. No content-based deletion recommendation follows from these counts.

## Ownership and package-manager boundaries

- The root `package.json` declares Node 22, npm 10.9.2 and six explicit npm workspaces under `packages/`. Treat those as the root distribution boundary.
- Independent build roots retain their own package managers and lockfiles. Root npm is not a reason to remove Bun, pnpm or Yarn locks in independently managed projects.
- The baseline has 67 JavaScript lockfiles, with five directories containing multiple lock types: root, `sdk/`, `automaton-main/`, `automaton-main/automation/`, `dark-defi/automaton-main/`. Resolve these individually using scripts, CI, dependency resolution and reproducible installs.
- Preserve historical root and nested package paths until import, export, publish and deployment compatibility has been verified.

| Package identity | Root package version | SDK nested version | Decision |
| --- | --- | --- | --- |
| clawd-sdk | 0.1.0 | 0.1.0 | Review API and consumers |
| clawd-wallet | 1.0.0 | 1.0.0 | Review wallet security and migration compatibility |
| clawd | 1.3.0 | 1.3.0 | Review exports and runtime compatibility |
| clawd-perps | 1.5.0 | 1.0.0 | Explicit version divergence; no automatic replacement |

The packages above share the `@openclawdsolana/` scope. Identical names or versions do not establish equivalent behavior.

## Candidate review order

1. Generated catalog mirrors and repeated public assets: establish generator, consumers, redistribution rights and expected deployment paths.
2. Duplicate package trees: compare public exports, source, dependency graph, build artifacts and callers; choose a canonical implementation only after checks pass.
3. Vendored/reference code and binaries: record upstream revision, license, provenance and consumer requirements. A shared Git object already avoids duplicate object storage within the repository.
4. Legacy local fixtures and ledger material: establish reproducibility and sensitivity before any removal. Do not change proof evidence or publish raw local audit results.
5. Physical directory moves: separate PRs with compatibility tests, build checks and deployment review.

## Repeatable inventory and CI

`npm run repo:inventory` reads the committed HEAD tree only, with no working-tree traversal, dependencies, external network calls, submodule initialization or file deletion. It reports aggregate bytes and duplicate counts, mixed lockfile directories, and generated-name candidates. It cannot determine whether a duplicate is obsolete or whether history contains secrets.

The repository organization workflow checks navigation, manifest coverage, inventory arithmetic and workspace planning without installing project dependencies or executing builds. It supplements existing wallet and proof workflows; it is not a replacement for runtime verification.

Keep all proof, security, wallet and release gates intact. Consolidation is incremental, not a history rewrite.

## First physical asset consolidation

At baseline [`c6eccccb`](https://github.com/x402agent/solana-clawd/tree/c6eccccbdb88dcb1da94dbf67356eeb14a073a50), four nested Beep Boop site images exactly matched the corresponding root site assets by Git blob identity. Remove only the redundant paths under `apps/beepboop/site/site/assets/` (2,663,573 logical bytes), and preserve the distinct nested HTML page by pointing it at `../assets/`. The main site, canonical assets and Vite inputs stay unchanged. Static tests check all three page locations and asset availability. This is source-tree cleanup, not a Git history rewrite or a reduction of unique blob storage. Direct external URLs to the former nested asset paths are not guaranteed; no deployed host routing or external consumer inventory has been established. Review hosting requirements before deploying this change.
