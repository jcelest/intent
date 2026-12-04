#!/usr/bin/env python3
"""Create globally deduplicated final phone lists and split them by trade."""

from __future__ import annotations

import argparse
import csv
import json
import re
from collections import Counter
from pathlib import Path


CONFIDENCE_ORDER = {
    "high_officer": 4,
    "high_entity": 3,
    "probable": 2,
    "ambiguous": 1,
    "unmatched": 0,
}
FINAL_COLUMNS = [
    "trade_slug", "lead_priority", "contractor_name", "dba_business_name",
    "sunbiz_entity_name", "verified_business_phone", "city", "county", "state", "zip",
    "business_address", "dbpr_license_number", "license_type", "original_license_date",
    "license_age_days", "license_status", "sunbiz_document_number",
    "sunbiz_officer_manager_match", "ownership_verification_status",
    "sunbiz_match_confidence", "google_business_profile_name",
    "google_business_profile_url_or_place_id", "google_review_count",
    "google_place_match_score", "google_business_status", "google_website_uri",
    "evidence_source_urls",
]


def number(value: object) -> float:
    try:
        return float(str(value or "").strip())
    except ValueError:
        return 0.0


def phone_key(value: object) -> str:
    return re.sub(r"\D", "", str(value or ""))


def finalize(rows: list[dict[str, str]]) -> tuple[list[dict[str, str]], dict[str, int]]:
    phone_rows = [row for row in rows if phone_key(row.get("verified_business_phone"))]
    operational = [row for row in phone_rows if row.get("google_business_status") == "OPERATIONAL"]
    ranked = sorted(
        operational,
        key=lambda row: (
            CONFIDENCE_ORDER.get(row.get("sunbiz_match_confidence", ""), 0),
            number(row.get("google_place_match_score")),
            number(row.get("google_review_count")),
            -number(row.get("license_age_days")),
        ),
        reverse=True,
    )
    seen_phones: set[str] = set()
    seen_profiles: set[str] = set()
    final = []
    for row in ranked:
        phone = phone_key(row.get("verified_business_phone"))
        profile = str(row.get("google_business_profile_url_or_place_id") or "").strip()
        if phone in seen_phones or (profile and profile in seen_profiles):
            continue
        seen_phones.add(phone)
        if profile:
            seen_profiles.add(profile)
        final.append(row)
    return final, {
        "input_rows": len(rows),
        "phone_rows": len(phone_rows),
        "closed_or_non_operational_removed": len(phone_rows) - len(operational),
        "duplicate_phone_or_profile_removed": len(operational) - len(final),
        "final_unique_operational_phone_leads": len(final),
    }


def write_csv(path: Path, rows: list[dict[str, str]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fields = FINAL_COLUMNS + sorted({key for row in rows for key in row} - set(FINAL_COLUMNS))
    with path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output-root", required=True, type=Path)
    args = parser.parse_args()
    with args.input.open(encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    final, summary = finalize(rows)
    combined_path = args.output_root / "combined" / "plumbing_electrical_phone_leads_final.csv"
    write_csv(combined_path, final)
    by_trade = Counter(row.get("trade_slug", "unknown") or "unknown" for row in final)
    outputs = {"combined": str(combined_path.resolve())}
    for trade in sorted(by_trade):
        trade_rows = [row for row in final if (row.get("trade_slug") or "unknown") == trade]
        path = args.output_root / trade / "google_places" / f"{trade}_phone_leads_final.csv"
        write_csv(path, trade_rows)
        outputs[trade] = str(path.resolve())
    summary["final_counts_by_trade"] = dict(sorted(by_trade.items()))
    summary["outputs"] = outputs
    summary_path = args.output_root / "combined" / "plumbing_electrical_phone_leads_summary.json"
    summary_path.write_text(json.dumps(summary, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
