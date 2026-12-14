# CLAWD documentation

Start with the [root README](../README.md) for the project overview. This index groups current tracked guides by purpose. A guide's presence does not certify a deployed service or prove executable correspondence.

## Getting started and development

| Guide | Purpose |
| --- | --- |
| [Workspace](WORKSPACE.md) | Local setup, profiles, checks and service integration |
| [Repository map](REPO_MAP.md) | Complete top-level directory navigation |
| [Start here](../STARTHERE.md) | Extended onboarding |
| [Architecture](architecture.md) | System design |
| [SDK integration](SDK_INTEGRATION_DECISION.md) | SDK boundaries and decisions |
| [Packages](../packages/README.md) · [Apps](../apps/README.md) | Component indexes |
| [Physical cleanup](PHYSICAL_CLEANUP.md) | Asset retirement and package-manager ownership |
| [Dependency reconciliation](DEPENDENCY_RECONCILIATION.md) | Runtime lockfile repair and Perps compile gates |
| [Runtime consolidation](RUNTIME_CONSOLIDATION.md) | Independent compile and CLI compatibility gates |
| [Canonical package migration](PACKAGE_MIGRATION.md) | SDK and wallet build routing and compatibility gates |
| [Consolidation plan](REPO_CONSOLIDATION.md) | Duplicate review, package-manager boundaries and inventory |
| [Contributing](../CONTRIBUTING.md) · [Cleanup](REPO_CLEANUP_AUDIT.md) | Maintenance and contribution workflow |
| [Migration](../MIGRATE.md) · [OpenClaw migration](migrate-from-openclaw.md) | Migration notes |
| [Browser](../BROWSER.md) · [Gateway snapshot](../gateway-destinations-snapshot.md) | Client and gateway reference |

## Agent research and security

| Guide | Purpose |
| --- | --- |
| [SOUL](../SOUL.md) · [Innovation](INNOVATION.md) | Agent principles and research directions |
| [Security](../SECURITY.md) · [Formal verification](../formal_verification/README.md) | Security policy and proof scope |
| [Wallet policy evidence](wallet-policy-publication.md) · [Receipt](../evidence/clawd-wallet-policy-evidence.json) | Scoped wallet policy evidence |
| [Claude Code adaptation](claude-code-adaptation-plan.md) · [Report](claude-code-adaptation-report.md) | Adaptation research |
| [OpenRouter listing](OPENROUTER-APP-LISTING.md) · [Attribution migration](OPENROUTER-ATTRIBUTION-MIGRATION.md) | Provider integration notes |

## Markets, payments and privacy

| Guide | Purpose |
| --- | --- |
| [Trade](../TRADE.md) · [Trading notes](TRADE.md) · [Strategy](../STRATEGY.md) | Trading documentation and strategy reference |
| [Risk engine](risk-engine-spec.md) · [dFlow stack](DFLOW_STACK.md) · [dFlow references](dflow/) | Risk and market integration |
| [P-token explorer](PTOKEN_EXPLORER.md) · [Launchpad](PTOKEN_LAUNCHPAD.md) | Token tooling |
| [Agentic commerce](AGENTIC_COMMERCE.md) | Payment and commerce model |
| [Dark DeFi](../DARKDEFI.md) | Privacy research |

## Historical and submission materials

[Hackathon overview](../HACKATHON.md) · [Hackathon folder](../hackathon/README.md) · [Launch notes](HACKATHON_LAUNCH.md) · [Upgrade notes](../upgrade.txt).

Treat dated examples and historical instructions as reference; verify commands against the current manifest and component documentation before execution.
