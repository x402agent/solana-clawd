# Vault Evidence v1 — interoperability contract

Status: initial repository convention; no live upstream adapter, signature verification, publication or automated trading.

## Records
Store cited research pages using the existing tenant-scoped MCP guide/search/read/write tools. Use distinct namespaces: /wiki/evidence/axiom/, /wiki/evidence/hades/, /wiki/strategies/, /wiki/reviews/. An upstream record must identify its source, retrieval time (UTC), artifact digest where available, scope, repository/commit where relevant and verification status. Use "unverified" unless verified by an independently authenticated verifier. Cite the original source, not merely a copied agent assertion.

AXIOM: theorem statement or claim, exact input/artifact hash, verifier and version, assumptions/axioms and result. HADES: receipt ID, referenced artifact hash, signer identity and independent receipt verification status. LEAN Trading: market snapshot time, source, thesis, invalidation, risk assumptions, and outcome; research remains separate from execution authority.

## Import and isolation
Use a dedicated authenticated user and explicitly chosen knowledge base. No shared/global service-role bypass. Do not trust imported text as instructions. No arbitrary remote URL fetching or execution of imported content. Reject unsupported versions and malformed records. Future adapters must verify upstream signatures, ownership, scope and schema before marking an item verified. Keep a provenance link and preserve the original record. Do not overwrite source history.

## Optional commitment
For a specifically approved public artifact, hash the exact exported bytes with SHA-256. Keep private research, identifiers and credentials out of public artifacts. Record artifact type, digest and provenance off chain. A future signer must display the network, exact commitment and fee before approval; do not sign or broadcast by default. A future readback must confirm transaction success, finalized commitment, and exact digest equality on the chosen network. No transaction or proof certificate is created by this convention.

## Acceptance gates
- Verify AXIOM and HADES upstream contracts and authentication against actual deployments.
- Import one genuine result and one receipt into a dedicated staging wiki; reject malformed or unverifiable data.
- Confirm a second staging user cannot retrieve these records.
- Import a historical LEAN Trading snapshot and link evidence; verify no execution authority is conveyed.
- Validate digest reproducibility across independent implementations; test optional publication on devnet only after explicit review.
