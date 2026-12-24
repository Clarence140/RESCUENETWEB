# RescueNet website

**RescueNet v1.4.0** was released on December 24, 2026 for Android 7.0 and later (versionCode 14).

[Download and verify](https://rescuenetweb.vercel.app/download) · [Gabay sa Filipino](https://rescuenetweb.vercel.app/fil/download) · [What’s new](https://rescuenetweb.vercel.app/updates) · [GitHub release](https://github.com/Clarence140/RESCUENETWEB/releases/tag/v1.4.0)

The public pages are Home, How it works, Hotline Sources, Updates, Download, and Feedback.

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

The [release manifest](src/app/android-builds.json) supplies the version, file size, signing certificate, SHA-256 and bilingual notes. [release.ts](src/app/release.ts) selects the published build. See [download verification](docs/android-download.md) and [version history](docs/android-version-history.md) for the release procedure. The APK and checksum are hosted on GitHub Releases.

## Firebase admin, feedback, and downloads

Environment variables are settings loaded by the server when the app runs. Next.js reads `.env.local` at the project root on your computer. Vercel uses the values you save in its project settings. The variables below are server-only. Keep `.env.local` and downloaded service account files out of Git.

### Configure Firebase and local testing

1. In Firebase Console, enable **Authentication → Sign-in method → Email/Password**. In **Authentication → Users**, create your admin account and copy its **User UID**. Enter your password on the site's admin sign-in page.
2. Create the **default Cloud Firestore database** in production mode if it does not exist. In the Firestore **Rules** tab, publish the rules from [firestore.rules](firestore.rules) for this website-only project. Browser clients are denied direct access. The backend uses the Firebase Admin SDK with service account permissions.
3. In **Project settings → Service accounts** get the Admin SDK service account credentials. Store the JSON file outside this repo. Add the values below to `.env.local`, one variable per line. Use a single line of JSON for `FIREBASE_SERVICE_ACCOUNT_JSON`. In PowerShell, `Get-Content -Raw -LiteralPath 'C:\path\to\service-account.json' | ConvertFrom-Json | ConvertTo-Json -Compress` can format it. Run that command only in your own private terminal because its output contains the private key.

| Variable | Value |
| --- | --- |
| `FIREBASE_PROJECT_ID` | Firebase Console project ID |
| `FIREBASE_WEB_API_KEY` | Web app API key from the Firebase project |
| `FIREBASE_ADMIN_UID` | Your admin user's UID from Firebase Authentication |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Single-line Admin SDK credentials JSON |
| `FEEDBACK_RATE_SECRET` | The random server secret already generated locally, or generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` |

4. Start or restart the local server with `npm run dev`. Open `/cwcadmin` and sign in. Submit a sample message and download the APK from `/download`. Reload the dashboard to see the feedback and the request count. Try the dashboard in a signed-out window and confirm that only the login form appears.

### Set the variables in Vercel and redeploy

1. In Vercel, open **the RescueNet project → Settings → Environment Variables**. Add the five names above with their values. For **Production**, mark the service account JSON and rate-limit secret as **Sensitive**. Paste only the value in the Value field. Give Preview deployments separate credentials if they should use a separate test database.
2. Save the settings. Deploy the commit containing this feature through your normal Git integration. If the correct commit is already deployed, go to **Deployments**, open the menu for that production deployment, and choose **Redeploy**. An existing deployment uses its previous environment values until redeployed.
3. On the production URL, verify the signed-out admin page, sign in, submit feedback, and make one APK download request. Check that the APK arrives and both actions appear in the dashboard. The counter measures website requests by release version, including repeats. Feedback is limited to three accepted submissions per public IPv4 address or IPv6 /64 network in a rolling 24-hour window and 200 per UTC day across the site. Admin sign-in allows eight attempts per network in a rolling 15-minute window. Both limits use server time and devices on the same network may share an allowance.

### Weekly feedback reports and cleanup

1. Before deploying this update, add a Production-only **Sensitive** environment variable named `CRON_SECRET` in Vercel. Generate a separate random value with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and paste it privately. Vercel sends this secret when it runs the job in [vercel.json](vercel.json).
2. Deploy, then check **Settings → Cron Jobs** for `/api/maintenance/feedback`. It runs daily in the 3 a.m. Philippine time window and removes messages at least seven days old, expired rate limit records, and expired admin sessions. A failed run leaves unprocessed records eligible for the next run. The handler rejects requests without a valid secret.
3. In **Admin → Feedback**, use **Download all summaries (CSV)** to save the weekly totals by region. Use **Download messages from the last 7 days (CSV)** when you need the original wording before cleanup. Summaries are updated on submission. Older records are counted in their original week when the cleanup job processes them.

New feedback and download requests use the [network region estimated by Vercel](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country-region). Missing or unsupported regions show as **Region unavailable**. Earlier download requests without any region breakdown remain under **Earlier requests**. Feedback and download documents do not store raw IP addresses.
