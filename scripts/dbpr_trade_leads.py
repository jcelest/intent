#!/usr/bin/env python3
"""Build DBPR lead cohorts for a configured Florida contractor trade."""

from __future__ import annotations

import argparse
from datetime import date
from pathlib import Path

import dbpr_hvac_leads as core


TRADE_CONFIGS = {
    "plumbing": {
        "name": "Plumbing",
        "board": "06",
        "codes": {
            "CFC": "Certified Plumbing Contractor",
            "RF": "Registered Plumbing Contractor",
        },
    },
    "electrical": {
        "name": "Electrical",
        "board": "08",
        "codes": {
            "EC": "Certified Electrical Contractor",
            "ER": "Registered Electrical Contractor",
        },
    },
}


def output_files(slug: str) -> dict[str, str]:
    return {
        "tier_1": f"{slug}_0_365_days.csv",
        "tier_2": f"{slug}_366_730_days.csv",
        "tier_3": f"{slug}_731_1095_days.csv",
        "verification": f"{slug}_needs_verification.csv",
        "summary": f"{slug}_pipeline_summary.json",
    }


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--trade", required=True, choices=sorted(TRADE_CONFIGS))
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--exclude", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--as-of", type=core.parse_as_of, default=date.today())
    parser.add_argument("--max-age-days", type=int, default=1095)
    parser.add_argument("--include-expired", action="store_true")
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    config = TRADE_CONFIGS[args.trade]
    args.trade_name = config["name"]
    args.board_number = config["board"]
    args.occupation_codes = set(config["codes"])
    args.license_descriptions = config["codes"]
    args.output_files = output_files(args.trade)
    try:
        summary, cohorts = core.run(args)
    except (FileNotFoundError, core.LayoutError, RuntimeError, ValueError) as exc:
        parser.exit(2, f"error: {exc}\n")
    print(f"Processed {summary['total_dbpr_records_processed']:,} DBPR records.")
    print(f"{config['name']} 0-365 days: {cohorts['tier_1']:,}")
    print(f"{config['name']} 366-730 days: {cohorts['tier_2']:,}")
    print(f"{config['name']} 731-1095 days: {cohorts['tier_3']:,}")
    print(f"Existing leads excluded: {summary['existing_leads_excluded']:,}")
    print(f"Potential duplicates for review: {summary['ambiguous_duplicates']:,}")
    print(f"Outputs: {args.output.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
