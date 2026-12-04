import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import dbpr_trade_leads as trade


class TradeConfigTests(unittest.TestCase):
    def test_plumbing_codes_exclude_pool_code(self):
        config = trade.TRADE_CONFIGS["plumbing"]
        self.assertEqual(config["board"], "06")
        self.assertEqual(set(config["codes"]), {"CFC", "RF"})
        self.assertNotIn("RP", config["codes"])

    def test_electrical_codes_exclude_alarm_and_specialty(self):
        config = trade.TRADE_CONFIGS["electrical"]
        self.assertEqual(config["board"], "08")
        self.assertEqual(set(config["codes"]), {"EC", "ER"})
        self.assertTrue({"EF", "EG", "ES", "ET"}.isdisjoint(config["codes"]))

    def test_trade_outputs_are_isolated(self):
        plumbing = set(trade.output_files("plumbing").values())
        electrical = set(trade.output_files("electrical").values())
        self.assertTrue(plumbing.isdisjoint(electrical))


if __name__ == "__main__":
    unittest.main()
