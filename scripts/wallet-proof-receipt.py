"""Emit a candidate evidence index after the successful wallet kernel/audit job.

This is not an AXIOM admission receipt or HADES certificate.
"""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    out = Path(sys.argv[1])
    root = Path(__file__).resolve().parents[1]
    paths = [
        "packages/agentwallet/lean/WalletPolicy.lean",
        "packages/agentwallet/lean/WalletPolicyAudit.lean",
        ".github/workflows/wallet-lean-kernel.yml",
        "scripts/wallet-proof-receipt.py",
    ]
    logs = ["version.txt", "source.sha256", "build.txt", "axioms.txt", "WalletPolicy.olean"]
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
    if commit != os.environ["GITHUB_SHA"]:
        raise SystemExit("Checkout does not match workflow revision")
    sources = {}
    for name in paths:
        data = subprocess.check_output(["git", "show", f"{commit}:{name}"], cwd=root)
        sha = hashlib.sha256(data).hexdigest()
        if sha != digest(root / name):
            raise SystemExit("Source differs from committed bytes: " + name)
        sources[name] = sha
    if any(not (out / name).is_file() for name in logs):
        raise SystemExit("Missing evidence")
    receipt = {
        "schema": "clawd-wallet-proof-candidate-v1",
        "repository": os.environ["GITHUB_REPOSITORY"],
        "commit": commit,
        "workflowRun": os.environ["GITHUB_RUN_ID"],
        "workflowAttempt": os.environ["GITHUB_RUN_ATTEMPT"],
        "toolchain": "leanprover/lean4:v4.36.0",
        "scope": "abstract wallet policy; statement compatibility and axiom audit",
        "sourceSha256": sources,
        "artifactSha256": {name: digest(out / name) for name in logs},
        "requiredTheorems": [
            "WalletPolicy." + name for name in [
                "noUnauthenticated", "noDisallowedOrigin", "noHttpKeyExport",
                "noHttpVaultExport", "noUnverifiedMigration", "noOverwrite",
                "noUnauthenticatedMigration"
            ]
        ],
        "ciKernelAudit": "passed",
        "independentStatementApproval": "pending",
        "leanClientReplay": "pending",
        "hostedProver": "not_requested",
        "axiomAdmission": "pending",
        "hadesReproduction": "pending",
        "runtimeRefinement": "not_established",
        "releaseAuthorization": False,
    }
    raw = (json.dumps(receipt, sort_keys=True, indent=2) + "\n").encode()
    (out / "candidate.json").write_bytes(raw)
    (out / "candidate.sha256").write_text(hashlib.sha256(raw).hexdigest() + "  candidate.json\n")

if __name__ == "__main__":
    main()
