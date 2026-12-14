"""Prepare attestation evidence after a successful pinned Lake build and audit."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

THEOREMS = (
    "ChangeAuthorizedSignersAccess.change_authorized_signers_access",
    "ChangeSchemaStatusAccess.change_schema_status_access",
    "CreateAttestationAccess.create_attestation_access",
    "CloseAttestationStateMachine.close_attestation_closes",
    "CloseAttestationStateMachine.closed_is_terminal",
)
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def audit(text):
    found = {}
    for line in text.splitlines():
        m = re.fullmatch(r"'([^']+)' (?:depends on axioms: \[(.*?)\]|does not depend on any axioms)", line.strip())
        if not m:
            continue
        name, assumptions = m.groups()
        if name not in THEOREMS or name in found:
            raise ValueError("Unexpected or duplicate axiom audit: " + name)
        axioms = {a.strip() for a in (assumptions or "").split(",") if a.strip()}
        if axioms - ALLOWED:
            raise ValueError("Disallowed axiom: " + name)
        found[name] = sorted(axioms)
    if set(found) != set(THEOREMS):
        raise ValueError("Missing required axiom audit")
    return found

def git(root, *args):
    return subprocess.check_output(["git", *args], cwd=root)

def main():
    root = Path(__file__).resolve().parents[1]
    project = root / "attestation/formal_verification"
    out = Path(sys.argv[1])
    commit = git(root, "rev-parse", "HEAD").decode().strip()
    if commit != os.environ["GITHUB_SHA"]:
        raise ValueError("Checkout identity mismatch")
    sources = {}
    for name in (
        "AttestationProofs.lean", "AttestationAudit.lean",
        "lean-toolchain", "lakefile.lean", "lake-manifest.json",
    ):
        relative = "attestation/formal_verification/" + name
        raw = (project / name).read_bytes()
        if raw != git(root, "show", f"{commit}:{relative}"):
            raise ValueError("Changed committed input: " + relative)
        sources[relative] = sha(raw)
    for relative in ("scripts/attestation-proof-receipt.py", ".github/workflows/attestation-lean-kernel.yml"):
        raw = (root / relative).read_bytes()
        if raw != git(root, "show", f"{commit}:{relative}"):
            raise ValueError("Changed checker input")
        sources[relative] = sha(raw)
    if (project / "lean-toolchain").read_text().strip() != "leanprover/lean4:v4.15.0":
        raise ValueError("Unexpected toolchain")
    lock = json.loads((project / "lake-manifest.json").read_bytes())
    dependencies = {}
    for p in lock["packages"]:
        name, rev = p["name"], p["rev"]
        if name in dependencies or not re.fullmatch(r"[a-zA-Z0-9_-]+", name) or not re.fullmatch(r"[a-f0-9]{40}", rev):
            raise ValueError("Invalid lock entry")
        actual = git(project / ".lake/packages" / name, "rev-parse", "HEAD").decode().strip()
        if actual != rev:
            raise ValueError("Dependency revision mismatch: " + name)
        dependencies[name] = rev
    if dependencies.get("mathlib") != "9837ca9d65d9de6fad1ef4381750ca688774e608":
        raise ValueError("Unexpected mathlib revision")
    names = ("version.txt", "cache.txt", "build.txt", "source-check.txt", "axioms.txt")
    receipt = {
        "schema": "clawd-attestation-proof-candidate-v1",
        "repository": os.environ["GITHUB_REPOSITORY"], "commit": commit,
        "workflowRun": os.environ["GITHUB_RUN_ID"], "workflowAttempt": os.environ["GITHUB_RUN_ATTEMPT"],
        "toolchain": "leanprover/lean4:v4.15.0", "dependencies": dependencies,
        "sourceSha256": sources,
        "artifactSha256": {n: sha((out / n).read_bytes()) for n in names},
        "requiredTheorems": list(THEOREMS), "axioms": audit((out / "axioms.txt").read_text()),
        "scope": "abstract attestation lifecycle; statement compatibility and axiom audit",
        "ciKernelAudit": "passed", "independentStatementApproval": "pending",
        "leanClientReplay": "pending", "hostedProver": "not_requested",
        "axiomAdmission": "pending", "hadesReproduction": "pending",
        "runtimeRefinement": "not_established", "releaseAuthorization": False,
    }
    raw = (json.dumps(receipt, sort_keys=True, indent=2) + "\n").encode()
    (out / "candidate.json").write_bytes(raw)
    (out / "candidate.sha256").write_text(sha(raw) + "  candidate.json\n")

if __name__ == "__main__":
    main()
