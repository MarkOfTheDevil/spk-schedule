"""Assemble the Linnea PWA. Keep the compatible parsers and public offline
fallbacks from the previous Pages package without editing the archive."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sys
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "SPK-iPhone-PWA-GitHub-Pages-3.0.0.zip"
SOURCE = ROOT / "pages" / "linnea"
FALLBACKS = (
    "schedule.json", "schedule-crk.json", "schedule-sync.js",
    "parser.js", "crk-parser.js", "store.js", "vendor/fflate.js",
)


def build(site):
    shutil.copytree(SOURCE, site, dirs_exist_ok=True)
    with ZipFile(PACKAGE) as archive:
        for name in FALLBACKS:
            target = site / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(archive.read(name))

    manifest = json.loads((site / "manifest.webmanifest").read_text())
    assert all(manifest[key] == "./" for key in ("id", "scope", "start_url"))
    assert "Linnea" in manifest["name"]
    html = (site / "index.html").read_text()
    token = os.environ.get("CF_WEB_ANALYTICS_TOKEN", "").strip()
    if token:
        tokens = re.findall(r"[a-fA-F0-9]{32}", token)
        if len(tokens) != 1:
            raise ValueError("CF_WEB_ANALYTICS_TOKEN must contain one site identifier")
        html = html.replace("script-src 'self'", "script-src 'self' https://static.cloudflareinsights.com", 1)
        html = html.replace("connect-src 'self'", "connect-src 'self' https://cloudflareinsights.com", 1)
        beacon = f"""<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token":"{tokens[0]}"}}'></script>"""
        html = html.replace("</body>", beacon + "</body>", 1)
    for name in ("index.html", "404.html"):
        (site / name).write_text(html, encoding="utf-8")
    (site / ".nojekyll").touch()

    for name in re.findall(r'(?:src|href)="([^":#]+)"', html):
        if not (site / name).is_file():
            raise ValueError(f"Missing Linnea asset: {name}")
    version = re.search(r"const APP_VERSION='([\d.]+)'", (site / "linnea-state.js").read_text())[1]
    files = sorted(f.relative_to(site).as_posix() for f in site.rglob("*")
                   if f.is_file() and f.name not in ("sw.js", ".nojekyll")
                   and not f.relative_to(site).as_posix().startswith("api/"))
    worker = (SOURCE / "sw.js").read_text()
    digest = hashlib.sha256(worker.encode())
    for name in files:
        digest.update(name.encode())
        digest.update((site / name).read_bytes())
    (site / "sw.js").write_text(
        worker.replace("__LINNEA_CACHE__", f"linnea-spk-pages-{version}-{digest.hexdigest()[:12]}")
        .replace("__LINNEA_FILES__", json.dumps(["./", *files])), encoding="utf-8",
    )
    print(f"Linnea {version}: {len(files)} offline assets")


if __name__ == "__main__":
    build(Path(sys.argv[1]))
