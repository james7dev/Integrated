#!/usr/bin/env python3
"""
Build fr.translation.json, sw.translation.json, rw.translation.json from translation.json.
Preserves JSON keys and placeholders like {{count}} and ${...}.
Requires: pip install deep-translator (see project venv or run from CI with network).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from collections import OrderedDict
from pathlib import Path

PLACEHOLDER_RE = re.compile(r"(\{\{[^}]+\}\}|\$\{[^}]+\})")

LANGS = {
    "fr": "French",
    "sw": "Swahili",
    "rw": "Kinyarwanda",
}


def split_segments(s: str) -> list[str]:
    if not s:
        return [""]
    return PLACEHOLDER_RE.split(s)


def collect_unique_texts(en_dict: dict[str, str]) -> list[str]:
    uniq: OrderedDict[str, None] = OrderedDict()
    for v in en_dict.values():
        if not isinstance(v, str):
            continue
        for p in split_segments(v):
            if p is None:
                continue
            if p.startswith("{{") or p.startswith("${"):
                continue
            if p == "":
                continue
            uniq.setdefault(p, None)
    return list(uniq.keys())


def translate_batch_list(translator, strings: list[str], chunk: int, sleep_s: float) -> dict[str, str]:
    out: dict[str, str] = {}
    for i in range(0, len(strings), chunk):
        batch = strings[i : i + chunk]
        translated: list[str] = []
        try:
            translated = list(translator.translate_batch(batch))
        except Exception as e:
            print(f"translate_batch failed ({e}), falling back per string", file=sys.stderr)
            for b in batch:
                translated.append(_translate_one(translator, b))
        if len(translated) != len(batch):
            print("batch length mismatch; padding with per-string", file=sys.stderr)
            translated = []
            for b in batch:
                translated.append(_translate_one(translator, b))
        for src, dst in zip(batch, translated):
            out[src] = dst or src
        time.sleep(sleep_s)
    return out


def _translate_one(translator, text: str, attempts: int = 4) -> str:
    delay = 1.0
    for _ in range(attempts):
        try:
            return translator.translate(text) or text
        except Exception as e:
            print(f"  retry translate: {e!r}", file=sys.stderr)
            time.sleep(delay)
            delay = min(delay * 2, 16.0)
    return text


def _fix_placeholder_spacing(s: str) -> str:
    """Ensure a space after ${{...}} when the next character is a letter (MT strips leading spaces from segments)."""
    return re.sub(r"(\$\{[^}]+\})([A-Za-zÀ-ÿ\u0100-\u024f\u1e00-\u1eff])", r"\1 \2", s)


def apply_segment_map(en_dict: dict[str, str], tmap: dict[str, str]) -> dict[str, str]:
    result: dict[str, str] = {}
    for k, v in en_dict.items():
        if not isinstance(v, str):
            result[k] = v
            continue
        parts = split_segments(v)
        rebuilt: list[str] = []
        for p in parts:
            if p is None:
                continue
            if p.startswith("{{") or p.startswith("${"):
                rebuilt.append(p)
            elif p == "":
                rebuilt.append(p)
            else:
                rebuilt.append(tmap.get(p, p))
        result[k] = _fix_placeholder_spacing("".join(rebuilt))
    return result


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--chunk", type=int, default=45, help="Batch size for translate_batch")
    parser.add_argument("--sleep", type=float, default=0.35, help="Seconds between batches")
    parser.add_argument("--dry-run", action="store_true", help="Only print segment count")
    parser.add_argument(
        "--langs",
        type=str,
        default="fr,sw,rw",
        help="Comma-separated language codes (subset of fr,sw,rw)",
    )
    args = parser.parse_args()

    try:
        from deep_translator import GoogleTranslator
    except ImportError:
        print("Install deep-translator: python3 -m pip install deep-translator", file=sys.stderr)
        sys.exit(1)

    root = Path(__file__).resolve().parents[1]
    src_path = root / "translation.json"
    with open(src_path, encoding="utf-8") as f:
        en: dict[str, str] = json.load(f)

    texts = collect_unique_texts(en)
    print(f"Unique text segments: {len(texts)}", file=sys.stderr)
    if args.dry_run:
        return

    requested = [x.strip().lower() for x in args.langs.split(",") if x.strip()]
    for code in requested:
        if code not in LANGS:
            print(f"Unknown language code: {code} (use fr, sw, rw)", file=sys.stderr)
            sys.exit(1)
        label = LANGS[code]
        print(f"Translating to {label} ({code})...", file=sys.stderr)
        translator = GoogleTranslator(source="en", target=code)
        tmap = translate_batch_list(translator, texts, args.chunk, args.sleep)
        out = apply_segment_map(en, tmap)
        out_path = root / f"{code}.translation.json"
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(out, f, indent=2, ensure_ascii=False)
            f.write("\n")
        print(f"Wrote {out_path}", file=sys.stderr)


if __name__ == "__main__":
    main()
