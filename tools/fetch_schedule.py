#!/usr/bin/env python3
"""Refresh the published workbooks from the college's ZIP archive."""

import argparse
import datetime
import hashlib
import io
import json
from pathlib import Path
import urllib.request
import xml.etree.ElementTree as ET
import zipfile


ARCHIVE_URL = "https://cloud.itspk.ru/public.php/dav/files/ggZEB8ocEozt52Y/?accept=zip"
FALLBACK_BASE = "https://markofthedevil.github.io/spk-schedule/api/"
MAX_ARCHIVE_BYTES = 64 * 1024 * 1024
MAX_WORKBOOK_BYTES = 8 * 1024 * 1024
MAX_ARCHIVE_ENTRIES = 5000
OUTPUTS = ("schedule.xlsx", "rasp_crk.xlsx")


def _workbook_modified(content):
    if not 22 <= len(content) <= MAX_WORKBOOK_BYTES:
        raise ValueError("Workbook size is invalid")
    with zipfile.ZipFile(io.BytesIO(content)) as workbook:
        names = set(workbook.namelist())
        if "xl/workbook.xml" not in names:
            raise ValueError("Not an XLSX workbook")
        workbook_xml = workbook.getinfo("xl/workbook.xml")
        if workbook_xml.file_size > MAX_WORKBOOK_BYTES:
            raise ValueError("Workbook metadata is too large")
        ET.fromstring(workbook.read("xl/workbook.xml"))
        modified = ""
        if "docProps/core.xml" in names:
            core_xml = workbook.getinfo("docProps/core.xml")
            if core_xml.file_size > MAX_WORKBOOK_BYTES:
                raise ValueError("Workbook metadata is too large")
            root = ET.fromstring(workbook.read("docProps/core.xml"))
            modified = next(
                (
                    node.text or ""
                    for node in root.iter()
                    if node.tag.endswith("}modified") or node.tag == "modified"
                ),
                "",
            )
        return modified


def _destination(filename):
    name = Path(filename).name.casefold()
    stem = Path(name).stem
    if "crk" in stem or "црк" in stem:
        return "rasp_crk.xlsx"
    if name in {"rasp.xlsx", "schedule.xlsx", "rasp_spk.xlsx", "schedule-spk.xlsx"}:
        return "schedule.xlsx"
    if "spk" in stem or "спк" in stem:
        return "schedule.xlsx"
    return None


def extract_workbooks(content):
    if not 22 <= len(content) <= MAX_ARCHIVE_BYTES:
        raise ValueError("Schedule archive size is invalid")
    with zipfile.ZipFile(io.BytesIO(content)) as archive:
        entries = archive.infolist()
        if len(entries) > MAX_ARCHIVE_ENTRIES:
            raise ValueError("Schedule archive contains too many files")

        candidates = []
        for entry in entries:
            if entry.is_dir() or not entry.filename.casefold().endswith(".xlsx"):
                continue
            if entry.file_size > MAX_WORKBOOK_BYTES:
                raise ValueError(f"Workbook is too large: {Path(entry.filename).name}")
            workbook = archive.read(entry)
            modified = _workbook_modified(workbook)
            candidates.append((entry.filename, workbook, modified))

    if not candidates:
        raise ValueError("No valid XLSX workbooks found in schedule archive")

    selected = {}
    remaining = []
    for item in candidates:
        target = _destination(item[0])
        if target is None:
            remaining.append(item)
            continue
        if target in selected:
            raise ValueError(f"Multiple workbooks match {target}")
        selected[target] = item

    if len(remaining) == 1:
        available = [name for name in OUTPUTS if name not in selected]
        if len(available) == 1:
            selected[available[0]] = remaining[0]
        elif not selected:
            selected["schedule.xlsx"] = remaining[0]
        else:
            raise ValueError("Cannot identify the workbook in schedule archive")
    elif remaining:
        raise ValueError("Cannot identify multiple workbooks in schedule archive")

    return {
        target: {"content": item[1], "modified": item[2]}
        for target, item in selected.items()
    }


def _download(url, limit, accept="*/*"):
    request = urllib.request.Request(
        url, headers={"User-Agent": "Mozilla/5.0 (SPK Schedule)", "Accept": accept}
    )
    with urllib.request.urlopen(request, timeout=25) as response:
        content = response.read(limit + 1)
    if len(content) > limit:
        raise ValueError("Downloaded file exceeds size limit")
    return content


def refresh(output_dir):
    root = Path(output_dir)
    root.mkdir(parents=True, exist_ok=True)
    provenance = {}
    extracted = {}
    try:
        extracted = extract_workbooks(
            _download(ARCHIVE_URL, MAX_ARCHIVE_BYTES, "application/zip,*/*")
        )
    except Exception as exc:
        print(f"WARNING: {ARCHIVE_URL}: {exc}")

    for output_name in OUTPUTS:
        item = extracted.get(output_name)
        if item:
            content = item["content"]
            source = "cloud-archive"
            modified = item["modified"]
        else:
            try:
                content = _download(FALLBACK_BASE + output_name, MAX_WORKBOOK_BYTES)
                modified = _workbook_modified(content)
                source = "github-pages-fallback"
            except Exception as exc:
                print(f"WARNING: fallback for {output_name}: {exc}")
                provenance[output_name] = {
                    "available": False,
                    "source": "bundled-json-only",
                }
                print(f"WARNING: {output_name} could not be refreshed; PWA includes cached JSON")
                continue

        (root / output_name).write_bytes(content)
        provenance[output_name] = {
            "available": True,
            "source": source,
            "sourceModified": modified,
            "checkedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "sizeBytes": len(content),
            "sha256": hashlib.sha256(content).hexdigest(),
        }
        print(
            f"Fetched {output_name}: {len(content)} bytes from {source}, "
            f"workbook modified {modified}, SHA256 {provenance[output_name]['sha256']}"
        )

    (root / "source-status.json").write_text(
        json.dumps({"schemaVersion": 1, "sources": provenance}, ensure_ascii=False, indent=2)
        + "\n",
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", default="_site/api")
    args = parser.parse_args()
    refresh(args.output_dir)


if __name__ == "__main__":
    main()
