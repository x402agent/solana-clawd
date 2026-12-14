# Repository map

This is the human-readable directory index. The [workspace manifest](../workspace.components.json) is the source of truth for build profiles and dependencies; directory placement alone does not establish build or deployment readiness.

| Area | Paths | Role |
| --- | --- | --- |
| Core runtime | [`src/`](../src/), [`sdk/`](../sdk/), [`clawdrouter/`](../clawdrouter/), [`leviathan/`](../leviathan/), [`mcp/`](../mcp/), [`gateway/`](../gateway/), [`tui/`](../tui/) | Root distribution, agent runtime, model routing and local control plane |
| Agents and knowledge | [`agents/`](../agents/), [`agent-kit/`](../agent-kit/), [`agent-tasks/`](../agent-tasks/), [`skills/`](../skills/), [`memory/`](../memory/), [`MemeBRain/`](../MemeBRain/), [`llm-wiki-tang/`](../llm-wiki-tang/), [`moltbook-agent/`](../moltbook-agent/), [`ooda/`](../ooda/), [`deep-clawd/`](../deep-clawd/), [`operator/`](../operator/) | Agent catalogs, orchestration, memory and research |
| Clients and independent apps | [`apps/`](../apps/), [`chrome-extension/`](../chrome-extension/), [`clawd-cloud-os/`](../clawd-cloud-os/), [`clawdcli/`](../clawdcli/), [`tailclawd/`](../tailclawd/), [`automaton-main/`](../automaton-main/), [`plugin.delivery/`](../plugin.delivery/) | Desktop, browser, terminal and separately built apps |
| Trading and on-chain programs | [`amm/`](../amm/), [`Perps/`](../Perps/), [`programs/`](../programs/), [`pinocchio/`](../pinocchio/), [`llm_oracle/`](../llm_oracle/), [`pump-fun/`](../pump-fun/), [`ore-master/`](../ore-master/), [`vulcan-cli-master/`](../vulcan-cli-master/) | Markets, oracle integrations and program research |
| Trust, privacy and evidence | [`attestation/`](../attestation/), [`formal_verification/`](../formal_verification/), [`evidence/`](../evidence/), [`dark-defi/`](../dark-defi/) | Attestation, scoped proofs, evidence and privacy research |
| Protocols and integrations | [`x402/`](../x402/), [`a2a-x402-main/`](../a2a-x402-main/), [`adk/`](../adk/), [`email-worker/`](../email-worker/), [`openShell/`](../openShell/), [`python/`](../python/) | Payments and interoperability |
| Reusable packages | [`packages/`](../packages/) | Independent packages; see package index |
| Optional Git submodules | [`openclawd/`](../openclawd/), [`payments/`](../payments/), [`ultra/`](../ultra/) | Pinned external trees; initialize only when needed |
| Development and documentation | [`scripts/`](../scripts/), [`docs/`](../docs/), [`examples/`](../examples/), [`hackathon/`](../hackathon/), [`data/`](../data/), [`starter/`](../starter/), [`.github/`](../.github/), [`.claude/`](../.claude/) | Tooling, documentation, fixtures and configuration |

The three Percolator gitlinks under `llm_oracle/upstream/` are separate optional submodules. The two historical `my-project-public*` declarations have no matching root gitlink in the inspected baseline; retain their metadata pending a dedicated integration review. Do not recursively initialize every submodule by default.

## Build boundaries

- Root toolchain: Node 22 and npm, as declared in the root package. Other components may have their own toolchains and lockfiles.
- Core profile: use [WORKSPACE.md](WORKSPACE.md) for installation, build and verification order. The services, packages and attestation profiles are explicit opt-ins.
- Use the [package index](../packages/README.md) and [application index](../apps/README.md) before changing individual components.
- Preserve exact casing, existing package paths, pinned gitlinks, proof receipts, deployment configuration and public entrypoints. A future physical migration needs its own dependency and deployment checks.

## Maintenance

Read the [cleanup guide](REPO_CLEANUP_AUDIT.md) before removing files. The [documentation index](README.md) contains the reading order and specialist guides.
