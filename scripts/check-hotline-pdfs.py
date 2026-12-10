"""Fetch and extract the dated PhilHealth rosters cited by the mobile ledgers."""
import hashlib
import io
import json
import re
import sys
from datetime import datetime
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener
from zoneinfo import ZoneInfo

import pdfplumber

REPORTS = {
    "National Capital Region (NCR)": "NCR-IMPLEMENTATION-READINESS.md",
    "Cordillera Administrative Region (CAR)": "CORDILLERA-CONTACT-REVIEW.md",
    "Ilocos Region": "ILOCOS-CONTACT-REVIEW.md",
    "Cagayan Valley": "CAGAYAN-VALLEY-CONTACT-REVIEW.md",
    "Central Luzon": "CENTRAL-LUZON-SOURCES.md",
    "CALABARZON": "calabarzon/CALABARZON-RUNTIME-READINESS.md",
    "MIMAROPA": "MIMAROPA-CONTACT-REVIEW.md",
    "Bicol Region": "BICOL-CONTACT-REVIEW.md",
}
PATTERN = re.compile(
    r"https://www\.philhealth\.gov\.ph/partners/providers/facilities/accredited/"
    r"(?:HOSP|ABPP|AMBU|DOTS|KONSULTA|MCP|FP)_(\d{2})(\d{2})(2[56])\.pdf"
)
CHUNK_LIMIT = 15 * 1024 * 1024


class SamePublisherRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not PATTERN.fullmatch(newurl):
            raise ValueError("Redirected away from a dated PhilHealth roster")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def main(mobile, cache):
    root = Path(mobile) / "reports" / "hotlines"
    cache = Path(cache)
    cache.mkdir(parents=True, exist_ok=True)
    checked = datetime.now(ZoneInfo("Asia/Manila")).date().isoformat()
    roster_refs = {}
    for region, ledger in REPORTS.items():
        for match in PATTERN.finditer((root / ledger).read_text(encoding="utf-8-sig")):
            month, day, year = match.groups()
            url = match.group(0)
            day = datetime.strptime(f"20{year}-{month}-{day}", "%Y-%m-%d").date()
            ref = dict(region=region, ledger=ledger, label="PhilHealth accredited provider roster", publishedOn=day.isoformat())
            refs = roster_refs.setdefault(url, [])
            if ref not in refs:
                refs.append(ref)
    print(f"Checking {len(roster_refs)} dated PhilHealth rosters", flush=True)
    opener = build_opener(SamePublisherRedirect())
    for url, refs in roster_refs.items():
        target = cache / ("pdf-" + hashlib.sha256(url.encode()).hexdigest() + ".json")
        if target.exists():
            continue
        try:
            request = Request(url, headers={"Accept": "application/pdf", "User-Agent": "RescueNet public source audit"})
            with opener.open(request, timeout=12) as response:
                content = response.read(CHUNK_LIMIT + 1)
                if response.status != 200 or len(content) > CHUNK_LIMIT or not content.startswith(b"%PDF"):
                    continue
            with pdfplumber.open(io.BytesIO(content)) as pdf:
                pages = [page.extract_text(layout=True) for page in pdf.pages]
            if not any(page.strip() for page in pages):
                continue
            target.write_text(json.dumps(dict(url=url, refs=refs, checkedOn=checked, pages=pages)), encoding="utf-8")
            print(f"Readable roster: {url.rsplit('/', 1)[1]}", flush=True)
        except (OSError, ValueError) as error:
            print(f"Skipped {url.rsplit('/', 1)[1]}: {type(error).__name__}", flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
