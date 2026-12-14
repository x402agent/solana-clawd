# Physical repository cleanup and dependency ownership

Baseline: [`db7a17f2`](https://github.com/x402agent/solana-clawd/tree/db7a17f26735a881f028ae3e77d1fdb35e01a5ce), after merged PR #191. Startup-routing CI was queued when reviewed; source retirement is not yet authorized by the available compatibility evidence.

## First physical cleanup

BeepBoop Vite inputs are declared in `apps/beepboop/site/vite.config.ts`: root index, wallet, hub and p/index. The nested `site/site/index.html` is a distinct legacy page, not a declared Vite input. It references app-icon.png and clicky-demo.gif; both nested copies remain to preserve the page's standalone relative links. The two other nested asset copies were not referenced by the current or legacy landing pages or found as nested asset consumers in repository search:

| Removed nested file (under apps/beepboop/site/site/assets) | Bytes | Canonical retained copy |
| --- | ---: | --- |
| app-screenshot.jpg | 60,050 | apps/beepboop/site/assets/app-screenshot.jpg |
| permissions.png | 164,785 | apps/beepboop/site/assets/permissions.png |

The original Git object IDs were identical to the retained files; the macOS app asset catalog copies also remain. Total removed logical content: 224,835 bytes. These are tracked-path removals, not a promise of smaller packed Git history. The active Vite entrypoints and legacy HTML are unchanged. External direct asset URL consumers and external deployment configuration could not be exhaustively established; review before deploying this cleanup.

## Package-manager boundaries

| Boundary | Current policy |
| --- | --- |
| Root workspace | Node 22, npm 10.9.2, root package-lock.json |
| Root package-local compile jobs | npm ci --workspaces=false using the respective package-local lock |
| SDK | Independent npm build root; retain existing pnpm lock until standalone/distribution use is checked |
| SDK library | Explicit Bun scripts in root manifest |
| Dark DeFi | Documented independent Bun workflow |
| Other vendored/independent components | Preserve their declared manager and lockfiles until ownership is verified |

Do not delete root bun.lock yet: repository search is not a complete inventory of external automation, and root Bun usage was historically documented. The contributing guide now distinguishes the canonical root npm path from component-specific tooling. No lockfile is regenerated or removed here.

## Remaining SDK consumers and retirement gates

The nested SDK wallet example imports `../packages/clawd-wallet/src/index.js` directly from its own tree, and the SDK README describes a package graph exposed by an external service. Explicit legacy commands and standalone SDK consumers remain supported. No duplicate package implementation is deleted until its relative imports, build output, publishing paths and external consumers are migrated and independently tested. The runtime startup routing check must pass before further retirement.

The organization workflow now checks the physical removals, local landing-page asset references, root package manager policy and the known standalone wallet consumer. These are static checks, not deployment or behavioral certification.

## Follow-up: shared site assets (PR #194)

PR #193 removed the two unused copies listed above. PR #194 removes the remaining two identical nested images (app-icon.png and clicky-demo.gif, 2,438,738 logical bytes) and updates the retained nested page to reference ../assets/. Across both PRs, 2,663,573 logical bytes are removed; all canonical files remain. The earlier statement that the two referenced nested images remain describes the #193 baseline, not the final layout. Direct external URLs and independently hosted nested pages may need hosting adjustments; this change does not authorize deployment. Both organization test suites remain enabled.
