import io
import unittest
import zipfile
from npm_release_evidence import member, validate_run, check_proof, verify_proof_files, sha, PROOF_FILES, REPO, SPECS, THEOREMS

COMMIT = "a" * 40

class EvidenceTests(unittest.TestCase):
    def test_member_no_extraction(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.writestr("candidate.json", b"{}")
        self.assertEqual(member(buf.getvalue(), "candidate.json"), b"{}")
        with self.assertRaises(ValueError):
            member(buf.getvalue(), "missing.json")

    def test_run_rejects_wrong_revision_or_event(self):
        run = {"id": 1, "path": SPECS["npm"][0], "repository": {"full_name": REPO},
               "head_repository": {"full_name": REPO}, "head_sha": COMMIT, "head_branch": "newnew",
               "event": "push", "status": "completed", "conclusion": "success"}
        validate_run(run, "npm", "1", COMMIT)
        for changes in ({"head_sha": "b" * 40}, {"event": "pull_request"}, {"conclusion": "failure"}):
            with self.assertRaises(ValueError):
                validate_run({**run, **changes}, "npm", "1", COMMIT)

    def test_proof_rejects_missing_theorems_and_release_authorization(self):
        p = {"schema": "clawd-wallet-proof-candidate-v1", "repository": REPO, "commit": COMMIT,
             "workflowRun": "1", "workflowAttempt": "1", "toolchain": "leanprover/lean4:v4.36.0",
             "ciKernelAudit": "passed", "releaseAuthorization": False,
             "runtimeRefinement": "not_established", "requiredTheorems": sorted(THEOREMS["wallet"]),
             "sourceSha256": {"fixture": "b" * 64}, "artifactSha256": {"fixture": "c" * 64}}
        check_proof("wallet", p, COMMIT, "1", "1")
        for changes in ({"requiredTheorems": []}, {"releaseAuthorization": True}, {"workflowAttempt": "2"}):
            with self.assertRaises(ValueError):
                check_proof("wallet", {**p, **changes}, COMMIT, "1", "1")

    def test_retained_proof_hashes_and_audit(self):
        kind = "wallet"
        files = {name: b"fixture" for name in PROOF_FILES[kind]}
        files["axioms.txt"] = "\n".join(f"'{name}' does not depend on any axioms" for name in sorted(THEOREMS[kind])).encode()
        receipt = {"artifactSha256": {name: sha(data) for name, data in files.items()}}
        def archive(items):
            buf = io.BytesIO()
            with zipfile.ZipFile(buf, "w") as z:
                for name, data in items.items():
                    z.writestr(name, data)
            return buf.getvalue()
        self.assertEqual(verify_proof_files(kind, archive(files), receipt)["rawAxiomAudit"], "passed")
        with self.assertRaises(ValueError):
            verify_proof_files(kind, archive({**files, "build.txt": b"changed"}), receipt)
        with self.assertRaises(ValueError):
            verify_proof_files(kind, archive({"axioms.txt": files["axioms.txt"]}), receipt)
        bad = {**files, "axioms.txt": files["axioms.txt"].replace(b"does not depend on any axioms", b"depends on axioms: [sorryAx]", 1)}
        with self.assertRaises(ValueError):
            verify_proof_files(kind, archive(bad), {"artifactSha256": {k: sha(v) for k, v in bad.items()}})
        legacy = {"artifactSha256": {name: "a" * 64 for name in PROOF_FILES["attestation"]}}
        self.assertEqual(verify_proof_files("attestation", archive({"candidate.json": b"{}"}), legacy)["status"], "receipt_only")
        with self.assertRaises(ValueError):
            verify_proof_files("attestation", archive({"axioms.txt": b"partial"}), legacy)

if __name__ == "__main__":
    unittest.main()
