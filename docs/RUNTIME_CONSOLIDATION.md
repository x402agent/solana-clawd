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

## Release gates

- Obtain successful independent compile results for both variants.
- Review terminal rendering and package consumer compatibility using isolated, non-operational fixtures.
- Verify distribution and standalone SDK requirements before migrating defaults or removing nested code.
- Keep perps version reconciliation separate.

No agent execution, provider requests, wallet operations, publishing or deployments are part of the compile workflow.
