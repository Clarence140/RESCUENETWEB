# RescueNet website

Local preview for the RescueNet Android release. The five routes are Home, How it works, Hotline Sources, Updates, and Download.

```text
npm ci
npm run dev
```

Open the local URL printed by Next.js. To test the production build, run `npm run lint`, `npm run build`, then `npm run start`.

## Hotline data

The current local directory snapshot was compared with RescueNet Mobile commit `f82b73acdf07b99e661eb8f17ecd6b5f06c49769`. It contains 3,532 source-cited entries across 779 routes. The parity audit found zero remaining row or number mismatches. It moved 152 unaligned or source-conflicted number and location records to [`website-hotline-hold.json`](scripts/website-hotline-hold.json); held contacts are not displayed. The [Luzon directory closeout](docs/luzon-directory-follow-up.md) records refreshed regional counts and remaining source-backed coverage gaps. The snapshot is still unapproved and does not enable the APK download.

To refresh the online directory, use a fresh private cache outside the website’s public directories. Python with `pdfplumber` is needed for the optional PhilHealth roster check.

```text
node scripts/check-hotline-links.mjs "<path to RescueNet Mobile>" "<private audit directory>"
python scripts/check-hotline-pdfs.py "<path to RescueNet Mobile>" "<private audit directory>"
node scripts/import-hotline-snapshot.mjs "<path to RescueNet Mobile>" --online-audit "<private audit directory>"
```

The online audit uses the regional `scripts/*-reviewed-sources.json` files for numbers that match the reference data. Website additions and corrections are in `scripts/website-reviewed-contacts.json`. Each website entry specifies the applicable localities and districts and cites the exact numbers that appear on the site. The website entry takes precedence when it identifies the same locality, district, service, and contact name. Recheck the links when refreshing the directory. Record a publication date when the source provides one.

Run `node scripts/audit-mobile-parity.mjs "<path to RescueNet Mobile>" "<path to website repo>"` before reviewing a snapshot. Add `--apply` only to remove entries and numbers that do not match a mobile runtime card with source-cited numbers; excluded numbers are recorded in `scripts/website-hotline-hold.json`. The snapshot importer also rejects website rows or numbers absent from the mobile runtime. Recheck held entries after the app record and its source evidence are updated.

The [NCR](docs/ncr-hotline-audit.md), [CALABARZON](docs/calabarzon-hotline-audit.md), [Central Luzon](docs/central-luzon-hotline-audit.md), [Ilocos Region](docs/ilocos-hotline-audit.md), [Cagayan Valley](docs/cagayan-valley-hotline-audit.md), [Cordillera](docs/cordillera-hotline-audit.md), [MIMAROPA](docs/mimaropa-hotline-audit.md), and [Bicol](docs/bicol-hotline-audit.md) audits document the original regional findings. Use the closeout for release status and current coverage.

For an APK-aligned release snapshot, use the exact clean mobile commit approved for the production APK. Supply an owner-approved manifest as the second argument:

```text
node scripts/import-hotline-snapshot.mjs "<path to RescueNet Mobile>" "<path to approved manifest.json>"
```

The manifest contains a full Git `commit` hash and an `entries` array. Each entry identifies an exact runtime card by `city` (the runtime locality or province key), `district`, `service`, and `name`. The importer reads the names and phone numbers from the app and rejects unmatched cards.

- Each entry has a `sources` array with a public `label`, HTTPS `url`, and `ledger` relative to the mobile repo’s `reports/hotlines` directory. Use `checkedOn` in YYYY-MM-DD format when the source review date is documented.
- Use `documentedServiceArea` when the app has no street address or usable coverage label and the ledger documents the routing. Use the ledger's public wording.
- Before approving an entry, open its cited sources and confirm that together they support the displayed name, service, numbers, and address or coverage. Leave out records with unresolved sources. Use display-only QA for hotline numbers.
- Review the generated snapshot against the approved APK. Only the generated website data belongs in the site. The manifest stays with the release materials.

## Android release

The Download and Updates pages share the release details in `src/app/release.ts`. For each new release, attach the approved signed APK to its own GitHub Release on the public distribution repo. Download the asset as a signed-out visitor and compare its SHA-256 with the signed build, then update the version-specific URL, app requirements, file size, and bilingual notes in the website release config together. APK packaging and signing are handled in the mobile project.
