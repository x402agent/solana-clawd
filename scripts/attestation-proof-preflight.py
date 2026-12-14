"""Read-only attestation evidence preflight. Never executes downloaded proof artifacts."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

SOURCES = ("attestation/formal_verification/AttestationProofs.lean", "attestation/formal_verification/AttestationAudit.lean", "attestation/formal_verification/lean-toolchain", "attestation/formal_verification/lakefile.lean", "attestation/formal_verification/lake-manifest.json", "scripts/attestation-proof-receipt.py", ".github/workflows/attestation-lean-kernel.yml",)
ARTIFACTS = ("version.txt", "cache.txt", "build.txt", "source-check.txt", "axioms.txt",)
THEOREMS = ("ChangeAuthorizedSignersAccess.change_authorized_signers_access", "ChangeSchemaStatusAccess.change_schema_status_access", "CreateAttestationAccess.create_attestation_access", "CloseAttestationStateMachine.close_attestation_closes", "CloseAttestationStateMachine.closed_is_terminal",)
DEPENDENCIES = {
    "mathlib": "9837ca9d65d9de6fad1ef4381750ca688774e608",
    "plausible": "2c57364ef83406ea86d0f78ce3e342079a2fece5",
    "LeanSearchClient": "003ff459cdd85de551f4dcf95cdfeefe10f20531",
    "importGraph": "9a0b533c2fbd6195df067630be18e11e4349051c",
    "proofwidgets": "2b000e02d50394af68cfb4770a291113d94801b5",
    "aesop": "2689851f387bb2cef351e6825fe94a56a304ca13",
    "Qq": "f0c584bcb14c5adfb53079781eeea75b26ebbd32",
    "batteries": "e8dc5fc16c625fc4fe08f42d625523275ddbbb4b",
    "Cli": "0c8ea32a15a4f74143e4e1e107ba2c412adb90fd"
}
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}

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
        "schema": "clawd-attestation-proof-candidate-v1",
        "repository": "x402agent/solana-clawd",
        "commit": commit, "workflowRun": run, "workflowAttempt": attempt,
        "toolchain": "leanprover/lean4:v4.15.0",
        "scope": "abstract attestation lifecycle; statement compatibility and axiom audit",
        "requiredTheorems": list(THEOREMS), "ciKernelAudit": "passed",
        "independentStatementApproval": "pending", "leanClientReplay": "pending",
        "hostedProver": "not_requested", "axiomAdmission": "pending",
        "hadesReproduction": "pending", "runtimeRefinement": "not_established",
        "releaseAuthorization": False,
    }
    require(set(data) == set(expected) | {"sourceSha256", "artifactSha256", "dependencies", "axioms"}, "Unexpected receipt fields")
    for key, value in expected.items():
        require(type(data[key]) is type(value) and data[key] == value, "Unexpected field: " + key)
    for key, names, reader in (
        ("sourceSha256", SOURCES, source_reader),
        ("artifactSha256", ARTIFACTS, lambda name: read_member(directory, name)),
    ):
        require(isinstance(data[key], dict) and set(data[key]) == set(names), "Incomplete member inventory: " + key)
        for name in names:
            require(data[key][name] == sha(reader(name)), "Digest mismatch: " + name)
    lock = json.loads(source_reader("attestation/formal_verification/lake-manifest.json"), object_pairs_hook=unique_object)
    packages = lock["packages"]
    revisions = {p["name"]: p["rev"] for p in packages}
    require(len(packages) == len(revisions) and revisions == DEPENDENCIES, "Unexpected locked dependency inventory")
    require(data["dependencies"] == DEPENDENCIES, "Dependency claim mismatch")
    require(source_reader("attestation/formal_verification/lean-toolchain").strip() == b"leanprover/lean4:v4.15.0", "Toolchain mismatch")
    found = {}
    for line in read_member(directory, "axioms.txt").decode("utf-8").splitlines():
        match = re.fullmatch(r"'([^']+)' (?:depends on axioms: \[(.*?)\]|does not depend on any axioms)", line.strip())
        if not match:
            continue
        name, assumptions = match.groups()
        require(name in THEOREMS and name not in found, "Unexpected or duplicate theorem audit")
        axioms = {a.strip() for a in (assumptions or "").split(",") if a.strip()}
        require(axioms <= ALLOWED, "Unapproved axiom")
        found[name] = sorted(axioms)
    require(set(found) == set(THEOREMS) and found == data["axioms"], "Incomplete or inconsistent axiom audit")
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
    except (ValueError, TypeError, KeyError, OSError, subprocess.CalledProcessError) as exc:
        print("UNKNOWN / BEACH: " + str(exc), file=sys.stderr)
        return 1
    print(json.dumps(result, sort_keys=True, indent=2))
    return 0

if __name__ == "__main__":
    sys.exit(main())
