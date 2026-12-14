"""Read-only wallet evidence preflight. Never executes downloaded proof artifacts."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

SOURCES = (
    "packages/agentwallet/lean/WalletPolicy.lean",
    "packages/agentwallet/lean/WalletPolicyAudit.lean",
    ".github/workflows/wallet-lean-kernel.yml",
    "scripts/wallet-proof-receipt.py",
)
ARTIFACTS = ("version.txt", "source.sha256", "build.txt", "axioms.txt", "WalletPolicy.olean")
THEOREMS = tuple("WalletPolicy." + n for n in (
    "noUnauthenticated", "noDisallowedOrigin", "noHttpKeyExport",
    "noHttpVaultExport", "noUnverifiedMigration", "noOverwrite",
    "noUnauthenticatedMigration",
))

def sha(data):
    return hashlib.sha256(data).hexdigest()

def require(ok, message):
    if not ok:
        raise ValueError(message)

def unique_object(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, "Duplicate JSON key")
        result[key] = value
    return result

def read_member(directory, name):
    p = directory / name
    require(p.is_file() and not p.is_symlink(), "Missing or nonregular member: " + name)
    require(p.stat().st_size <= 32 * 1024 * 1024, "Oversized member: " + name)
    return p.read_bytes()

def verify(directory, commit, run, attempt, expected_sha, source_reader):
    require(re.fullmatch(r"[a-f0-9]{40}", commit), "Invalid expected commit")
    require(re.fullmatch(r"[1-9][0-9]*", run) and re.fullmatch(r"[1-9][0-9]*", attempt), "Invalid run identity")
    require(re.fullmatch(r"[a-f0-9]{64}", expected_sha), "Invalid expected digest")
    raw = read_member(directory, "candidate.json")
    require(sha(raw) == expected_sha, "Candidate digest mismatch")
    require(read_member(directory, "candidate.sha256") == (expected_sha + "  candidate.json\n").encode(), "Sidecar mismatch")
    data = json.loads(raw, object_pairs_hook=unique_object)
    require(isinstance(data, dict), "Candidate must be an object")
    expected = {
        "schema": "clawd-wallet-proof-candidate-v1",
        "repository": "x402agent/solana-clawd",
        "commit": commit, "workflowRun": run, "workflowAttempt": attempt,
        "toolchain": "leanprover/lean4:v4.36.0",
        "scope": "abstract wallet policy; statement compatibility and axiom audit",
        "requiredTheorems": list(THEOREMS), "ciKernelAudit": "passed",
        "independentStatementApproval": "pending", "leanClientReplay": "pending",
        "hostedProver": "not_requested", "axiomAdmission": "pending",
        "hadesReproduction": "pending", "runtimeRefinement": "not_established",
        "releaseAuthorization": False,
    }
    require(set(data) == set(expected) | {"sourceSha256", "artifactSha256"}, "Unexpected receipt fields")
    for key, value in expected.items():
        require(type(data[key]) is type(value) and data[key] == value, "Unexpected field: " + key)
    for key, names, reader in (
        ("sourceSha256", SOURCES, source_reader),
        ("artifactSha256", ARTIFACTS, lambda name: read_member(directory, name)),
    ):
        require(isinstance(data[key], dict) and set(data[key]) == set(names), "Incomplete member inventory: " + key)
        for name in names:
            require(data[key][name] == sha(reader(name)), "Digest mismatch: " + name)
    return {
        "status": "integrity_preflight_passed",
        "candidateSha256": expected_sha, "commit": commit,
        "workflowRun": run, "workflowAttempt": attempt,
        "kernelReplay": "not_run", "trustedRunConclusion": "not_checked_by_this_tool",
        "axiomAdmission": "pending", "hadesReproduction": "pending",
        "releaseAuthorization": False,
    }

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("directory", type=Path)
    p.add_argument("--commit", required=True)
    p.add_argument("--run", required=True)
    p.add_argument("--attempt", required=True)
    p.add_argument("--candidate-sha256", required=True)
    args = p.parse_args()
    root = Path(__file__).resolve().parents[1]
    def source_reader(name):
        return subprocess.check_output(["git", "show", f"{args.commit}:{name}"], cwd=root)
    try:
        result = verify(args.directory, args.commit, args.run, args.attempt, args.candidate_sha256, source_reader)
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        print("UNKNOWN / BEACH: " + str(exc), file=sys.stderr)
        return 1
    print(json.dumps(result, sort_keys=True, indent=2))
    return 0

if __name__ == "__main__":
    sys.exit(main())
