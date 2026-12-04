import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import finalize_trade_phone_leads as finalizer


class FinalizeTradePhoneTests(unittest.TestCase):
    def test_filters_closed_and_deduplicates_globally(self):
        base = {
            "trade_slug": "plumbing",
            "verified_business_phone": "(407) 555-1000",
            "google_business_status": "OPERATIONAL",
            "sunbiz_match_confidence": "high_officer",
            "google_place_match_score": "0.95",
            "google_review_count": "10",
            "license_age_days": "10",
            "google_business_profile_url_or_place_id": "profile-1",
        }
        duplicate = dict(base, trade_slug="electrical", sunbiz_match_confidence="probable")
        closed = dict(
            base,
            verified_business_phone="4075552000",
            google_business_profile_url_or_place_id="profile-2",
            google_business_status="CLOSED_PERMANENTLY",
        )
        final, summary = finalizer.finalize([duplicate, closed, base])
        self.assertEqual(len(final), 1)
        self.assertEqual(final[0]["trade_slug"], "plumbing")
        self.assertEqual(summary["closed_or_non_operational_removed"], 1)
        self.assertEqual(summary["duplicate_phone_or_profile_removed"], 1)


if __name__ == "__main__":
    unittest.main()
