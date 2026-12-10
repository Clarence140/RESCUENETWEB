# RescueNet website

Local preview for the RescueNet Android release. The five routes are Home, How it works, Hotline Sources, Updates, and Download.

```text
npm ci
npm run dev
```

Open the local URL printed by Next.js. To test the production build, run `npm run lint`, `npm run build`, then `npm run start`.

## Hotline data

The checked-in preview coverage was generated from RescueNet Mobile commit `845ed1d1d344d0d2278d714edb414eb2af3aa327`. Local hotline records are pending the approved APK snapshot and final source checks. The national Unified 911 reference links to DILG directly.

Generate the preview coverage from a mobile checkout:

```text
node scripts/import-hotline-snapshot.mjs "<path to RescueNet Mobile>"
```

For release, use the exact clean mobile commit approved for the production APK. Supply an owner-approved manifest as the second argument:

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
