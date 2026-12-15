"""Assemble candidate evidence from successful, same-commit default-branch CI.

Read-only GitHub Actions API; downloaded ZIPs are parsed, never extracted or executed.
This is an evidence index, not independent proof replay or publication authorization.
"""
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import zipfile
from pathlib import Path

REPO = "x402agent/solana-clawd"
SPECS = {
    "npm": (".github/workflows/npm-staged-rc.yml", "npm-staged-rc-evidence"),
    "wallet": (".github/workflows/wallet-lean-kernel.yml", "wallet-lean-kernel-evidence"),
    "attestation": (".github/workflows/attestation-lean-kernel.yml", "attestation-lean-kernel-evidence"),
}
THEOREMS = {
    "wallet": {
        "WalletPolicy." + name for name in (
            "noUnauthenticated", "noDisallowedOrigin", "noHttpKeyExport",
            "noHttpVaultExport", "noUnverifiedMigration", "noOverwrite",
            "noUnauthenticatedMigration",
        )
    },
    "attestation": {
        "ChangeAuthorizedSignersAccess.change_authorized_signers_access",
        "ChangeSchemaStatusAccess.change_schema_status_access",
        "CreateAttestationAccess.create_attestation_access",
        "CloseAttestationStateMachine.close_attestation_closes",
        "CloseAttestationStateMachine.closed_is_terminal",
    },
}
TOOLCHAINS = {"wallet": "leanprover/lean4:v4.36.0", "attestation": "leanprover/lean4:v4.15.0"}
ALLOWED_AXIOMS = {"propext", "Classical.choice", "Quot.sound"}

def require(condition, message):
    if not condition:
        raise ValueError(message)

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def valid_digest(value):
    return isinstance(value, str) and re.fullmatch(r"[a-f0-9]{64}", value) is not None

def git(*args):
    return subprocess.check_output(["git", *args], timeout=60)

def api(endpoint):
    return subprocess.check_output(["gh", "api", endpoint], timeout=120)

def validate_run(run, kind, run_id, commit):
    require(str(run["id"]) == run_id, "Run ID mismatch")
    require(run["path"].split("@", 1)[0] == SPECS[kind][0], "Unexpected workflow")
    require(run["repository"]["full_name"].lower() == REPO.lower(), "Wrong repository")
    require(run["head_repository"]["full_name"].lower() == REPO.lower(), "Wrong head repository")
    require(run["event"] == "push" and run["head_branch"] == "newnew", "Not a default-branch push")
    require(run["head_sha"] == commit, "Wrong run commit")
    require(run["status"] == "completed" and run["conclusion"] == "success", "Run not successful")

def get_artifact(kind, run_id, commit):
    require(re.fullmatch(r"[1-9][0-9]{0,18}", run_id), "Invalid run ID")
    run = json.loads(api(f"repos/{REPO}/actions/runs/{run_id}"))
    validate_run(run, kind, run_id, commit)
    name = SPECS[kind][1]
    listing = json.loads(api(f"repos/{REPO}/actions/runs/{run_id}/artifacts?per_page=100"))
    require(listing["total_count"] == len(listing["artifacts"]), "Artifact list incomplete")
    matches = [a for a in listing["artifacts"] if a["name"] == name and not a["expired"]]
    require(len(matches) == 1, "Missing or ambiguous artifact")
    artifact = matches[0]
    require(0 < artifact["size_in_bytes"] <= 64 * 1024 * 1024, "Artifact size out of bounds")
    raw = api(f"repos/{REPO}/actions/artifacts/{int(artifact['id'])}/zip")
    digest = sha(raw)
    require(len(raw) <= 64 * 1024 * 1024 and artifact.get("digest") == "sha256:" + digest,
            "Artifact ZIP digest mismatch")
    return raw, {"runId": run_id, "runAttempt": str(run["run_attempt"]),
                 "artifactId": artifact["id"], "artifactZipSha256": digest, "workflow": SPECS[kind][0]}

def member(raw, name):
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        matches = [f for f in archive.infolist() if f.filename == name]
        require(len(matches) == 1 and 0 < matches[0].file_size <= 8 * 1024 * 1024,
                "Missing, duplicate or oversized evidence member: " + name)
        return archive.read(matches[0])

def check_proof(kind, p, commit, run_id, attempt):
    require(p["schema"] == f"clawd-{kind}-proof-candidate-v1", "Wrong proof schema")
    require(p["repository"].lower() == REPO.lower() and p["commit"] == commit, "Wrong proof revision")
    require(p["workflowRun"] == run_id and p["workflowAttempt"] == attempt, "Wrong proof run")
    require(p["toolchain"] == TOOLCHAINS[kind], "Wrong proof toolchain")
    require(p["ciKernelAudit"] == "passed" and p["releaseAuthorization"] is False, "Invalid proof gate")
    require(p["runtimeRefinement"] == "not_established", "Unexpected runtime claim")
    names = p["requiredTheorems"]
    require(len(names) == len(THEOREMS[kind]) and set(names) == THEOREMS[kind], "Theorem inventory differs")
    if kind == "attestation":
        require(set(p["axioms"]) == THEOREMS[kind], "Axiom inventory differs")
        require(all(set(a) <= ALLOWED_AXIOMS for a in p["axioms"].values()), "Disallowed axiom")
    require(p["sourceSha256"] and p["artifactSha256"], "Missing proof hashes")
    require(all(valid_digest(x) for x in [*p["sourceSha256"].values(), *p["artifactSha256"].values()]), "Bad proof digest")

PROOF_FILES = {
    "wallet": {"version.txt", "source.sha256", "build.txt", "axioms.txt", "WalletPolicy.olean"},
    "attestation": {"version.txt", "cache.txt", "build.txt", "source-check.txt", "axioms.txt"},
}

def verify_proof_files(kind, raw, receipt):
    expected = PROOF_FILES[kind]
    require(set(receipt["artifactSha256"]) == expected, "Wrong proof file inventory")
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        present = {f.filename for f in z.infolist()} & expected
    # Historical attestation receipts retained only the index and checksum.
    # Permit that precise legacy case for candidate aggregation, but report it.
    if kind == "attestation" and not present:
        return {"status": "receipt_only", "verifiedFiles": [], "missingFiles": sorted(expected),
                "rawAxiomAudit": "not_available"}
    require(present == expected, "Incomplete proof file archive")
    contents = {}
    for name in sorted(expected):
        data = member(raw, name)
        require(sha(data) == receipt["artifactSha256"][name], "Proof file hash mismatch: " + name)
        contents[name] = data
    found = {}
    for line in contents["axioms.txt"].decode("utf8").splitlines():
        m = re.fullmatch(r"'([^']+)' (?:depends on axioms: \[(.*?)\]|does not depend on any axioms)", line.strip())
        if not m:
            continue
        name, assumptions = m.groups()
        require(name in THEOREMS[kind] and name not in found, "Unexpected or duplicate theorem audit")
        axioms = {x.strip() for x in (assumptions or "").split(",") if x.strip()}
        require(axioms <= ALLOWED_AXIOMS, "Disallowed axiom in retained audit")
        found[name] = sorted(axioms)
    require(set(found) == THEOREMS[kind], "Incomplete retained axiom audit")
    if kind == "attestation":
        require(found == receipt["axioms"], "Retained audit differs from receipt")
    return {"status": "retained_files_verified", "verifiedFiles": sorted(expected),
            "missingFiles": [], "rawAxiomAudit": "passed"}

def check_npm(p, plan, plan_sha, commit):
    require(p["schema"] == "clawd-npm-staged-rc-candidate/v1", "Wrong npm schema")
    require(p["commit"] == commit and p["planSha256"] == plan_sha, "Wrong npm revision or plan")
    require(p["releaseAuthorization"] is False, "Unexpected release authorization")
    expected = {c["path"]: c for c in plan["candidates"]}
    require(len(expected) == 8 and len(p["packages"]) == 8, "Incomplete package scope")
    require({c["packagePath"] for c in p["packages"]} == set(expected), "Wrong package scope")
    for c in p["packages"]:
        e, a, s = expected[c["packagePath"]], c["archive"], c["staging"]
        require(c["crossRunnerMatch"] is True and a["missingExports"] == [], "Package gate failed")
        require(a["name"] == e["name"] and a["version"] == e["proposedVersion"], "Wrong package identity")
        require(valid_digest(a["sha256"]) and valid_digest(a["lockSha256"]) and a["bytes"] > 0, "Invalid archive digest")
        require(re.fullmatch(r"sha512-[A-Za-z0-9+/]{86}==", a["integrity"]), "Invalid SRI")
        require(s["planSha256"] == plan_sha and s["packagePath"] == e["path"] and s["name"] == e["name"], "Wrong staging identity")
        require(s["sourceVersion"] == e["sourceVersion"] and s["proposedVersion"] == a["version"], "Wrong staged version")
        require(s["stagedLockSha256"] == a["lockSha256"], "Wrong staged lock")
        require(all(valid_digest(s[k]) for k in ("sourceManifestSha256", "sourceLockSha256", "stagedManifestSha256", "stagedLockSha256")), "Invalid staging digest")
        require({r["replica"] for r in c["receipts"]} == {"first", "second"} and len(c["receipts"]) == 2, "Missing runner receipts")
        require(all(valid_digest(r["receiptSha256"]) for r in c["receipts"]), "Invalid runner receipt digest")

def main():
    commit, npm_run, wallet_run, att_run, output = sys.argv[1:]
    require(re.fullmatch(r"[a-f0-9]{40}", commit), "Invalid commit")
    require(os.environ.get("GITHUB_REPOSITORY", "").lower() == REPO.lower(), "Wrong workflow repository")
    require(os.environ.get("GITHUB_REF") == "refs/heads/newnew", "Run only from default branch")
    require(len({npm_run, wallet_run, att_run}) == 3, "Duplicate run IDs")
    git("merge-base", "--is-ancestor", commit, "HEAD")
    plan_raw = git("show", f"{commit}:docs/npm-release-candidate-plan.json")
    plan = json.loads(plan_raw)
    require(plan["schema"] == "clawd-npm-release-plan/v1" and plan["releaseAuthorization"] is False, "Invalid plan")
    evidence = {}
    receipts = {}
    out = Path(output)
    out.mkdir(parents=True, exist_ok=False)
    for kind, run_id in (("npm", npm_run), ("wallet", wallet_run), ("attestation", att_run)):
        raw, index = get_artifact(kind, run_id, commit)
        receipt_name = "staged-rc-receipt.json" if kind == "npm" else "candidate.json"
        payload = member(raw, receipt_name)
        receipt = json.loads(payload)
        if kind == "npm":
            check_npm(receipt, plan, sha(plan_raw), commit)
            for c in receipt["packages"]:
                for filename, digest_key in (("package.json", "sourceManifestSha256"), ("package-lock.json", "sourceLockSha256")):
                    require(sha(git("show", f"{commit}:{c['packagePath']}/{filename}")) == c["staging"][digest_key],
                            "Committed package input differs")
        else:
            require(member(raw, "candidate.sha256").decode().strip() == sha(payload) + "  candidate.json", "Proof checksum mismatch")
            check_proof(kind, receipt, commit, run_id, index["runAttempt"])
            index["proofFileVerification"] = verify_proof_files(kind, raw, receipt)
            for source, digest in receipt["sourceSha256"].items():
                require(sha(git("show", f"{commit}:{source}")) == digest, "Proof source digest differs")
        evidence[kind] = {**index, "receiptSha256": sha(payload)}
        receipts[kind] = receipt
        (out / f"{kind}-receipt.json").write_bytes(payload)
    (out / "release-plan.json").write_bytes(plan_raw)
    bundle = {"schema": "clawd-npm-release-evidence-candidate/v1", "repository": REPO,
              "commit": commit, "planSha256": sha(plan_raw), "evidence": evidence,
              "packages": receipts["npm"]["packages"],
              "proofScopes": {k: {"scope": receipts[k]["scope"], "theorems": receipts[k]["requiredTheorems"],
                                  "toolchain": receipts[k]["toolchain"]} for k in THEOREMS},
              "runtimeRefinement": "not_established", "axiomAdmission": "pending",
              "hadesReproduction": "pending", "npmOwnership": "unverified",
              "publicationProvenance": "not_established", "releaseAuthorization": False,
              "limitations": ["CI receipt aggregation only; no independent kernel or build replay.",
                              "Historical attestation archives may retain only the receipt; raw audit availability is explicit.",
                              "Staged versions only; package archives not retained or independently rehashed here.",
                              "No publication, external admission or transaction authorized."]}
    data = (json.dumps(bundle, sort_keys=True, indent=2) + "\n").encode()
    (out / "bundle.json").write_bytes(data)
    (out / "bundle.sha256").write_text(sha(data) + "  bundle.json\n")

if __name__ == "__main__":
    main()
