<!-- CLAWD: Solana-native agent operating system and proof-carrying execution research -->
<div align="center">

```text
 ██████╗██╗      █████╗ ██╗    ██╗██████╗
██╔════╝██║     ██╔══██╗██║    ██║██╔══██╗
██║     ██║     ███████║██║ █╗ ██║██║  ██║
██║     ██║     ██╔══██║██║███╗██║██║  ██║
╚██████╗███████╗██║  ██║╚███╔███╔╝██████╔╝
 ╚═════╝╚══════╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═════╝
```

# 🦞 CLAWD

### The Sovereign Agentic Operating System

**SOLANA NATIVE · LEAN 4 · x402**

**SENSE → THINK → PROVE → AUTHORIZE → EXECUTE → ATTEST → LEARN**

*The shell molts. The laws do not.*

[![Solana](https://img.shields.io/badge/Solana-native-9945FF?style=flat-square&logo=solana)](https://solana.com)
[![Lean](https://img.shields.io/badge/Lean_4-formal_methods-14F195?style=flat-square)](https://github.com/aeyakovenko/lean-svm)
[![Node](https://img.shields.io/badge/Node.js-22-14F195?style=flat-square)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-9945FF?style=flat-square)](./LICENSE)
[![CI](https://img.shields.io/badge/CI-workflow_results-20232A?style=flat-square)](https://github.com/x402agent/solana-clawd/actions)

[Website](https://solanaclawd.com) · [SolanaOS](https://solanaos.net) · [x402](https://x402.wtf) · [LEAN Trading](https://lean.trading) · [Skill Hub](https://github.com/Solizardking/skillhub-main) · [Developer ecosystem](https://github.com/Solizardking)

</div>

---

## What's new — December 12, 2026

The latest observed merge on the default branch, `newnew`, is [#164](https://github.com/x402agent/solana-clawd/pull/164) (December 11). The root package declares version **1.7.0**; this is not a claim that every package or hosted service is at that version.

| Update | Scope and evidence |
| --- | --- |
| Wallet security | [#164](https://github.com/x402agent/solana-clawd/pull/164) ports authenticated loopback-first wallet access, encrypted V2 storage, offline vault migration, removal of key-export HTTP endpoints and privacy controls. Regression and Lean checks are reported at [the tested commit](https://github.com/x402agent/solana-clawd/commit/51d6172e0ec4f5c4bfa63702921c7bd0deb03c24). |
| Lean wallet policies | [Seven abstract policy theorems](docs/wallet-policy-publication.md) checked by Lean 4.36.0 with no axiom dependencies reported in the evidence. [Receipt](evidence/clawd-wallet-policy-evidence.json). Runtime refinement and on-chain publication are not established. |
| Workspace integration | [Workspace guide](docs/WORKSPACE.md): Node 22, a shared component inventory, local Gateway/MCP stack and isolated integration smoke tests. |
| SolanaOS | [#91](https://github.com/x402agent/SolanaOS/pull/91) and [#90](https://github.com/x402agent/SolanaOS/pull/90) document native Lean migration, routing, policies and Percolator risk models. Go and other interfaces remain active. |
| Proof-carrying skills | [Skill Hub](https://github.com/Solizardking/skillhub-main) catalogs versioned skills; [SolanaOS worker research](https://github.com/x402agent/SolanaOS/pull/5) targets candidate policy theorems. Cataloging is not verification. |
| Post-quantum research | [PQ registry and Lean model](https://github.com/Solizardking/solana-os-pq) are separate experimental components. Registry commitments do not make existing Solana signatures quantum-safe. |

These are source- and repository-reported results, not a fresh independent audit, a live deployment check, or a new certification.

## What is CLAWD?

CLAWD brings agent reasoning, tool execution, programmable wallets, payment rails, memory and verification research into one Solana-oriented workspace.

The objective is to give agents useful capabilities while keeping humans in control of irreversible decisions. A model can propose an action. Policy decides whether it is permitted. Evidence records what was checked and what actually happened.

| Layer | Responsibility |
| --- | --- |
| **Intelligence** | Model routing, research, OODA/AUD decision loops, agent memory and skills. |
| **Identity** | Agent manifests, Metaplex integrations, capability metadata and Solana Attestation Service tooling. |
| **Execution** | Typed tools, SDKs, MCP, terminal, gateway and protocol adapters. |
| **Custody** | Encrypted local wallets, scoped permissions and explicit approval of consequential actions. |
| **Economy** | x402 payment integration, agent commerce and p-token research. |
| **Verification** | Lean specifications, regression evidence, reproducible artifacts and scoped attestations. |

## Start here

Use **Node.js 22**, Git and npm. Start with a local checkout, inspect the component inventory and keep credentials out of source control. Optional Rust, Anchor, Lean, Python, Swift and mobile components have their own prerequisites.

```bash
git clone https://github.com/x402agent/solana-clawd.git
cd solana-clawd
nvm use
npm run setup
npm run workspace -- list
npm run workspace:doctor
```

Start the local integration stack in one terminal:

```bash
npm run stack
```

Use another terminal for the local demo or the isolated stack check:

```bash
npm run demo
npm run stack:check
```

| Local surface | Address / command |
| --- | --- |
| Gateway | http://127.0.0.1:8080 |
| MCP | http://127.0.0.1:3001/mcp |
| HERMES terminal | `npm run hermes` (model configuration required) |
| Workspace inventory | `npm run workspace -- list` |
| Optional model router | `npm run router:start` |
| Environment template | [`.env.example`](.env.example) |

The stack binds to loopback and does not start trading loops or the optional router. The environment template defaults to devnet; do not supply a funded wallet for initial testing. The isolated stack check makes no signing, payment, inference, deployment or external RPC calls.

See [WORKSPACE.md](docs/WORKSPACE.md), [STARTHERE.md](STARTHERE.md) and [the SDK guide](sdk/README.md). Inspect [install.sh](install.sh) before choosing the alternative installer; the workspace flow above is the recommended starting point.

## Architecture

The solid paths below describe the local integration shape documented in the workspace. The dashed evidence path is a design target, not a claim of end-to-end certified execution.

```mermaid
flowchart TD
    U[Human / agent client] --> C[CLI / HERMES / SDK]
    U --> M[MCP]
    M --> G[Gateway]
    G --> S[Skills and agent catalog]
    G --> R[Configured Solana RPC]
    C --> L[Runtime and memory]
    C --> P[Configured model provider]
    L -. proposed intent .-> Q[Policy and Lean obligations]
    Q -. independent checking .-> A[Exact action authorization]
    A -. approved execution .-> E[Execution receipt]
    E -. evidence commitment .-> F[Solana finality]
```

See [architecture](docs/architecture.md), [workspace graph](workspace.components.json) and [formal verification](formal_verification/).

## The CLAWD ecosystem

CLAWD is the agent layer. SolanaOS is the operator computer. LEAN is the verification research direction. The following are related projects and surfaces, not a single audited binary or mandatory dependency.

| Project | Role |
| --- | --- |
| [SolanaOS](https://github.com/x402agent/SolanaOS) | Local-first operator computer, native Lean migration, Seeker workflows, control plane and skills. |
| [OpenClawd Agent Kit](https://github.com/Solizardking/OpenClawd-agent-kit) | Agent-building tools, typed interfaces and invariant models. |
| [LEAN Trading](https://lean.trading) / AXIOM | Research direction for program intelligence, formal obligations and evidence-backed decisions. |
| ZEUS / HADES / LEAN Witness | Intended policy, authorization and evidence-explorer surfaces; integration and independent runtime verification remain scoped work. |
| [LeanChain](https://github.com/Solizardking/Lean-Chain) | Experimental proof-guided learning journal; not a live blockchain claim. |
| [Lean SVM](https://github.com/aeyakovenko/lean-svm) | Upstream Lean-to-sBPF compiler research. [Companion fork](https://github.com/Solizardking/lean-svm). |
| [Lean Solana Kit](https://github.com/Solizardking/lean-solana-kit) | Program scaffolding, build, proof and LiteSVM tooling. |
| [Solana verifiable builds](https://github.com/Solizardking/solana-verifiable-build) | Reproducible artifact and deployed-bytecode comparison research. |
| [CLAWD PQ](https://github.com/Solizardking/solana-os-pq) / [PQAI](https://github.com/Solizardking/pqai) | Experimental post-quantum key registration, signature and migration research. |
| [Bunker Mode](https://github.com/Solizardking/bunker-mode) | Experimental cold-storage policy prototype. |
| [Clawd Chain SDK](https://github.com/Solizardking/clawd-chain-sdk) | Separate experimental test-network SDK. |
| [Dark Protocol](https://github.com/Solizardking/dark-protocol) | Separate confidential DeFi research; not equivalent to the local DarkRalph app. |
| [Skill Hub](https://github.com/Solizardking/skillhub-main) | Installable skill catalog and content commitments. |

Upstream authorship and licenses are respected. Related projects are not necessarily shipped, maintained, or deployed by this repository. For other public research, see the [Solizardking repository index](https://github.com/Solizardking?tab=repositories).

## Runtime capabilities

| Surface | Start exploring |
| --- | --- |
| **Agent runtime** — OODA, AUD, goals and orchestration | [Operator](operator/), [Automaton](automaton-main/), [Leviathan](leviathan/), [AUD implementation](packages/clawd/src/aud-loop.ts) |
| **MCP and gateway** — tool discovery and service integration | [MCP](mcp/), [Gateway](gateway/), [Plugin delivery](plugin.delivery/) |
| **Models and memory** — provider routing, persistent research and recall | [ClawdRouter](clawdrouter/), [MemeBRain](MemeBRain/), [Memory](memory/), [Knowledge vault](llm-wiki-tang/) |
| **Agent identity** — agent manifests, minting and SAS | [Agents](agents/), [Agent Kit](agent-kit/), [Attestation](attestation/) |
| **Trading research** — AMM routing, perps, ORE and paper workflows | [AMM](amm/), [Perps](Perps/), [Trade guide](TRADE.md), [DFLOW](docs/DFLOW_STACK.md) |
| **Payments and commerce** — HTTP 402, A2A and checkout integration | [x402](x402/), [Agent commerce](docs/AGENTIC_COMMERCE.md), [A2A](a2a-x402-main/) |
| **P-tokens and programs** — launch planning and program inventory | [P-token guide](docs/PTOKEN_LAUNCHPAD.md), [Explorer](docs/PTOKEN_EXPLORER.md), [Programs](programs/), [Pinocchio](pinocchio/) |
| **Wallets and privacy** — custody, local inference and experimental privacy surfaces | [Wallet SDK](packages/clawd-wallet/), [AgentWallet](packages/agentwallet/), [DarkRalph](dark-defi/) |
| **Interfaces** — terminal, desktop and browser tools | [TUI](tui/), [CLI](clawdcli/), [Apps](apps/), [Browser](BROWSER.md) |

Trading and mining are experimental integrations, not guarantees of profit. A tool's presence does not imply it is safe to use with mainnet funds.

### SDK and packages

The root package is the SDK/CLI facade. Current declared subpath exports are `./animations`, `./buddy` and `./metaplex`, in addition to the root export. See [package.json](package.json) for the exact package contract.

| Workspace | Purpose |
| --- | --- |
| [packages/clawd](packages/clawd/) | Operator CLI and decision loop |
| [packages/clawd-sdk](packages/clawd-sdk/) | Solana SDK and program integration |
| [packages/clawd-wallet](packages/clawd-wallet/) | Wallet SDK |
| [packages/agentwallet](packages/agentwallet/) | Local encrypted custody service |
| [packages/clawd-perps](packages/clawd-perps/) | Perpetuals and execution research |
| [packages/cli-standalone](packages/cli-standalone/) | Standalone CLI |

Consult the [workspace inventory](workspace.components.json) for additional components, dependency order and optional profiles. The current [DarkRalph app](dark-defi/) is separate: older Dark DeFi package paths and the former root `solana-clawd/dark` export are not part of the current root package contract.

## Formal verification — prove what you claim

The intended evidence lifecycle:

```text
Specification → explicit assumptions → Lean theorem
    → independent kernel check + axiom audit
    → executable correspondence
    → policy-bound authorization
    → signed execution receipt
    → independently verified chain readback
```

A successful theorem check proves the stated theorem under its assumptions. It does not automatically prove that an arbitrary TypeScript, Rust, or sBPF implementation enforces it.

| Evidence level | Meaning |
| --- | --- |
| Cataloged | Artifact has a manifest and digest. |
| Modeled | Explicit specification and assumptions exist. |
| Kernel-checked | The exact theorem and dependencies are independently checked. |
| Runtime-bound | Executable behavior is connected to the checked model. |
| Attested | A reviewed signer binds a receipt to the exact artifact or action. |
| On-chain verified | A deployed program actually checks the relevant proof or authorization condition. |

### Current wallet-policy evidence

The [publication note](docs/wallet-policy-publication.md) reports seven abstract policy theorems checked using Lean 4.36.0. The [JSON evidence receipt](evidence/clawd-wallet-policy-evidence.json) is available in this checkout. The proposed Solana memo has **not** been submitted according to that note.

[PR #164](https://github.com/x402agent/solana-clawd/pull/164) records the upstream port and regression checks. Remaining work includes implementation correspondence, executable refinement, full dependency audit, reviewed signer identity, independent approval and finalized chain readback.

The evidence does not certify the entire wallet, SolanaOS, any trading strategy, or a deployed program. See [#157](https://github.com/x402agent/solana-clawd/issues/157) and [#158](https://github.com/x402agent/solana-clawd/issues/158) for related tracked work.

## Verification and development

```bash
# Optional services profile, then build and check in dependency order
npm run workspace -- install services
npm run workspace -- verify services --task build
npm run workspace -- verify services --task check

npm test
npm run router:test
npm run stack:check
npm run smoke:readme
```

The smoke suite expects the services profile to be installed. It checks workspace integration, not real-world trading outcomes or external provider availability. Review the actual [Actions runs](https://github.com/x402agent/solana-clawd/actions) for the exact commit you intend to use.

For Rust, Anchor, Lean and other optional toolchains, follow component-specific instructions instead of assuming a root npm build covers them. Submodules are opt-in; inspect [`.gitmodules`](.gitmodules) first.

## Security and responsible operation

- Treat model outputs, remote tool responses and skill content as untrusted inputs.
- Keep credentials and key material local; do not place secrets in agent manifests, logs or proof artifacts.
- Use scoped permissions, explicit approvals and separate test wallets for development.
- Keep public services separate from local custody interfaces. A loopback service is not a substitute for authorization.
- Prefer local simulation and devnet; do not enable consequential live actions based solely on a README, test report or formal model.
- Report vulnerabilities privately using [SECURITY.md](SECURITY.md) or [GitHub private advisories](https://github.com/x402agent/solana-clawd/security/advisories/new).

The current evidence is scoped, and the publication note records unresolved advisory findings. This project is not represented as fully audited, quantum-safe or production-certified.

## Repository guide

```text
solana-clawd/
├── src/                    SDK and CLI facade
├── packages/               reusable SDK, wallet and runtime packages
├── sdk/                    agent runtime and integrations
├── mcp/ + gateway/         tool and service control plane
├── agents/ + agent-kit/    manifests, catalog and agent tools
├── operator/               operator runtime
├── automaton-main/         OODA runtime and dashboard
├── clawdrouter/            model routing
├── MemeBRain/ + memory/    persistent agent memory
├── attestation/            SAS and attestation tooling
├── formal_verification/    specifications and proof research
├── evidence/               scoped verification receipts
├── amm/ + Perps/           market integrations
├── x402/                   agent payments and commerce
├── programs/               Solana programs
├── dark-defi/              separate privacy application
├── tui/ + apps/            user interfaces
└── docs/                   development and integration documentation
```

Explore [REPO_MAP.md](docs/REPO_MAP.md), [documentation index](docs/README.md), [innovation notes](docs/INNOVATION.md), [migration guide](MIGRATE.md) and [hackathon guide](hackathon/README.md). The [previous README snapshot](https://github.com/x402agent/solana-clawd/blob/f6123fe55e11793b22ff40ab45f2304059fca39c/README.md) preserves historical feature guides and examples; re-check them against current code before use.

## Roadmap

| Milestone | State |
| --- | --- |
| Local agent workspace and MCP/Gateway integration | Documented implementation |
| Wallet hardening and offline migration | Merged; scoped regression evidence reported |
| Abstract Lean wallet-policy evidence | Kernel checks reported |
| SolanaOS native Lean migration | In progress |
| Proof-carrying skill admission | Research and integration |
| Independent runtime correspondence and refinement | Pending |
| Authenticated Witness receipts and finalized Solana evidence | Pending for the end-to-end path |
| PQ authorization, mobile custody and confidential composability | Experimental ecosystem work |
| Independent production security review | Not established |

## $CLAWD

Solana token mint (as documented by this repository):

```text
8cHzQHUS2s2h8TzCmfqPKYiM4dSt4roa3n7MyRLApump
```

[View mint on Solana Explorer](https://explorer.solana.com/address/8cHzQHUS2s2h8TzCmfqPKYiM4dSt4roa3n7MyRLApump). Independently verify the mint and network before interacting with a token. No token ownership, price, supply, return or investment claim is made here.

## Contributing and license

Read [CONTRIBUTING.md](CONTRIBUTING.md). Prefer focused changes, reproducible tests and precise evidence statements. When submitting verification work, identify the source commit, toolchain, assumptions, checked obligations and limits of the claim.

This repository's root [license](LICENSE) is **MIT**. Vendored or upstream components and separate repositories retain their applicable terms.

<div align="center">

---

**🦞 CLAWD — Intelligence proposes. Policy authorizes. Evidence verifies.**

*The shell molts. The laws do not.*

[solanaclawd.com](https://solanaclawd.com) · [solanaos.net](https://solanaos.net) · [x402.wtf](https://x402.wtf)

</div>
