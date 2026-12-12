# RescueNet website

Local preview for the RescueNet Android release. The five routes are Home, How it works, Hotline Sources, Updates, and Download.

```text
npm ci
npm run dev
```

Open the local URL printed by Next.js. To test the production build, run `npm run lint`, `npm run build`, then `npm run start`.

## Hotline data

The online preview was generated from RescueNet Mobile commit `845ed1d1d344d0d2278d714edb414eb2af3aa327` plus the December 12, 2026 registry corrections documented in the mobile project's `reports/hotlines/LUZON-DIRECTORY-FOLLOW-UP.md`. See the [Luzon follow-up](docs/luzon-directory-follow-up.md) for the current counts and remaining issues. The directory includes local, provincial, and regional entries whose displayed numbers match reachable public citations. It excludes national fallback listings and short codes. Each source shows its date when documented and the date its link was checked. Areas, services, and alternate numbers without a matching public citation are omitted from the results.

To refresh the online directory, use a fresh private cache outside the website’s public directories. Python with `pdfplumber` is needed for the optional PhilHealth roster check.

```text
node scripts/check-hotline-links.mjs "<path to RescueNet Mobile>" "<private audit directory>"
python scripts/check-hotline-pdfs.py "<path to RescueNet Mobile>" "<private audit directory>"
node scripts/import-hotline-snapshot.mjs "<path to RescueNet Mobile>" --online-audit "<private audit directory>"
```

The online audit uses the regional `scripts/*-reviewed-sources.json` files for numbers confirmed against public sources, including pages that omit local area codes. Each entry identifies a locality or province route, service, exact mobile card name, and the specific numbers supported by the link. Recheck these links when refreshing the directory. Record a publication date only when the source gives one.

See the [NCR](docs/ncr-hotline-audit.md), [CALABARZON](docs/calabarzon-hotline-audit.md), [Central Luzon](docs/central-luzon-hotline-audit.md), [Ilocos Region](docs/ilocos-hotline-audit.md), [Cagayan Valley](docs/cagayan-valley-hotline-audit.md), [Cordillera](docs/cordillera-hotline-audit.md), [MIMAROPA](docs/mimaropa-hotline-audit.md), and [Bicol](docs/bicol-hotline-audit.md) audits for coverage and contacts still awaiting confirmation.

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

The download stays unavailable until the project owner supplies and approves a production APK, its public URL, and confirmed version, date, file size, and device requirements. Use the approved values in `src/app/release.ts` and include the SHA-256 and release notes when supplied. Verify the served file matches the approved artifact before making the link available. APK packaging and signing are handled in the mobile project as a separate release task.
