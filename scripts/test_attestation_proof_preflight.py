import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("preflight", Path(__file__).with_name("attestation-proof-preflight.py"))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class PreflightTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.commit = "a" * 40
        self.source = lambda n: (
            json.dumps({"packages": [{"name": k, "rev": v} for k, v in m.DEPENDENCIES.items()]}).encode()
            if n.endswith("lake-manifest.json") else b"leanprover/lean4:v4.15.0\n"
            if n.endswith("lean-toolchain") else n.encode()
        )
        for name in m.ARTIFACTS:
            (self.root / name).write_bytes(name.encode())
        (self.root / "axioms.txt").write_text("\n".join(
            f"'{n}' does not depend on any axioms" for n in m.THEOREMS
        ))
        self.data = {
            "schema": "clawd-attestation-proof-candidate-v1", "repository": "x402agent/solana-clawd",
            "commit": self.commit, "workflowRun": "123", "workflowAttempt": "1",
            "toolchain": "leanprover/lean4:v4.15.0",
            "scope": "abstract attestation lifecycle; statement compatibility and axiom audit",
            "requiredTheorems": list(m.THEOREMS), "ciKernelAudit": "passed",
            "independentStatementApproval": "pending", "leanClientReplay": "pending",
            "hostedProver": "not_requested", "axiomAdmission": "pending",
            "hadesReproduction": "pending", "runtimeRefinement": "not_established",
            "releaseAuthorization": False,
            "sourceSha256": {n: m.sha(self.source(n)) for n in m.SOURCES},
            "artifactSha256": {n: m.sha((self.root / n).read_bytes()) for n in m.ARTIFACTS},
            "dependencies": dict(m.DEPENDENCIES), "axioms": {n: [] for n in m.THEOREMS},
        }
        self.write_receipt()

    def write_receipt(self):
        raw = json.dumps(self.data).encode()
        self.digest = m.sha(raw)
        (self.root / "candidate.json").write_bytes(raw)
        (self.root / "candidate.sha256").write_text(self.digest + "  candidate.json\n")

    def check(self, **kwargs):
        return m.verify(self.root, kwargs.get("commit", self.commit), kwargs.get("run", "123"),
                        "1", self.digest, kwargs.get("source", self.source))

    def test_valid_integrity_is_not_replay(self):
        result = self.check()
        self.assertEqual(result["kernelReplay"], "not_run")
        self.assertFalse(result["releaseAuthorization"])

    def test_modified_artifact(self):
        (self.root / "axioms.txt").write_text("changed")
        with self.assertRaises(ValueError):
            self.check()

    def test_stale_commit_or_run(self):
        for args in ({"commit": "b" * 40}, {"run": "456"}):
            with self.subTest(args=args), self.assertRaises(ValueError):
                self.check(**args)

    def test_changed_source(self):
        with self.assertRaises(ValueError):
            self.check(source=lambda n: b"changed")

    def test_missing_theorem_or_artifact(self):
        self.data["requiredTheorems"].pop()
        self.write_receipt()
        with self.assertRaises(ValueError):
            self.check()

    def test_false_promotion(self):
        self.data["releaseAuthorization"] = True
        self.write_receipt()
        with self.assertRaises(ValueError):
            self.check()

    def test_missing_file(self):
        (self.root / "source-check.txt").unlink()
        with self.assertRaises(ValueError):
            self.check()

    def test_changed_receipt(self):
        (self.root / "candidate.json").write_text("{}")
        with self.assertRaises(ValueError):
            self.check()

    def test_dependency_substitution(self):
        self.data["dependencies"]["mathlib"] = "b" * 40
        self.write_receipt()
        with self.assertRaises(ValueError):
            self.check()

    def test_rehashed_unapproved_axiom(self):
        p = self.root / "axioms.txt"
        p.write_text("\n".join(f"'{n}' depends on axioms: [sorryAx]" for n in m.THEOREMS))
        self.data["artifactSha256"]["axioms.txt"] = m.sha(p.read_bytes())
        self.data["axioms"] = {n: ["sorryAx"] for n in m.THEOREMS}
        self.write_receipt()
        with self.assertRaises(ValueError):
            self.check()

if __name__ == "__main__":
    unittest.main()
