import io
import unittest
import zipfile
from npm_release_evidence import member, validate_run, check_proof, REPO, SPECS, THEOREMS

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

if __name__ == "__main__":
    unittest.main()
