#!/usr/bin/env python3
"""Match multiple trade candidate files in one Sunbiz cordata scan."""

from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path

import pandas as pd

import sunbiz_hvac_match as matcher


def candidate_spec(value: str) -> tuple[str, Path]:
    if "=" not in value:
        raise argparse.ArgumentTypeError("--candidate must be TRADE_SLUG=CSV_PATH")
    slug, raw_path = value.split("=", 1)
    slug = slug.strip().lower()
    if not slug or not slug.replace("_", "").isalnum():
        raise argparse.ArgumentTypeError("trade slug must contain only letters, numbers, or underscores")
    return slug, Path(raw_path)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--candidate", action="append", required=True, type=candidate_spec)
    parser.add_argument("--cordata", required=True, type=Path)
    parser.add_argument("--output-root", required=True, type=Path)
    parser.add_argument("--max-matches", type=int, default=5)
    return parser


def main() -> int:
    args = build_parser().parse_args()
    if args.max_matches < 1:
        raise SystemExit("--max-matches must be at least 1")
    slugs = [slug for slug, _ in args.candidate]
    if len(slugs) != len(set(slugs)):
        raise SystemExit("Each trade slug may be supplied only once")

    batch_dir = args.output_root / "trade_batch"
    batch_dir.mkdir(parents=True, exist_ok=True)
    frames = []
    source_counts = {}
    for slug, path in args.candidate:
        if not path.is_file():
            raise SystemExit(f"Candidate CSV not found: {path}")
        frame = pd.read_csv(path, dtype=str, keep_default_na=False, encoding="utf-8-sig")
        frame["trade_slug"] = slug
        frames.append(frame)
        source_counts[slug] = len(frame)
    combined = pd.concat(frames, ignore_index=True, sort=False).fillna("")
    combined_path = batch_dir / "trade_candidates_combined.csv"
    combined.to_csv(combined_path, index=False, encoding="utf-8-sig")

    frame, candidates = matcher.load_candidates(combined_path)
    print(f"Loaded {len(candidates):,} candidates across {len(slugs)} trades.", flush=True)
    matches, stats = matcher.scan_cordata(args.cordata, candidates, args.max_matches)
    summary = matcher.apply_matches(frame, matches, batch_dir, stats, "trade_batch")

    enriched = pd.read_csv(
        batch_dir / "trade_batch_sunbiz_enriched.csv",
        dtype=str,
        keep_default_na=False,
        encoding="utf-8-sig",
    )
    alternatives_path = batch_dir / "trade_batch_sunbiz_match_alternatives.csv"
    alternatives = pd.read_csv(alternatives_path, dtype=str, keep_default_na=False, encoding="utf-8-sig")
    trade_summaries = {}
    for slug in slugs:
        output = args.output_root / slug / "sunbiz"
        output.mkdir(parents=True, exist_ok=True)
        trade_rows = enriched.loc[enriched["trade_slug"].eq(slug)].copy()
        review = trade_rows.loc[trade_rows["sunbiz_match_confidence"].ne("high_officer")]
        trade_alternatives = alternatives.loc[alternatives["trade_slug"].eq(slug)].copy()
        enriched_path = output / f"{slug}_sunbiz_enriched.csv"
        review_path = output / f"{slug}_sunbiz_needs_review.csv"
        alternatives_output = output / f"{slug}_sunbiz_match_alternatives.csv"
        trade_rows.to_csv(enriched_path, index=False, encoding="utf-8-sig")
        review.to_csv(review_path, index=False, encoding="utf-8-sig")
        trade_alternatives.to_csv(alternatives_output, index=False, encoding="utf-8-sig")
        counts = Counter(trade_rows["sunbiz_match_confidence"].replace("", "unmatched"))
        trade_summary = {
            "trade_slug": slug,
            "candidate_records": source_counts[slug],
            "best_match_counts": dict(sorted(counts.items())),
            "records_requiring_review": len(review),
            "total_retained_match_alternatives": len(trade_alternatives),
            "batch_source": str(combined_path.resolve()),
            "cordata_source": stats["source"],
            "total_sunbiz_records_processed_in_shared_scan": stats["total_sunbiz_records_processed"],
            "outputs": {
                "enriched": str(enriched_path.resolve()),
                "needs_review": str(review_path.resolve()),
                "alternatives": str(alternatives_output.resolve()),
            },
            "ownership_caution": "An officer or manager match is not by itself proof of ownership.",
        }
        (output / f"{slug}_sunbiz_summary.json").write_text(
            json.dumps(trade_summary, indent=2, sort_keys=True) + "\n",
            encoding="utf-8",
        )
        trade_summaries[slug] = trade_summary

    batch_summary = {
        **summary,
        "source_candidate_counts": source_counts,
        "trade_summaries": trade_summaries,
    }
    (batch_dir / "trade_batch_summary.json").write_text(
        json.dumps(batch_summary, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    for slug, trade_summary in trade_summaries.items():
        print(f"{slug}: {trade_summary['candidate_records']:,} candidates; {trade_summary['best_match_counts']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
