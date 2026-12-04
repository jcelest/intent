# SOP: Florida Trade-Contractor Lead Generation Pipeline

**Version:** 1.0
**Last updated:** 2026-12-03
**Reference implementation:** Florida HVAC contractor run completed 2026-11-16
**Pipeline:** DBPR license data → Sunbiz entity/officer matching → Google Places phone enrichment → operational, deduplicated calling list

## 1. Purpose

This SOP documents the repeatable process used to create a prioritized Florida contractor lead list from public licensing and business-registration data, enrich it with publicly listed business phone numbers, and produce a clean calling CSV.

The same process may be reused for another regulated trade when that trade can be reliably identified in the Florida DBPR extract and reconciled against the same Sunbiz cordata structure. The current implementation is HVAC-specific, so trade codes, labels, filenames, and tests must be adapted before running it for another trade.

## 2. Final deliverable

The final deliverable is one CSV containing only:

- Current, active Florida trade licenses within the selected license-age window.
- A defensible Sunbiz entity match.
- A confident Google Business Profile match.
- A publicly listed business phone number.
- An operational Google business status.
- One retained row per normalized phone number and Google profile.

Every retained row should preserve the source license number, business identity, match confidence, public evidence URLs, and enrichment fields needed for an audit or manual review.

## 3. Important definitions

### Lead tiers

The tiers measure **license recency**, not lead quality or ownership certainty:

| Tier | Original license age | Intended use |
|---|---:|---|
| Tier 1 | 0–365 days | Newest licensees; highest recency priority |
| Tier 2 | 366–730 days | Recently established licensees |
| Tier 3 | 731–1,095 days | Established within the last three years |

### Sunbiz confidence

| Value | Meaning | Treatment |
|---|---|---|
| `high_officer` | Strong entity match plus licensee/officer-manager name match | Highest automated confidence |
| `high_entity` | Strong entity match without an officer-manager match | Retain, but do not claim ownership |
| `probable` | Probable match based on combined evidence | Manual review recommended |
| `ambiguous` | Multiple or weak plausible matches | Manual review required |
| `unmatched` | No acceptable entity in the snapshot | Do not represent as verified |

An officer, manager, registered-agent, or name match is not proof of beneficial ownership. Use “licensee,” “officer,” or “manager” unless ownership has been independently verified.

## 4. Source data and required access

### Required source files

1. Current DBPR construction-license export, such as `CONSTRUCTIONLICENSE_1.csv`.
2. Sunbiz cordata snapshot directory, individual cordata text file, or `cordata.zip`.
3. Optional exclusion CSV containing previously verified, sold, contacted, or suppressed leads.
4. Google Cloud project with **Places API (New)** enabled.
5. Google Places API key stored locally in `.env.local`.

### Local requirements

- Windows PowerShell.
- Python 3.
- Approximately 2 GB or more of free disk space for Sunbiz source data, caches, and outputs.
- Repository root: `C:\Users\J-SHMONEY\Desktop\Intent`.

Install Python dependencies:

```powershell
python -m pip install -r scripts\requirements-dbpr-hvac.txt
```

Store the Google key locally and never commit or paste it into chat, tickets, logs, or documentation:

```dotenv
GOOGLE_MAPS_API_KEY=replace_with_the_real_key
```

The repository ignores `.env*.local` and `/data/`. Confirm that remains true before processing.

## 5. Trade-adaptation gate

Do not run the HVAC scripts unchanged for an unrelated trade. Complete this gate first.

### 5.1 Identify the official DBPR category

Using the current DBPR documentation and a sample of the export, identify and record:

- DBPR board number.
- Occupation/class codes belonging to the target trade.
- Human-readable description for every included code.
- Any codes that look related but must be excluded.
- Whether the trade is present in the same construction-license export and schema.

For the reference HVAC run:

- Board number: `06`.
- Included codes: `CAC`, `CMC`, `RA`, `RM`.
- `CAC` and `RA` are air-conditioning licenses.
- `CMC` and `RM` are mechanical licenses and may cover broader mechanical work.

### 5.2 Adapt the implementation

Create a trade-specific implementation or parameterize the existing scripts. At minimum, update and test:

- Included board and occupation codes.
- Code-to-license-description mapping.
- User-facing descriptions and console messages.
- Default input/output filenames.
- Google fallback query trade phrase, currently `HVAC contractor`.
- Test fixtures and expected classifications.

Use a lowercase filesystem-safe slug such as `roofing`, `electrical`, or `plumbing`. Give every trade its own output and cache directory. Never reuse another trade’s Google cache.

Recommended structure:

```text
data/
  leads/
    <trade_slug>/
      dbpr/
      sunbiz/
      google_places/
```

### 5.3 Validate before the full run

Manually inspect at least 25 extracted records across all included codes. Confirm that every record belongs to the intended trade. If code definitions or source layout are uncertain, stop and resolve them before enrichment.

## 6. Preflight checklist

Record the following in the run log before execution:

- [ ] Trade name and slug.
- [ ] Run date and explicit `--as-of` date.
- [ ] DBPR source filename, modified date, and optional SHA-256 hash.
- [ ] Sunbiz cordata snapshot location and modified date.
- [ ] Board and occupation codes approved for the trade.
- [ ] Exclusion/suppression file is current.
- [ ] Python tests pass.
- [ ] Google key is present without displaying its value.
- [ ] Current Google pricing/free-use caps have been checked.
- [ ] Google Cloud quota or budget controls are configured.
- [ ] Output directory is unique to this trade and run.
- [ ] `/data/` and local environment files are gitignored.

Optional source hashes:

```powershell
Get-FileHash data\CONSTRUCTIONLICENSE_1.csv -Algorithm SHA256
Get-ChildItem "C:\Users\J-SHMONEY\Downloads\Intent Files\cordata" -File |
  Get-FileHash -Algorithm SHA256
```

## 7. Stage 1 — Extract and prioritize DBPR candidates

### Objective

Reduce the statewide DBPR extract to current, active, non-expired target-trade licenses issued within the selected age window.

### Reference command

```powershell
python scripts\dbpr_hvac_leads.py `
  --input data\CONSTRUCTIONLICENSE_1.csv `
  --exclude data\verified_gbp_matches_only.csv `
  --output data\leads `
  --as-of 2026-11-16 `
  --max-age-days 1095
```

For another trade, run the adapted script and write to that trade’s DBPR directory. Always supply an explicit `--as-of` date so the run can be reproduced.

### Filtering rules

The reference implementation:

1. Validates the DBPR CSV layout and encoding.
2. Retains only the configured board and occupation codes.
3. Requires primary status `C` and secondary status `A`.
4. Rejects missing, invalid, future, or—unless explicitly allowed—expired dates.
5. Calculates age from the original licensure date.
6. Keeps licenses from 0 through 1,095 days old.
7. Creates a canonical license number and removes duplicate licenses.
8. Excludes exact matches from the suppression file by normalized license or name.
9. Flags fuzzy name collisions for review rather than silently deleting them.
10. Assigns Tier 1, Tier 2, or Tier 3.

Do not use `--include-expired` for a production calling list unless there is a documented business reason and a separate status-review process.

### Required outputs

- Tier 1 CSV.
- Tier 2 CSV.
- Tier 3 CSV.
- Combined “needs verification” CSV.
- JSON summary containing source layout, rejection counts, cohort counts, and timing.

### Stage 1 quality checks

- Malformed row count is zero or individually investigated.
- Tier counts sum to the combined candidate count.
- No retained license is older than the configured limit.
- No retained license has a future original date.
- No exact suppressed license remains.
- A sample from every included occupation code belongs to the target trade.
- Rejection counts are plausible compared with the previous run.

## 8. Stage 2 — Reconcile candidates against Sunbiz

### Objective

Find the best Sunbiz entity for each licensed contractor and capture officer/manager evidence without overstating ownership.

### Reference command

```powershell
python scripts\sunbiz_hvac_match.py `
  --candidates data\leads\hvac_needs_verification.csv `
  --cordata "C:\Users\J-SHMONEY\Downloads\Intent Files\cordata" `
  --output data\leads\sunbiz `
  --max-matches 5
```

The matcher streams the large fixed-width cordata dataset instead of loading the full snapshot into memory. It blocks candidates by business-name tokens, person names, city, ZIP, and address evidence, scores plausible entities, and retains alternative matches for audit.

### Required outputs

- Fully enriched candidate CSV.
- Manual-review CSV.
- Match-alternatives CSV.
- Sunbiz summary JSON.

### Stage 2 quality checks

- All expected cordata files were processed.
- Malformed fixed-width records are zero or explained.
- Every candidate is accounted for across the five confidence states.
- `high_officer` rows contain an officer/manager match value.
- `high_entity` rows are not labeled as owner-verified.
- `probable`, `ambiguous`, and `unmatched` rows remain available for review.
- Alternatives are retained rather than discarded.
- At least 25 matches are manually checked in the public Sunbiz search.

### Manual review priority

Review in this order:

1. Ambiguous matches that could resolve to multiple active entities.
2. Probable matches lacking exact address or officer confirmation.
3. High-entity matches with materially different addresses.
4. Unmatched records with a strong DBA that may have been formed after the cordata snapshot.

## 9. Stage 3 — Enrich with Google Places

### Objective

Identify a confident Google Business Profile and retrieve the publicly listed phone number, review count, website, profile URL, and operational status.

### API safety rules

- Check Google’s current official pricing before every run: <https://developers.google.com/maps/billing-and-pricing/pricing>.
- The November 2026 reference run used script caps of 5,000 successful Text Search requests and 1,000 Place Details requests. These are historical run settings, not a permanent pricing guarantee.
- Never raise a cap merely to finish a list without explicit cost approval.
- Set Google Cloud quotas in addition to the local script guard.
- A billing budget alert is not the same as a hard spending stop.
- Use a trade-specific output directory so usage files and caches cannot collide.

### Reference command

```powershell
python scripts\google_places_hvac_enrich.py `
  --input data\leads\sunbiz\hvac_sunbiz_enriched.csv `
  --output-dir data\leads\google_places `
  --env-file .env.local `
  --search-cap 5000 `
  --details-cap 1000 `
  --workers 8
```

### Matching behavior

The reference implementation:

1. Searches with entity/business name plus street address, city, and Florida.
2. Scores profile name, city, ZIP, and street number.
3. Requires a Google match score of at least `0.68`.
4. Uses a second DBA/city/trade query for strong candidates missed by the first query.
5. Prioritizes details calls by Sunbiz confidence and Google match score.
6. Persists every search and detail response to JSONL caches.
7. Reserves a detail attempt in the monthly usage file before making the network call.
8. Applies a process-wide search rate limit and safely resumes after HTTP 429 errors.
9. Refuses configured caps above the constants compiled into the script.

### Cache and resume rules

Do not delete caches just to rerun a job. The cache prevents duplicate requests and protects the free-use allowance.

Expected files include:

- `google_text_search_cache.jsonl`.
- `google_place_details_<YYYY-MM>.jsonl`.
- `google_free_cap_usage_<YYYY-MM>.json`.
- Enriched CSV.
- Google Places summary JSON.

If interrupted, rerun the same command with the same input and output directory. The script resumes from the persisted state.

If Google returns HTTP 429 for the per-minute quota:

1. Do not delete successful cache entries.
2. Allow the quota window to reset.
3. Reduce worker count if necessary.
4. Rerun the same command.
5. Confirm that errors were replaced by successful cached responses.

### Stage 3 quality checks

- Successful Text Search count does not exceed the approved cap.
- Detail attempts in the monthly usage file do not exceed the approved cap.
- Every populated phone belongs to a confident Google match.
- Permanently closed businesses are identified for exclusion.
- No API key appears in output, source control, or console history.
- Errors are counted and sampled; they are not silently treated as “no match.”
- The enriched CSV row count still equals the Sunbiz input row count.

## 10. Stage 4 — Produce the final calling list

### Objective

Create a concise list containing only operational businesses with nonblank phone numbers, deduplicated by normalized phone number and Google profile.

### Retention order

When duplicate rows share a phone or profile, retain the strongest row in this order:

1. Sunbiz confidence: `high_officer`, `high_entity`, `probable`, `ambiguous`, `unmatched`.
2. Higher Google match score.
3. Higher Google review count.
4. Newer license age.

### Reference PowerShell procedure

Adjust the input and output paths for the target trade:

```powershell
$inputCsv = "data\leads\google_places\hvac_google_places_enriched.csv"
$outputCsv = "data\leads\google_places\hvac_phone_leads_final.csv"

$rows = Import-Csv $inputCsv

$ranked = $rows |
  Where-Object {
    $_.verified_business_phone -and
    $_.google_business_status -eq "OPERATIONAL"
  } |
  Sort-Object `
    @{ Expression = {
      switch ($_.sunbiz_match_confidence) {
        "high_officer" { 4 }
        "high_entity"  { 3 }
        "probable"     { 2 }
        "ambiguous"    { 1 }
        default         { 0 }
      }
    }; Descending = $true }, `
    @{ Expression = { [double]$_.google_place_match_score }; Descending = $true }, `
    @{ Expression = { [int]$_.google_review_count }; Descending = $true }, `
    @{ Expression = { [int]$_.license_age_days }; Descending = $false }

$seenPhones = @{}
$seenProfiles = @{}
$final = foreach ($row in $ranked) {
  $phone = $row.verified_business_phone -replace "\D", ""
  $profile = $row.google_business_profile_url_or_place_id

  if (
    -not $seenPhones.ContainsKey($phone) -and
    (-not $profile -or -not $seenProfiles.ContainsKey($profile))
  ) {
    $seenPhones[$phone] = $true
    if ($profile) { $seenProfiles[$profile] = $true }
    $row
  }
}

$final |
  Select-Object `
    lead_priority, contractor_name, dba_business_name, sunbiz_entity_name, `
    verified_business_phone, city, county, state, zip, business_address, `
    dbpr_license_number, license_type, original_license_date, license_age_days, `
    license_status, sunbiz_document_number, sunbiz_officer_manager_match, `
    ownership_verification_status, sunbiz_match_confidence, `
    google_business_profile_name, google_business_profile_url_or_place_id, `
    google_review_count, google_place_match_score, google_business_status, `
    google_website_uri, evidence_source_urls |
  Export-Csv $outputCsv -NoTypeInformation -Encoding utf8
```

### Final acceptance tests

The final CSV must satisfy all of the following:

- [ ] Every row has a nonblank business phone.
- [ ] Every row has `google_business_status = OPERATIONAL`.
- [ ] No normalized phone number appears more than once.
- [ ] No Google profile appears more than once.
- [ ] Every row has a DBPR license number.
- [ ] Every row has a Sunbiz confidence value or an explicit review status.
- [ ] Evidence URLs are retained.
- [ ] Column headers open correctly in Excel.
- [ ] At least 25 final rows are manually spot-checked across tiers and license types.
- [ ] Suppression and do-not-contact lists are applied again immediately before outreach.

Public business data does not by itself establish consent to receive automated calls or texts. Complete the applicable outreach, suppression, do-not-call, and consent review before activating a campaign.

## 11. Testing and code release procedure

Run the Python tests after adapting any trade logic:

```powershell
python -m unittest `
  tests.test_google_places_hvac_enrich `
  tests.test_dbpr_hvac_leads `
  tests.test_sunbiz_hvac_match

python -m py_compile scripts\google_places_hvac_enrich.py
git diff --check
```

If the repository application is also being released:

```powershell
npm.cmd run lint
npm.cmd run build
```

Commit only code, tests, and documentation. Do not commit source extracts, enriched leads, API caches, local environment files, or API keys.

```powershell
git status --short
git add <explicit-code-test-and-documentation-paths>
git diff --cached --check
git commit -m "feat: add <trade> lead enrichment pipeline"
git push origin main
```

Verify the Vercel/GitHub deployment status if application code changed. The lead-generation pipeline itself runs locally; production deployment is not required merely to create a CSV.

## 12. Run log and handoff template

Complete this block for every trade run:

```text
Trade:
Trade slug:
Run date:
As-of date:
DBPR source:
Sunbiz source:
Board/code set:
Exclusion source:

DBPR records processed:
Relevant trade records:
Active eligible records:
Tier 1 candidates:
Tier 2 candidates:
Tier 3 candidates:

Sunbiz high_officer:
Sunbiz high_entity:
Sunbiz probable:
Sunbiz ambiguous:
Sunbiz unmatched:

Successful Google searches:
Google detail attempts:
Confident Google matches:
Phones found:
Permanently closed removed:
Duplicate phone/profile rows removed:
Final unique operational phone leads:

Final CSV:
Summary JSON files:
Code commit:
Deployment status:
Operator notes/exceptions:
```

## 13. Reference HVAC run results

These numbers are an audit benchmark for the completed HVAC run, not a forecast for another trade.

### DBPR

- DBPR records processed: 263,664.
- Relevant HVAC records: 14,798.
- Active eligible records: 13,267.
- Previously known leads excluded: 45.
- Candidates within three years: 3,153.
- Tier 1: 1,231.
- Tier 2: 1,025.
- Tier 3: 897.

### Sunbiz

- Sunbiz records processed: 12,987,601.
- `high_officer`: 1,826.
- `high_entity`: 325.
- `probable`: 428.
- `ambiguous`: 446.
- `unmatched`: 128.

### Google Places and final filter

- Confident Google matches: 1,156.
- Place Details attempts reserved: 1,000.
- Successful detail records: 999.
- Phone numbers found: 961.
- Permanently closed rows removed: 6.
- Duplicate phone/profile rows removed: 52.
- Final unique operational calling leads: 903.

Final HVAC license mix:

- Certified Air Conditioning: 708.
- Certified Mechanical: 174.
- Registered Air Conditioning: 20.
- Registered Mechanical: 1.

## 14. Stop conditions

Stop the run and investigate if any of the following occurs:

- DBPR schema or row width differs from the validated layout.
- Trade codes cannot be confirmed from an authoritative source.
- The candidate sample includes unrelated occupations.
- A source file is incomplete or corrupted.
- Sunbiz malformed-record counts are unexplained.
- Google returns authentication, billing, or permission errors.
- The approved API cap or local usage ledger is missing.
- The same cache directory was used for a different trade.
- Final rows contain blank phones, closed businesses, duplicate phones, or duplicate profiles.
- A request would exceed the approved free or paid budget.
- Outreach compliance or suppression requirements are unresolved.

When stopped, preserve the current outputs and caches. Document the exception, correct the cause, rerun the relevant validation, and resume from the existing state where safe.
