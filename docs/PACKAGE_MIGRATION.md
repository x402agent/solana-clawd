# Canonical package migration

Baseline: [`cac789c7`](https://github.com/x402agent/solana-clawd/tree/cac789c756fb7f37c64e954c56f072a831f65185), after merged PR #184.

| Identity | Root files | SDK mirror files | Identical relative files | Decision |
| --- | ---: | ---: | ---: | --- |
| clawd-sdk | 30 | 29 | 27 | Canonical build in root packages |
| clawd-wallet | 6 | 5 | 3 | Canonical build in root packages |
| clawd | 89 | 87 | 83 | Preserve divergent UI/runtime |
| clawd-perps | 16 | 9 | 1 | Preserve divergent versions and features |

For the first two, the relative file sets match apart from root postinstall scripts; existing lockfiles and package manifests differ. Tracked implementation and compiler configuration match, as do public exports and declared dependencies. This is static correspondence, not runtime or security certification.

## Build routing

From the monorepo, after installing the canonical package dependencies using the documented workspace procedure:

```sh
npm --prefix sdk run sdk:build
npm --prefix sdk run wallet:build
```

Both commands now build the corresponding root package, without installing dependencies or invoking lifecycle hooks. Output is in the root package's dist directory. Standalone SDK checkouts and consumers that require nested dist output can continue with `npm --prefix sdk run sdk:build:legacy` and `npm --prefix sdk run wallet:build:legacy`. No nested source, lockfile, publishing metadata or example import was removed.

Direct relative consumers exist: `sdk/examples/clawd-wallet-demo.ts` imports the nested wallet source. SDK documentation and hosted package-index descriptions also reference nested paths. GitHub code search did not establish complete consumer coverage, so deletion or forwarding of those trees is not yet justified.

## Remaining gates

The static organization workflow checks source/config correspondence, manifest compatibility and command routing. Run isolated builds of both candidates and their existing examples/tests before retiring any mirror. Compare emitted declarations and exports, verify all package consumers and standalone SDK publishing paths, then migrate callers in reviewable changes. The root clawd runtime differs in MCP/UI code and uses React 19/Ink 7 rather than React 18/Ink 4; perps has versions 1.5.0 and 1.0.0 with different dependencies and implementation. Neither is eligible for automatic consolidation.

No signing, trading, deployment or package publishing is part of this migration.

## Isolated distribution evidence gate (after PR #195)

The SDK and wallet distribution workflow builds four clean, independently extracted package trees (canonical and legacy for each package) from their committed lockfiles using Node 22. Lifecycle hooks are disabled, including the canonical installation telemetry hook. It compares emitted JavaScript and declaration paths and bytes, and checks the declared entrypoint targets against local npm pack dry-run inventories. The canonical and legacy package file inventories may differ intentionally; the report lists those differences. No package is published or imported, and no wallet operation is executed.

Known blocker: both wallet manifests declare `./react` targeting `dist/react/index.js` and `dist/react/index.d.ts`, but neither tracked source tree has a React entrypoint. The check permits only those known missing targets, emits a warning, and records incomplete export coverage. Newly missing targets or unequal outputs fail the job. A green comparison with that warning is not a complete distribution pass. Resolve the public React contract separately before retiring either wallet implementation.

This gate does not yet establish full standalone SDK application compatibility, actual tarball installation, dependency/runtime behavior or external consumer migration. Keep both source trees and all release gates pending genuine CI results and those separate checks.
