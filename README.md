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

### Cryptographic Layer for Autonomous Work & Decisions

**The Sovereign Agentic Operating System**

**SOLANA NATIVE · LEAN 4 · x402**

**SENSE → THINK → PROVE → AUTHORIZE → EXECUTE → ATTEST → LEARN**

*The shell molts. The laws do not.*

[![Solana](https://img.shields.io/badge/Solana-native-9945FF?style=flat-square&logo=solana)](https://solana.com)
[![Lean](https://img.shields.io/badge/Lean_4-formal_methods-14F195?style=flat-square)](https://github.com/aeyakovenko/lean-svm)
[![Node](https://img.shields.io/badge/Node.js-22-14F195?style=flat-square)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-9945FF?style=flat-square)](./LICENSE)
[![CI](https://img.shields.io/badge/CI-workflow_results-20232A?style=flat-square)](https://github.com/x402agent/solana-clawd/actions)

[Website](https://solanaclawd.com) · [SolanaOS](https://solanaos.net) · [x402](https://x402.wtf) · [LEAN Trading](https://lean.trading) · [Skill Hub](https://github.com/Solizardking/skillhub-main) · [Developer ecosystem](https://github.com/Solizardking)

[![Terminal](https://img.shields.io/badge/WEB_TERMINAL-CLAWD-14F195?style=for-the-badge)](https://solanaclawd.com/terminal)
[![SDK Graph](https://img.shields.io/badge/SDK_GRAPH-x402.wtf-9945FF?style=for-the-badge)](https://x402.wtf/sdk)
[![ORE](https://img.shields.io/badge/ORE-MINING_AGENT-F59E0B?style=for-the-badge)](#clawd-ore-mining-agent)
[![Dark DeFi](https://img.shields.io/badge/DARK_DEFI-PRIVACY_RESEARCH-29233F?style=for-the-badge)](#dark-defi--privacy-layer)
[![npm](https://img.shields.io/badge/npm-solana--clawd-CB3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/solana-clawd)
[![Phoenix](https://img.shields.io/badge/Phoenix-perps-FF5F1F?style=flat-square)](https://phoenix.trade)
[![Backrooms](https://img.shields.io/badge/Backrooms-agent_experiment-FFD700?style=flat-square)](https://backrooms.x402.wtf)
[![Colosseum](https://img.shields.io/badge/Colosseum-hackathon-14F195?style=flat-square)](https://arena.colosseum.org/projects/explore/solana-clawd)

[Proof-carrying ecosystem](#clawd--proof-carrying-ecosystem) · [Proof of Agentic Action](#proof-of-agentic-action) · [AUD Loop](#aud-loop--algorithmic-utility-delta) · [ORE](#clawd-ore-mining-agent) · [Dark DeFi](#dark-defi--privacy-layer) · [Bitwarden](#bitwarden-secrets-manager--installation-integration) · [SDK graph](#hosted-sdk-graph) · [Quick start](#start-here)

</div>

---

[Latest updates](#whats-new--december-14-2026) · [Runtime migration](docs/RUNTIME_CONSOLIDATION.md) · [Physical cleanup](docs/PHYSICAL_CLEANUP.md)

## Navigate CLAWD

| I want to… | Start here |
| --- | --- |
| Run the local agent stack | [Workspace setup](docs/WORKSPACE.md) · [Start here](STARTHERE.md) |
| Build an integration | [SDK](sdk/README.md) · [Packages](packages/README.md) · [Apps](apps/README.md) |
| Explore the ecosystem | [Repository map](docs/REPO_MAP.md) · [All documentation](docs/README.md) |
| Review trust and proofs | [Security policy](SECURITY.md) · [Formal verification](formal_verification/README.md) · [Evidence](evidence/clawd-wallet-policy-evidence.json) |
| Maintain the repository | [Contributing](CONTRIBUTING.md) · [Cleanup guide](docs/REPO_CLEANUP_AUDIT.md) |

## What's new — December 14, 2026

**CLAWD 1.7.0 · Canonical runtime 1.3.0 · Solana-native agent infrastructure**

The repository now has a canonical-first runtime, consolidated SDK/wallet build entrypoints, a reproducible dependency repair, independently compiled Perps variants, a Vault ownership-proof foundation, and a cleaner physical source tree. Snapshot: [`36b9f455`](https://github.com/x402agent/solana-clawd/tree/36b9f455b4c6ca9df4f6b38ffa0b6179ac49db73), through merged [PR #194](https://github.com/x402agent/solana-clawd/pull/194). Versions refer to individual package manifests, not a coordinated release or live deployment.

| Latest milestone | Evidence / status |
| --- | --- |
| Repository organization | [#183](https://github.com/x402agent/solana-clawd/pull/183)–[#184](https://github.com/x402agent/solana-clawd/pull/184): unified navigation, component inventory, reproducible duplicate accounting and organization CI. |
| Canonical SDK and wallet | [#185](https://github.com/x402agent/solana-clawd/pull/185): root package build targets; identical source/configuration checks; legacy paths retained. |
| CLAWD runtime | [#186](https://github.com/x402agent/solana-clawd/pull/186)–[#189](https://github.com/x402agent/solana-clawd/pull/189): repaired canonical lockfile, React 19 / Ink 7, both independent builds and canonical-first build routing passed [strict CI](https://github.com/x402agent/solana-clawd/actions/runs/49386132340) and [routing CI](https://github.com/x402agent/solana-clawd/actions/runs/49386411674). |
| Offline behavioral checks | [#190](https://github.com/x402agent/solana-clawd/pull/190): both variants passed five synthetic terminal and native SQLite checks in [CI](https://github.com/x402agent/solana-clawd/actions/runs/49386917442). Not full interactive parity. |
| Canonical startup | [#191](https://github.com/x402agent/solana-clawd/pull/191)–[#192](https://github.com/x402agent/solana-clawd/pull/192): SDK start/dev target the root runtime, explicit legacy commands remain; latest startup-routing CI not yet confirmed. |
| Perps | [#187](https://github.com/x402agent/solana-clawd/pull/187): 1.5.0 and legacy 1.0.0 compiled independently in [CI](https://github.com/x402agent/solana-clawd/actions/runs/49385580909); execution and API parity not established. |
| Physical cleanup | [#193](https://github.com/x402agent/solana-clawd/pull/193)–[#194](https://github.com/x402agent/solana-clawd/pull/194): four duplicate BeepBoop asset paths retired, 2,663,573 logical bytes removed, canonical assets retained. Latest merged-tree CI and external hosting compatibility not yet confirmed. |
| CLAWD Vault | [#166](https://github.com/x402agent/solana-clawd/pull/166)–[#182](https://github.com/x402agent/solana-clawd/pull/182): Neon/Supabase build modes, authenticated API/MCP, tenant database boundaries, evidence conventions, optional Privy connectivity and disabled-by-default Solana wallet ownership proofs. [#182 CI](https://github.com/x402agent/solana-clawd/actions/runs/49016168904) passed. Live migration, rate limits, concurrency/browser verification and activation remain release gates. |
| Wallet security and Lean | [#164](https://github.com/x402agent/solana-clawd/pull/164): authenticated loopback-first access, encrypted V2 storage, offline migration and removal of key-export HTTP endpoints. [Seven abstract policy theorems](docs/wallet-policy-publication.md) checked by Lean 4.36.0 with no axiom dependencies reported in [evidence](evidence/clawd-wallet-policy-evidence.json). Runtime refinement and on-chain publication are not established. |

### Canonical project map

| Layer | Source / entrypoint |
| --- | --- |
| Runtime, CLI and AUD | [packages/clawd](packages/clawd/) |
| Solana SDK and wallet | [packages/clawd-sdk](packages/clawd-sdk/) · [packages/clawd-wallet](packages/clawd-wallet/) |
| Perps | [packages/clawd-perps](packages/clawd-perps/) · [legacy SDK variant](sdk/packages/clawd-perps/) |
| SDK and standalone compatibility | [sdk](sdk/README.md) · [package migration](docs/PACKAGE_MIGRATION.md) |
| Applications and agents | [apps](apps/README.md) · [agents](agents/) · [BeepBoop](apps/beepboop/) |
| Vault and identity | [Vault ownership design](llm-wiki-tang/neon/WALLET_OWNERSHIP.md) · [wallet policy evidence](docs/wallet-policy-publication.md) |
| Proofs and receipts | [formal verification](formal_verification/) · [evidence](evidence/) · [attestation](attestation/) |
| Programs, gateway and tools | [programs](programs/) · [gateway](gateway/) · [MCP](mcp/) · [skills](skills/) |

### Local workspace

Node **22** and **npm 10.9.2** are the canonical root toolchain. Independent Bun/pnpm components retain their own boundaries. Start with read-only workspace and inventory checks:

```bash
npm run workspace:doctor
npm run repo:inventory
npm test
```

See [workspace setup](docs/WORKSPACE.md) for installation and [runtime migration](docs/RUNTIME_CONSOLIDATION.md) for canonical and legacy commands. [Physical cleanup](docs/PHYSICAL_CLEANUP.md) records retained assets and dependency ownership.

### Connected ecosystem — research and integrations

| Project | Direction |
| --- | --- |
| [SolanaOS](https://github.com/x402agent/SolanaOS) | Native Lean migration, routing, policies and Percolator risk models ([#91](https://github.com/x402agent/SolanaOS/pull/91), [#90](https://github.com/x402agent/SolanaOS/pull/90)). |
| [Lean SVM](https://github.com/aeyakovenko/lean-svm) | Lean-based Solana executable verification research; upstream contributions and proof obligations remain distinct from CLAWD releases. |
| [LEAN Trading](https://lean.trading) | Market interfaces and proof-carrying execution research across the wider ecosystem. |
| [AXIOM](https://github.com/Solizardking/lean-primitives) | Policy specification, governance and verification research; HADES evidence review and ZEUS authorization are target architecture layers. |
| [Skill Hub](https://github.com/Solizardking/skillhub-main) | Versioned skill catalog; catalog inclusion is not formal verification. |
| [Solana OS PQ](https://github.com/Solizardking/solana-os-pq) | Experimental post-quantum key registry and Lean model; registry commitments alone do not make Solana signatures quantum-safe. |

**Remaining gates:** finish startup/cleanup CI, validate standalone SDK and distribution consumers, reconcile separate Perps APIs, retire redundant implementations only after compatibility checks, and establish full integration evidence. Preserve all wallet, authorization and proof gates. These are repository-reported results and research directions, not a fresh independent security audit, live service verification or production certification.

## CLAWD — Proof-carrying ecosystem

**CLAWD = Cryptographic Layer for Autonomous Work & Decisions.** The project aims to turn model-generated proposals into policy-bound, verifiable action objects, not merely conversational outputs.

| Layer | Conventional approach | CLAWD direction |
| --- | --- | --- |
| Model | Answer generation | Routed, scored, policy-bound model execution |
| Agent | Tool wrapper | Permissioned agent with wallet and constitution |
| Identity | API key / account | Wallet-native identity and MPL Core integration |
| Trust | Platform-controlled logs | Portable SAS attestations and signed receipts |
| Payment | Subscription / API billing | x402 pay-per-action Solana settlement |
| Execution | Opaque tool call | Simulated, authorized and journaled action |
| Memory | Application silo | Local-first vault and evidence references |
| Security | Prompt filters | Policy enforcement and formal verification gates |
| Privacy | Platform custody | Encrypted local state and selective disclosure |
| Market | Application users | Agentic economic activity with AUD-scored routes |

```text
                 AGENT / SKILL / MCP / MODEL / ACTION
                                 │
                       AXIOM · Typed intent + policy
                                 │
                           Lean obligations
                                 │
                       CLAWD Prover / Son of Anton
                                 │
                        Independent kernel check
                                 │
                       ZEUS · Exact authorization
                                 │
                         Isolated execution gate
                                 │
                          LEAN Witness receipt
                                 │
                      HADES · Evidence inspection
                                 │
                         Solana evidence + finality
```

This is the target proof-carrying architecture. Local checking and explicit approval of consequential actions are design priorities. Paper trading and sandbox coding are initial scopes. Full executable correspondence, independent authorization enforcement and chain finality for this complete pipeline remain to be established. External proving services require disclosure and approval before use.

## Proof of Agentic Action

**Intelligence proposes. Policy authorizes. Evidence verifies.**

The proposed receipt contract binds an action to its agent identity, inputs, model route, tool manifest, policy and execution outcome. This illustrative JSON is not a signed receipt or a production schema guarantee.

```json
{
  "agent_id": "clawd://agent/example",
  "operator_wallet": null,
  "model_route": { "provider": "local", "model": "example" },
  "input_hash": "...",
  "tool_manifest_hash": "...",
  "memory_context_hash": "...",
  "output_hash": "...",
  "action_type": "research",
  "risk_score": null,
  "human_approval_required": true,
  "execution_receipt": {
    "tx_sig": null,
    "venue": "sandbox",
    "status": "simulated"
  },
  "attestation": {
    "schema": "clawd.agent.action.v1",
    "issuer": null,
    "signature": null
  }
}
```

A real receipt requires canonical serialization, actual digests, reviewed signer identity, signature verification and (where applicable) transaction readback. An unsigned example cannot authorize an action. See [SAS tooling](attestation/), [formal verification](formal_verification/) and the [wallet policy evidence](docs/wallet-policy-publication.md).

## AUD Loop — Algorithmic Utility Delta

CLAWD seeks to optimize **verified action utility per dollar, second and unit of risk**, rather than only answer quality per token.

```text
Conceptual AUD = (N × F × V × A × E × T) / (C × L × R × O)

N = reach          F = frequency
V = verifiability  A = autonomy
E = economic gain  T = trust / auditability

C = cost           L = latency
R = risk           O = opacity
```

The implemented heuristic uses logarithmic reach, adds one to each gain factor, and floors denominator factors at 0.001:

```text
AUD = (1 + log10(max(N,1))) × F × (1+V) × (1+A) × (1+E) × (1+T)
      ─────────────────────────────────────────────────────────────
               max(C,.001) × max(L,.001) × max(R,.001) × max(O,.001)
```

Source: [packages/clawd/src/aud-loop.ts](packages/clawd/src/aud-loop.ts).

```ts
import { computeAud, rankRoutes, AUD_PROFILES } from "./aud-loop.js";

const baseline = computeAud(AUD_PROFILES.sota_baseline);
const candidate = computeAud({
  ...AUD_PROFILES.clawd_verified_action,
  reach: 50_000,
});

const ranked = rankRoutes([
  { label: "baseline", factors: AUD_PROFILES.sota_baseline },
  { label: "candidate", factors: AUD_PROFILES.clawd_verified_action },
]);
console.log(baseline.summary, candidate.summary, ranked[0].label);
```

| Mode | Intended routing preference |
| --- | --- |
| `fast` | Low cost and latency |
| `deep` | Reasoning and auditability |
| `private` | Low opacity / private execution preference |
| `verified` | High verifiability, low opacity |
| `economic` | Economic execution gain |
| `trading` | Low latency, economic execution |
| `court` | High-risk review and audit trail |

The profiles are illustrative assumptions, not measured comparisons against competing systems. AUD is a ranking heuristic, not a cryptographic proof, safety gate, or assurance of financial returns.

## CLAWD ORE Mining Agent

<div align="center">

[![ORE v3](https://img.shields.io/badge/ORE_v3-AGENT_RESEARCH-F59E0B?style=for-the-badge)](agents/ore-miner/)
[![OODA](https://img.shields.io/badge/CLAWD_LOOP-OBSERVE_ORIENT_DECIDE_ACT-14F195?style=for-the-badge)](agents/ore-miner/ore.txt)

</div>

```text
╔══════════════════════════════════════════════════════════╗
║            C L A W D  /  O R E  A G E N T                ║
║           Observe → Orient → Decide → Act                ║
╠══════════════════════════════════════════════════════════╣
║          25-SQUARE BOARD · ILLUSTRATIVE VIEW             ║
║                                                          ║
║            00    01    02    03    04                    ║
║            ▓▓    ░░    ▓▓    ░░    ▓▓                    ║
║            05    06    07    08    09                    ║
║            ░░    ▓▓    ░░    ▓▓    ░░                    ║
║            10    11    12    13    14                    ║
║            ▓▓    ░░    ░░    ▓▓    ▓▓                    ║
║            15    16    17    18    19                    ║
║            ░░    ▓▓    ▓▓    ░░    ░░                    ║
║            20    21    22    23    24                    ║
║            ▓▓    ░░    ▓▓    ░░    ▓▓                    ║
║                                                          ║
║            STATUS / OBSERVE · READ-ONLY FIRST            ║
╚══════════════════════════════════════════════════════════╝
```

ORE v3 agent research includes a DeepSeek-oriented decision loop, alternative model providers, status and observation modes, a dashboard (configured default port 3333 in mining mode), and optional Convex persistence. Board above is a mockup, not live market data.

```bash
npm run ore:install
# Configure a read-only RPC using agents/ore-miner/.env.example.
npm run ore:status
npm run ore:observe
```

See [agent source](agents/ore-miner/), [briefing](agents/ore-miner/ore.txt) and [ORE CLI tree](ore-master/). Mining can risk real SOL; no guaranteed or infinite expected return is claimed. Do not connect a funded wallet for observation.

## Dark DeFi — Privacy Layer

[![DarkDefi banner](dark-defi/assets/darkdefi.svg)](dark-defi/)

Dark DeFi brings confidential-computation and privacy research into the broader CLAWD ecosystem. The original direction includes shielded balances, TEE-attested agents, privacy-preserving settlement and selectively disclosed evidence.

| Component | Current scope |
| --- | --- |
| [DarkRalph](dark-defi/) | Present in this checkout: operations TUI, automation control plane, release-gate and Solana program mesh. |
| [Dark program source](dark-defi/dark-protocol-program/) | Separate on-chain program tree; deployment and audit status require independent checks. |
| [Dark Protocol](https://github.com/Solizardking/dark-protocol) | Companion confidential DeFi research; shielded transactions and composability direction. |
| TEE / SAS | [Attestation tooling](attestation/) and private inference research. |
| Legacy privacy SDK | Historical Sapling, shielded swap, and TEE package layout; absent from the current root SDK export contract. |

Current DarkRalph build and test commands, with Bun installed:

```bash
cd dark-defi
bun install
bun run build
bun run test
```

The historical privacy SDK's package tree and `solana-clawd/dark` import are not present in the current workspace. See the [DarkRalph README](dark-defi/README.md) and [workspace compatibility note](docs/WORKSPACE.md). Do not infer production privacy or anonymous execution from this research description.

## Bitwarden Secrets Manager — Installation Integration

**Optional secrets-management direction.** [Bitwarden Secrets Manager](https://bitwarden.com/products/secrets-manager/) is the documented historical integration and a candidate for restoration. The old `mcp/bitwarden-secrets.sh` helper and installer bootstrap are not present in the current default-branch source; automatic hydration is not currently promised.

```text
       TARGET SECRET DELIVERY
       Scoped machine identity
                 │
       Secrets manager / bws CLI
                 │
       Approved service-specific variables
                 │
       Local runtime environment
                 │
       Redacted logs and rotation
```

| Rule | Recommended handling |
| --- | --- |
| Environment files | Keep local; never commit credential values |
| Launchers | No embedded tokens or private keys |
| Machine access tokens | Scoped to the intended service, securely stored |
| Wallet custody | Separate from general provider and installer credentials |
| Verification | Scan commits and artifacts; rotate any exposed credential |

For the working setup, use [the current environment template](.env.example), [workspace guide](docs/WORKSPACE.md), and [MCP installer source](mcp/install.sh). Inspect the installers before running them. See [official Bitwarden documentation](https://bitwarden.com/help/secrets-manager-cli/) for independent setup. No zero-secret-in-Git guarantee is made without an actual audit.

## Hosted SDK Graph

The documented public x402 SDK graph is intended to expose public-safe package, skill, example and integration metadata for builders and agents.

| Surface | URL |
| --- | --- |
| SDK dashboard | [x402.wtf/sdk](https://x402.wtf/sdk) |
| Machine-readable manifest | [SDK API](https://x402.wtf/api/solana-clawd/sdk) |
| Package map | [Packages API](https://x402.wtf/api/solana-clawd/packages) |
| Source activation map | [Source API](https://x402.wtf/api/solana-clawd/source) |

Hosted endpoint availability has not been rechecked. Local SDK maintenance commands are present in [sdk/package.json](sdk/package.json):

```bash
npm --prefix sdk run harness:packages
npm --prefix sdk run skills:sync
npm --prefix sdk run mcp:build
npm --prefix sdk run x402:build
```

See [SDK source](sdk/) and [workspace guide](docs/WORKSPACE.md). Install the relevant component prerequisites before building.

---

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

### Runtime and workspace guide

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
