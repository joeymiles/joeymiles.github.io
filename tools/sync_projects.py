#!/usr/bin/env python3
"""Copy each project's README screenshot and license into this site.

The project repository is the only place a screenshot is edited. This script
reads tools/sync-config.json, downloads each screenshot from the repository's
default branch, writes two WebP sizes to assets/img/projects/, and records the
sizes, a content hash and the license in assets/js/synced.js, which the site loads.

Needs Python 3.9+ and Pillow. Run from anywhere: python tools/sync_projects.py
"""
import hashlib
import io
import json
import os
import sys
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "tools" / "sync-config.json"
IMG_DIR = ROOT / "assets" / "img" / "projects"
OUT = ROOT / "assets" / "js" / "synced.js"
WIDTHS = (1200, 640)
PREFIX = "window.MilesSynced = "


def get(url, token=None):
    headers = {"User-Agent": "project-screenshot-sync"}
    if token:
        headers["Authorization"] = "Bearer " + token
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60) as r:
        return r.read()


def load_previous():
    if not OUT.exists():
        return {}
    text = OUT.read_text(encoding="utf-8")
    return json.loads(text[text.index(PREFIX) + len(PREFIX):].rstrip().rstrip(";"))


def resize(img, width):
    if img.width <= width:
        return img
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def main():
    token = os.environ.get("GITHUB_TOKEN")
    previous = load_previous()
    synced, failed = {}, []
    IMG_DIR.mkdir(parents=True, exist_ok=True)

    for p in json.loads(CONFIG.read_text(encoding="utf-8"))["projects"]:
        pid, repo = p["id"], p["repo"]
        old = previous.get(pid, {})
        entry = dict(old)
        try:
            raw = get(f"https://raw.githubusercontent.com/{repo}/HEAD/{p['screenshot']}")
            digest = hashlib.sha256(raw).hexdigest()[:10]
            files = [IMG_DIR / f"{pid}-{w}.webp" for w in WIDTHS]
            if digest != old.get("hash") or not all(f.exists() for f in files):
                img = Image.open(io.BytesIO(raw)).convert("RGB")
                for w, f in zip(WIDTHS, files):
                    resize(img, w).save(f, "WEBP", quality=82, method=6)
                big = resize(img, WIDTHS[0])
                entry.update(hash=digest, width=big.width, height=big.height)
                print(f"{pid}: screenshot updated")
            else:
                print(f"{pid}: screenshot unchanged")
        except Exception as e:
            failed.append(f"{pid}: screenshot {p['screenshot']} in {repo}: {e}")
        try:
            info = json.loads(get(f"https://api.github.com/repos/{repo}", token))
            spdx = (info.get("license") or {}).get("spdx_id")
            if spdx and spdx != "NOASSERTION":
                entry["license"] = spdx
        except Exception as e:
            failed.append(f"{pid}: license of {repo}: {e}")
        if entry:
            synced[pid] = entry

    OUT.write_text(
        "/* Written by tools/sync_projects.py. Do not edit by hand. */\n"
        + PREFIX + json.dumps(synced, indent=2) + ";\n",
        encoding="utf-8", newline="\n")

    for f in failed:
        print("FAILED " + f, file=sys.stderr)
    # What did sync is still written; the exit code makes the failure visible.
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())

