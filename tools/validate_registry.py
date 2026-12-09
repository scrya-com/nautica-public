#!/usr/bin/env python3
"""Validate Nautica plugin manifests, source safety, and registry entries."""
import argparse
import hashlib
import io
import json
import os
import re
import sys
import tarfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY_PLUGINS = ROOT / "registry" / "plugins"
REGISTRY_INDEX = ROOT / "registry" / "registry.v1.json"
PLUGINS_DIR = ROOT / "plugins"

ALLOWED_PERMISSIONS = {
    "packs.read",
    "packs.provide",
    "slots.read",
    "slots.write",
    "prompt.read",
    "prompt.write",
    "ui.contextMenu",
    "ui.toast",
    "storage.local",
    "net.scryaAuth",
    "media.readHandle",
    "media.readPath",
}
ALLOWED_REWRITE_OPS = {"bypassIfInputsMissing", "splitTypedSlots", "compactInputs", "remapWidget"}
FORBIDDEN_HOST_PATTERNS = [
    re.compile(r"^\*$"),
    re.compile(r"<all_urls>"),
    re.compile(r"^http://", re.I),
    re.compile(r"^file://", re.I),
    re.compile(r"(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)", re.I),
]
DANGEROUS_CODE_PATTERNS = [
    (re.compile(r"\beval\s*\("), "eval() is forbidden by plugin CSP"),
    (re.compile(r"\bnew\s+Function\s*\("), "new Function() is forbidden by plugin CSP"),
    (re.compile(r"<script[^>]+src\s*=\s*['\"]https?://", re.I), "Remote <script src> is forbidden"),
]


def dir_tar_sha256(plugin_dir: Path) -> str:
    """Deterministic SHA-256 of a deterministic tar archive over sorted plugin files."""
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w") as tf:
        for path in sorted(p for p in plugin_dir.rglob("*") if p.is_file()):
            rel = path.relative_to(plugin_dir).as_posix()
            ti = tarfile.TarInfo(name=rel)
            data = path.read_bytes()
            ti.size = len(data)
            ti.mtime = 0
            ti.uid = 0
            ti.gid = 0
            ti.uname = ""
            ti.gname = ""
            ti.mode = 0o644
            tf.addfile(ti, io.BytesIO(data))
    return hashlib.sha256(buf.getvalue()).hexdigest()


def validate_manifest(manifest_path: Path, errors: list[str]) -> dict | None:
    try:
        m = json.loads(manifest_path.read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"{manifest_path}: invalid JSON ({exc})")
        return None

    for req in ("manifest_version", "id", "kind", "version", "name", "description", "author", "license"):
        if req not in m:
            errors.append(f"{manifest_path}: missing required field '{req}'")
    if m.get("manifest_version") != 1:
        errors.append(f"{manifest_path}: manifest_version must be 1")
    if not re.match(r"^[a-z0-9-]+/[a-z0-9-]+$", str(m.get("id", ""))):
        errors.append(f"{manifest_path}: invalid id '{m.get('id')}'")
    if m.get("kind") not in ("panel", "model-adapter"):
        errors.append(f"{manifest_path}: kind must be panel or model-adapter")
    for perm in m.get("permissions", []):
        if perm not in ALLOWED_PERMISSIONS:
            errors.append(f"{manifest_path}: unknown permission '{perm}'")
    for host in m.get("host_permissions", []):
        if not str(host).startswith("https://"):
            errors.append(f"{manifest_path}: host_permission must use https:// ('{host}')")
        for pat in FORBIDDEN_HOST_PATTERNS:
            if pat.search(str(host)):
                errors.append(f"{manifest_path}: forbidden host_permission '{host}'")
    for rw in m.get("graphRewrites", []):
        if rw.get("op") not in ALLOWED_REWRITE_OPS:
            errors.append(f"{manifest_path}: unsupported graphRewrites op '{rw.get('op')}'")

    pdir = manifest_path.parent
    total_bytes = sum(p.stat().st_size for p in pdir.rglob("*") if p.is_file())
    cap = 512 * 1024 if m.get("kind") == "model-adapter" else 5 * 1024 * 1024
    if total_bytes > cap:
        errors.append(f"{pdir}: bundle size {total_bytes} exceeds cap {cap}")

    for src in pdir.rglob("*"):
        if src.is_file() and src.suffix in (".js", ".mjs", ".html", ".htm"):
            text = src.read_text(encoding="utf-8", errors="ignore")
            for pat, reason in DANGEROUS_CODE_PATTERNS:
                if pat.search(text):
                    errors.append(f"{src}: {reason}")
    return m


def validate_entry(entry_path: Path, manifests_by_id: dict[str, tuple[Path, dict]], errors: list[str]) -> dict | None:
    try:
        e = json.loads(entry_path.read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"{entry_path}: invalid JSON ({exc})")
        return None

    req = (
        "id", "publisher", "kind", "version", "trustTier", "locales",
        "title", "summary", "repo", "docsPath", "permissions",
        "host_permissions", "nauticaMinVersion", "maintainers", "sha256",
    )
    for k in req:
        if k not in e:
            errors.append(f"{entry_path}: missing '{k}'")
    pub_dir = entry_path.parent.name
    if e.get("publisher") != pub_dir:
        errors.append(f"{entry_path}: publisher '{e.get('publisher')}' does not match directory '{pub_dir}'")
    if not str(e.get("id", "")).startswith(f"{pub_dir}/"):
        errors.append(f"{entry_path}: id '{e.get('id')}' must start with '{pub_dir}/'")
    for host in e.get("host_permissions", []):
        if not str(host).startswith("https://") or any(pat.search(str(host)) for pat in FORBIDDEN_HOST_PATTERNS):
            errors.append(f"{entry_path}: forbidden host_permission '{host}'")
    if not re.match(r"^[a-f0-9]{64}$", str(e.get("sha256", ""))):
        errors.append(f"{entry_path}: invalid sha256")
    if e.get("id") in manifests_by_id:
        pdir, m = manifests_by_id[e["id"]]
        actual = dir_tar_sha256(pdir)
        if e.get("sha256") != actual:
            errors.append(f"{entry_path}: sha256 {e.get('sha256')} != computed {actual}")
        if e.get("permissions") != m.get("permissions", []) or e.get("host_permissions") != m.get("host_permissions", []):
            errors.append(f"{entry_path}: permissions/host_permissions differ from {pdir / 'manifest.json'}")
    return e


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--build", action="store_true", help="Rebuild registry/registry.v1.json and sync official sha256s.")
    args = parser.parse_args()

    errors: list[str] = []
    manifests_by_id: dict[str, tuple[Path, dict]] = {}

    if PLUGINS_DIR.exists():
        for mf in sorted(PLUGINS_DIR.glob("*/manifest.json")):
            m = validate_manifest(mf, errors)
            if m and "id" in m:
                manifests_by_id[m["id"]] = (mf.parent, m)

    entries: list[dict] = []
    for ef in sorted(REGISTRY_PLUGINS.glob("*/*.json")):
        if args.build:
            raw = json.loads(ef.read_text(encoding="utf-8"))
            if raw.get("id") in manifests_by_id:
                pdir, m = manifests_by_id[raw["id"]]
                raw["sha256"] = dir_tar_sha256(pdir)
                raw["permissions"] = m.get("permissions", [])
                raw["host_permissions"] = m.get("host_permissions", [])
                ef.write_text(json.dumps(raw, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        e = validate_entry(ef, manifests_by_id, errors)
        if e:
            entries.append(e)

    entries.sort(key=lambda x: x["id"])
    compiled = {
        "schema": "nautica-registry/v1",
        "source": "https://github.com/scrya-com/nautica-public",
        "packSchema": "scrya-pack/v1",
        "locales": ["en", "ja", "ko"],
        "plugins": entries,
    }

    if args.build:
        REGISTRY_INDEX.write_text(json.dumps(compiled, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    elif not REGISTRY_INDEX.exists():
        errors.append(f"Missing {REGISTRY_INDEX}; run tools/validate_registry.py --build")
    else:
        existing = json.loads(REGISTRY_INDEX.read_text(encoding="utf-8"))
        if existing.get("plugins") != entries:
            errors.append(f"{REGISTRY_INDEX} is out of date with registry/plugins/*/*.json; run --build")

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1
    print(f"OK: validated {len(manifests_by_id)} plugin bundles and {len(entries)} registry entries.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
