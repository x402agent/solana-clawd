# Dependency reconciliation and Perps migration gates

Baseline: [`af97e59a`](https://github.com/x402agent/solana-clawd/tree/af97e59aa210c1aa6fc89ae0d4ae1ca79ff4d4fb).

## Runtime blocker

[Runtime compile compatibility run 49385190665](https://github.com/x402agent/solana-clawd/actions/runs/49385190665) succeeded for the legacy package and failed at canonical `npm ci` with EUSAGE. The canonical package-local lockfile still describes React 18, Ink 4 and React 18 types while its manifest specifies React 19, Ink 7 and React 19 types. The root workspace lock is a separate resolution context; do not copy entries into the package-local lock by hand.

The candidate workflow regenerates only the canonical package-local lockfile using npm, without lifecycle scripts, verifies manifest metadata, uploads the candidate for review, and attempts a clean install and compile. It never commits or publishes automatically. The existing strict compile workflow remains unchanged. A successful candidate job does not make the committed lockfile valid: review the candidate dependency diff and commit the exact reviewed lockfile separately, then obtain green strict CI.

## Perps comparison

| Property | Canonical root package | Legacy SDK package |
| --- | --- | --- |
| Version | 1.5.0 | 1.0.0 |
| CLI | clawd-perps | clawd-perps |
| Export | dist/index.js | dist/index.js |
| Market dependency | @ellipsis-labs/rise | axios |
| Package-local lockfile version | 1.4.0 | 1.0.0 |

These are separate implementations, not interchangeable builds. The canonical package has additional CLI and execution surfaces. The shared entrypoint names do not establish API or behavior parity. Preserve both versions and consumers. The Perps compile workflow independently installs, typechecks and builds each variant using its own checked-in lockfile, checking emitted syntax without running any CLI, market service or agent. A failure blocks migration; no fallback installer is permitted.

## Next gates

Review actual workflow conclusions and candidate lockfile provenance, repair any committed lockfile mismatch, compare non-operational interfaces and consumer requirements, and verify isolated synthetic fixtures before changing defaults. No execution, market connections, wallet operations, order submission, deployments or publishing are authorized by these checks.
