#!/usr/bin/env python3
"""Ottimizza le immagini in foto/<categoria>/, genera le miniature in mini/
e aggiorna automaticamente l'oggetto FOTO in foto.js.

Uso:
  python3 scripts/ottimizza_foto.py
  python3 scripts/ottimizza_foto.py --dry-run

Le immagini in foto/ e in mini/ vengono sovrascritte: fai una copia prima.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOTO_DIR = ROOT / "foto"
FOTO_JS = ROOT / "foto.js"
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".svg"}
RASTER_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FULL_WIDTH = 1600
MAX_MINI_WIDTH = 520

try:
    from PIL import Image, ImageOps  # type: ignore

    HAS_PIL = True
except ImportError:
    HAS_PIL = False

HAS_SIPS = shutil.which("sips") is not None


def resize_image(src: Path, dst: Path, max_width: int) -> bool:
    """Scrive dst ridimensionata. Restituisce False se ha solo copiato src."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() == ".svg":
        if src != dst:
            shutil.copy2(src, dst)
        return True

    if HAS_PIL:
        with Image.open(src) as img:
            img = ImageOps.exif_transpose(img)
            w, h = img.size
            if w > max_width:
                new_h = max(1, round(h * (max_width / w)))
                img = img.resize((max_width, new_h), Image.Resampling.LANCZOS)
            save_kwargs = {"optimize": True}
            if dst.suffix.lower() in {".jpg", ".jpeg"}:
                if img.mode in ("RGBA", "P"):
                    img = img.convert("RGB")
                save_kwargs["quality"] = 84
            img.save(dst, **save_kwargs)
        return True

    if HAS_SIPS:
        if src != dst:
            shutil.copy2(src, dst)
        esito = subprocess.run(
            ["sips", "--resampleWidth", str(max_width), str(dst)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
        return esito.returncode == 0

    if src != dst:
        shutil.copy2(src, dst)
    return False


def scan_categories() -> dict[str, list[str]]:
    result: dict[str, list[str]] = {}
    if not FOTO_DIR.exists():
        return result

    for cat_dir in sorted(p for p in FOTO_DIR.iterdir() if p.is_dir() and not p.name.startswith(".")):
        files = sorted(
            f.name
            for f in cat_dir.iterdir()
            if f.is_file() and f.suffix.lower() in IMAGE_EXTS and not f.name.startswith(".")
        )
        if files:
            result[cat_dir.name] = files
    return result


def format_foto_block(mapping: dict[str, list[str]]) -> str:
    lines = ["const FOTO = {"]
    for cat, files in mapping.items():
        key = cat if re.fullmatch(r"[A-Za-z_$][A-Za-z0-9_$]*", cat) else json.dumps(cat)
        lines.append(f"  {key}: [")
        for fname in files:
            lines.append(f"    {json.dumps(fname)},")
        lines.append("  ],")
    lines.append("};")
    return "\n".join(lines)


def update_foto_js(mapping: dict[str, list[str]], dry_run: bool) -> bool:
    if not FOTO_JS.exists():
        print(f"Errore: {FOTO_JS} non trovato.", file=sys.stderr)
        return False

    content = FOTO_JS.read_text(encoding="utf-8")
    pattern = re.compile(r"const\s+FOTO\s*=\s*\{.*?\};", re.DOTALL)
    new_block = format_foto_block(mapping)

    if not pattern.search(content):
        print("Errore: blocco `const FOTO = { ... };` non trovato in foto.js.", file=sys.stderr)
        return False

    updated = pattern.sub(new_block, content, count=1)
    if dry_run:
        print("--- Anteprima blocco FOTO ---")
        print(new_block)
        return True

    FOTO_JS.write_text(updated, encoding="utf-8")
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description="Ottimizza foto e aggiorna foto.js")
    parser.add_argument("--dry-run", action="store_true", help="Mostra cosa verrebbe fatto senza scrivere file")
    args = parser.parse_args()

    mapping = scan_categories()
    if not mapping:
        print("Nessuna immagine trovata in foto/<categoria>/")
        return 0

    backend = "Pillow" if HAS_PIL else ("sips (macOS)" if HAS_SIPS else "copia semplice (installa Pillow per ridimensionare)")
    print(f"Modalità immagini: {backend}")
    if not HAS_PIL and not HAS_SIPS:
        print("Attenzione: nessuna immagine verra' ridimensionata.")

    copie = 0
    for cat, files in mapping.items():
        cat_dir = FOTO_DIR / cat
        mini_dir = cat_dir / "mini"
        for fname in files:
            src = cat_dir / fname
            mini = mini_dir / fname
            if args.dry_run:
                print(f"[dry-run] {cat}/{fname} -> mini/{fname}")
                continue
            if src.suffix.lower() in RASTER_EXTS:
                resize_image(src, src, MAX_FULL_WIDTH)
            if not resize_image(src, mini, MAX_MINI_WIDTH):
                copie += 1

    if not update_foto_js(mapping, args.dry_run):
        return 1

    if not args.dry_run:
        total = sum(len(v) for v in mapping.values())
        print(f"Fatto: {len(mapping)} categorie, {total} immagini aggiornate in foto.js.")
        if copie:
            print(f"Attenzione: miniature copiate a piena risoluzione, non ridimensionate: {copie}.")
            print("Installa Pillow (pip install Pillow) e rilancia lo script.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
