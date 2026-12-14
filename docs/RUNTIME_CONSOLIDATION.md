# CLAWD runtime consolidation

Baseline: [`f443e4f3`](https://github.com/x402agent/solana-clawd/tree/f443e4f3ef37b4551135326978d933b84ce2074f). PR #185 is merged and the repository organization push workflow succeeded.

The root `packages/clawd` is the canonical distribution candidate. The nested `sdk/packages/clawd` remains an independent compatibility variant until builds and consumers are validated. Both declare 1.3.0 and identical public CLI names, entrypoint and compiler settings. The canonical runtime has React 19 and Ink 7; the nested copy uses React 18 and Ink 4. The tracked source comparison found two differing shared source files and one additional canonical source file (AUD Loop). These are not proof of behavioral equivalence.

## Compile-only candidate

After installing the corresponding package dependencies in an isolated checkout, use:

```sh
npm --prefix sdk run clawd:typecheck:canonical
npm --prefix sdk run clawd:build:canonical
```

These commands do not run lifecycle hooks or the CLI. Output remains in `packages/clawd/dist/`. Existing legacy build, development and start commands are unchanged.

The new runtime compatibility workflow installs each variant from its own lockfile with lifecycle scripts disabled, then typechecks and compiles independently on Node 22. It checks the emitted entrypoint syntax and declaration presence without starting the agent or loading credentials. Native addon runtime initialization, UI behavior, MCP integration and real consumer compatibility are outside this check. A failing dependency install or build is a blocker, not a reason to relax checks.

## Canonical-first transition (after PR #188)

The committed canonical lockfile now matches the reviewed candidate. [Strict compile run 49386132340](https://github.com/x402agent/solana-clawd/actions/runs/49386132340) passed both variants, including clean install, typecheck, compile and emitted entrypoint checks. The merge commit is [`4251843d`](https://github.com/x402agent/solana-clawd/tree/4251843dd29a8680bda2c5d309d691a516a45576).

After installing both package-local dependency sets, `npm --prefix sdk run clawd:build` builds canonical first, then the legacy output required by existing start/dev consumers. `build:all` uses the same routing. The explicit canonical-only and legacy-only build commands remain available. In a standalone SDK checkout use the legacy-only command. The workflow tests the real default build command and verifies both output locations; it does not launch either agent. This transitional dual build is intentional: do not switch start/dev or remove nested source until terminal and native dependency compatibility are established.

## Offline behavior gate (after PR #189)

PR #189 is merged at [`cfb3d767`](https://github.com/x402agent/solana-clawd/tree/cfb3d7676f7f5222b4a7de5458483af731f630ef). Its organization check passed; the new build-routing matrix was queued at review time. The separate offline smoke workflow compares actual compiled presentational components on both React/Ink versions using synthetic text, multiline input and command suggestions. It also exercises the shared pinned better-sqlite3 11.10.0 addon with an in-memory transaction and rollback. The initial dependency install continues to disable lifecycle hooks; a subsequent scoped rebuild explicitly permits only the pinned SQLite addon install script after checking its version and script. Installation/rebuild may fetch public packages or native binaries. The smoke process receives a fresh HOME and minimal environment and never imports or launches the agent entrypoint, calls providers, connects to MCP or runs trading tools. This is a targeted smoke test, not full interactive CLI parity, offline network enforcement or security certification.

## Canonical startup routing (after PR #190)

[Build routing 49386411674](https://github.com/x402agent/solana-clawd/actions/runs/49386411674) and [offline smoke 49386917442](https://github.com/x402agent/solana-clawd/actions/runs/49386917442) passed both variants. PR #190 is merged at [`f89c05a2`](https://github.com/x402agent/solana-clawd/tree/f89c05a2abb190049db902417a688bcc8c848acf). The SDK monorepo `clawd:start` and `clawd:dev` scripts now target the root runtime; the legacy variants remain available via `clawd:start:legacy` and `clawd:dev:legacy`. The development scripts use the installed local package dev command rather than npx resolution. The canonical commands use the canonical package working directory, so package-relative configuration and files must be reviewed before use; no legacy credential or settings files are copied. Standalone SDK checkouts should use the explicit legacy scripts. Build outputs remain dual during transition.

The routing regression creates disposable inert stub entrypoints, runs the actual npm script strings, and checks working directory and argument forwarding without importing either real runtime. This is command routing verification, not an authorization or full interactive runtime test. No automatic fallback to the legacy runtime is performed. No real startup is run in CI.

## Runtime distribution gate (after PR #197)

The SDK/wallet distribution workflow is separate. This runtime gate extracts each runtime from the pinned checkout, installs from its committed lockfile with lifecycle scripts disabled, builds it, packs a local tarball and installs that tarball into an isolated consumer with lifecycle scripts disabled. The legacy build uses the SDK's actual explicit legacy build command without a canonical sibling. The consumer checks Node ESM resolution without importing the module, installed bytes for advertised targets, declaration presence, executable aliases and shebangs. Public dependencies may be fetched during installation; the fresh consumer dependency graph is not lockfile-pinned. The additional standalone routing fixture verifies legacy dispatch and that canonical defaults fail without falling back. No CLI execution, postinstall behavior, full SDK installation, interactive parity or publishing is established. Both copies remain intact. CI results are required before claiming this gate passed.

## Release gates

- Independent compile results for both variants: passed for PR #188; retain the check on subsequent changes.
- Offline terminal and native SQLite smoke results: passed for PR #190; retain the check. Full interactive CLI and package consumer compatibility remain open.
- Validate startup routing fixtures and standalone SDK compatibility before retiring nested code.
- Keep perps version reconciliation separate.

No agent execution, provider requests, wallet operations, publishing or deployments are part of the compile workflow.
