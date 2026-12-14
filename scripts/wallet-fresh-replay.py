"""Fresh kernel replay of the public, pinned wallet policy. Research only."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

SOURCE_SHA = "40d7a46d21fea7b740b430467df0f9b4fc8b94361ff5fb9c91be7448fadd9068"
SOURCE_COMMIT = "d9500fcebddb5b30c4330f7ba6a242e90c8d559d"
CANDIDATE_SHA = "ba199876b41fc2ccccdc012f2ce7dd9f858d881c9b03c53c59e8f337ed573e23"
LEAN_COMMIT = "611c117bfaf7b7ae1cfcf246ce6fba31e8f509e9"
VERSION_PREFIX = "Lean (version 4.36.0, x86_64-unknown-linux-gnu, commit "
NAMES = (
    "noUnauthenticated", "noDisallowedOrigin", "noHttpKeyExport",
    "noHttpVaultExport", "noUnverifiedMigration", "noOverwrite",
    "noUnauthenticatedMigration",
)

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def run(args, cwd, out, name, env):
    result = subprocess.run(args, cwd=cwd, env=env, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, timeout=120, check=False)
    (out / name).write_bytes(result.stdout)
    if result.returncode != 0:
        raise RuntimeError("Kernel command failed: " + name)
    return result.stdout.decode("utf-8").strip()

def check_compiler(version, githash):
    # The banner may display an abbreviated SHA; the standalone hash must be exact.
    short = LEAN_COMMIT[:12]
    if githash != LEAN_COMMIT or version not in (
        VERSION_PREFIX + LEAN_COMMIT + ", Release)",
        VERSION_PREFIX + short + ", Release)",
    ):
        raise RuntimeError("Unexpected Lean compiler identity")

def main():
    root = Path(__file__).resolve().parents[1]
    out = Path(sys.argv[1]).resolve()
    out.mkdir(parents=True, exist_ok=False)
    source = root / "packages/agentwallet/lean/WalletPolicy.lean"
    audit = root / "formal_verification/wallet_replay/WalletReplay.lean"
    checkout = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
    if checkout != os.environ["GITHUB_SHA"] or sha(source) != SOURCE_SHA:
        raise RuntimeError("Replay source or checkout mismatch")
    # The prior CI artifact is deliberately not loaded.
    work = out / "fresh"
    work.mkdir()
    (work / "WalletPolicy.lean").write_bytes(source.read_bytes())
    (work / "WalletReplay.lean").write_bytes(audit.read_bytes())
    env = {"PATH": os.environ["PATH"], "HOME": os.environ["HOME"], "LEAN_PATH": str(work)}
    version = run(["lean", "--version"], work, out, "version.txt", env)
    githash = run(["lean", "--githash"], work, out, "compiler-commit.txt", env)
    check_compiler(version, githash)
    run(["lean", "-DwarningAsError=true", "-o", "WalletPolicy.olean", "WalletPolicy.lean"], work, out, "build.txt", env)
    result = run(["lean", "-DwarningAsError=true", "WalletReplay.lean"], work, out, "axioms.txt", env)
    expected = {f"'WalletPolicy.{n}' does not depend on any axioms" for n in NAMES}
    lines = result.splitlines()
    if len(lines) != len(expected) or set(lines) != expected:
        raise RuntimeError("Unexpected or incomplete axiom output")
    receipt = {
        "schema": "clawd-wallet-fresh-replay-observation-v1",
        "sourceEvidenceCheckout": SOURCE_COMMIT,
        "sourceSha256": SOURCE_SHA,
        "priorCandidateSha256": CANDIDATE_SHA,
        "replayCheckout": checkout,
        "repository": os.environ["GITHUB_REPOSITORY"],
        "workflowRun": os.environ["GITHUB_RUN_ID"],
        "workflowAttempt": os.environ["GITHUB_RUN_ATTEMPT"],
        "auditSha256": sha(audit),
        "checkerSha256": sha(Path(__file__)),
        "workflowSha256": sha(root / ".github/workflows/wallet-fresh-replay.yml"),
        "artifactSha256": {n: sha(out / n) for n in ("version.txt", "compiler-commit.txt", "build.txt", "axioms.txt", "fresh/WalletPolicy.olean")},
        "theorems": ["WalletPolicy." + n for n in NAMES],
        "kernelReplay": "passed",
        "independentReviewerApproval": "pending",
        "leanClientReplay": "not_run",
        "hostedProver": "not_requested",
        "axiomAdmission": "pending",
        "hadesReproduction": "pending",
        "runtimeRefinement": "not_established",
        "releaseAuthorization": False,
    }
    raw = (json.dumps(receipt, indent=2, sort_keys=True) + "\n").encode()
    (out / "replay.json").write_bytes(raw)
    (out / "replay.sha256").write_text(hashlib.sha256(raw).hexdigest() + "  replay.json\n")

if __name__ == "__main__":
    main()
