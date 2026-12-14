# Repository cleanup and maintenance

This guide supersedes the older checkout-specific size inventory and blanket deletion commands. The [historical audit](https://github.com/x402agent/solana-clawd/blob/b4d832d7f7bc8dcd2d802fb6d5b215ecb5817b0a/docs/REPO_CLEANUP_AUDIT.md) remains available for provenance; its paths, sizes and deletion suggestions are not current instructions.

## Inspect first

Run from a clean checkout using Node 22 and Git. These commands inspect local state; they do not authorize wallet operations or deployment.

```sh
git status --short
npm run workspace -- list
npm run workspace:doctor
npm run repo:audit
npm run repo:inventory
npm run repo:inventory -- --details
npm run repo:clean -- --dry-run
```

Review audit output locally. Do not publish raw output containing credential-like strings or private paths. The hygiene audit is a heuristic, not a security certificate. The older standalone `scripts/repo-cleanup-audit.mjs` uses a fixed list of paths and should not be treated as a complete current inventory.

The optional detailed inventory reads only committed Git tree metadata at HEAD. It lists all exact duplicate blob paths with Git modes and logical duplicate bytes, plus tracked generated-name candidates. It does not read file contents, follow symlinks, inspect submodule contents, choose a canonical owner, or delete files. Identical blobs may have different modes or distinct consumers; review licensing, runtime and external URL references before proposing removals. Generated-name matches are heuristic. Logical duplicate bytes are not packed-history savings. Keep detailed reports local unless publication is separately reviewed.

## What to preserve

| Class | Policy |
| --- | --- |
| Source, package manifests, lockfiles and configuration | Keep; review any move with dependency and deployment checks. |
| Proofs, receipts, fixtures and program artifacts | Keep until provenance and reproducibility requirements are established. |
| Git submodules and vendored sources | Keep pinned; do not delete or initialize indiscriminately. |
| Local credentials, private workspaces and wallet data | Never publish or delete as part of repository cleanup. |
| Generated caches and dependencies | Candidates only after reviewing tracked and untracked content, confirming regenerability and checking that no build is active. |

The existing cleanup command can remove ignored generated directories, including within initialized submodules. An ignored directory may still contain valuable local material. A dry run is not approval to delete. Prefer a disposable checkout for maintenance; do not run destructive cleanup on an active or private workspace. Do not use broad `git clean -xfd` or historical recursive deletion recipes.

## Changes and release review

Use a dedicated branch. Keep documentation-only changes separate from source moves, dependency changes, and generated-artifact removals. Verify [workspace checks](WORKSPACE.md) and run the relevant component tests before merging a physical relocation. Preserve existing security, verification and release gates. See the [repository map](REPO_MAP.md) for current directory ownership boundaries.
