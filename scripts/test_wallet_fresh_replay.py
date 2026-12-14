import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    "wallet_replay", Path(__file__).with_name("wallet-fresh-replay.py")
)
replay = importlib.util.module_from_spec(spec)
spec.loader.exec_module(replay)


class CompilerIdentityTest(unittest.TestCase):
    def test_expected_banners_require_full_commit(self):
        for displayed in (replay.LEAN_COMMIT, replay.LEAN_COMMIT[:12]):
            with self.subTest(displayed=displayed):
                banner = replay.VERSION_PREFIX + displayed + ", Release)"
                replay.check_compiler(banner, replay.LEAN_COMMIT)
                with self.assertRaisesRegex(RuntimeError, "compiler identity"):
                    replay.check_compiler(banner, replay.LEAN_COMMIT[:12] + "0" * 28)

    def test_wrong_version_platform_commit_and_build_rejected(self):
        good = replay.VERSION_PREFIX + replay.LEAN_COMMIT + ", Release)"
        for bad in (
            good.replace("4.36.0", "4.36.1"),
            good.replace("x86_64", "aarch64"),
            good.replace(replay.LEAN_COMMIT, "0" * 40),
            good.replace("Release", "Debug"),
            good + "\nextra",
        ):
            with self.subTest(bad=bad), self.assertRaisesRegex(RuntimeError, "compiler identity"):
                replay.check_compiler(bad, replay.LEAN_COMMIT)


if __name__ == "__main__":
    unittest.main()
