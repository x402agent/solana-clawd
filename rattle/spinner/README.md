# Solana Clawd Rattle port · first slice

Ports the pure provider-to-spinner decision from the current Solana Clawd
default branch (`newnew`), pinned to [0a56869](https://github.com/x402agent/solana-clawd/blob/0a568690227903d7cd1a900a1871df495e87b84c/src/animations/index.ts).
The returned ID selects the existing TypeScript animation; frame rendering
stays in TypeScript. Unknown strings, different case, and whitespace retain
the existing fallback. This is display behavior, not model routing.

Run `python3 tests/parity.py` with Node and rustc. The test compares the exact
.rt body compiled as ordinary Rust against a copy of the pinned TypeScript
with type declarations removed. It tests all named providers and a range of
unrecognized strings. No packages or credentials are needed.

Not compiled or proved by native Rattle. No change to the app, routing,
wallets, trading, or deployments. Next: replay on the pinned Rattle
compiler and keep the TS path active until the new code is verified.
