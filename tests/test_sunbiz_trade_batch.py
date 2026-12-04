import argparse
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import sunbiz_trade_batch as batch


class SunbizTradeBatchTests(unittest.TestCase):
    def test_candidate_spec(self):
        slug, path = batch.candidate_spec("electrical=data/electrical.csv")
        self.assertEqual(slug, "electrical")
        self.assertEqual(path, Path("data/electrical.csv"))

    def test_candidate_spec_requires_safe_slug(self):
        with self.assertRaises(argparse.ArgumentTypeError):
            batch.candidate_spec("bad-slug=file.csv")


if __name__ == "__main__":
    unittest.main()
