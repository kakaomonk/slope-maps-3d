"""Reads the official Mount St. Louis Moonstone status page and writes moonstone.json.

Standard library only. If the page cannot be read or no longer looks as expected,
it exits with an error and leaves the last good file alone.
"""
import json, re, sys, urllib.request
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from zoneinfo import ZoneInfo

URL = "https://www.mountstlouis.com/status/"
OUT = Path(__file__).resolve().parent.parent / "moonstone.json"
NIGHT_FROM = 16  # from 4 pm Toronto time, use the night skiing tables


def text(html):
    html = re.sub(r"(?is)<(script|style|svg).*?</\1>", " ", html)
    html = re.sub(r'(?i)<img[^>]*\balt="([^"]*)"[^>]*>', r" \1 ", html)
    return re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", html))).strip()


def parse(html):
    """Return {'day': {'run': {...}, 'lift': {...}, 'park': {...}}, 'night': {...}}."""
    found, part = {"day": {}, "night": {}}, "day"
    for m in re.finditer(r"(?is)<h[1-6][^>]*>(.*?)</h[1-6]>|<table[^>]*>(.*?)</table>", html):
        if m.group(2) is None:
            head = text(m.group(1)).lower()
            if re.fullmatch(r"(day|night)( skiing)?", head):
                part = head.split()[0]
            continue
        rows = [[text(c) for c in re.findall(r"(?is)<t[dh][^>]*>(.*?)</t[dh]>", r)]
                for r in re.findall(r"(?is)<tr[^>]*>(.*?)</tr>", m.group(2))]
        if not rows or len(rows[0]) < 2 or rows[0][1].lower() != "status":
            continue
        kind = rows[0][0].lower()
        if kind not in ("run", "lift", "park"):
            continue
        for cells in rows[1:]:
            state = re.search(r"(?i)\b(open|closed)\b", cells[1]) if len(cells) > 1 else None
            name = re.sub(r"(?i)\s+groomed$", "", cells[0]) if cells else ""
            if name and state:
                found[part].setdefault(kind, {})[name] = int(state.group(1).lower() == "open")
    base = re.search(r"(?i)base depth:?\s*([\d.]+(?:\s*[-–]\s*[\d.]+)?\s*cm)", text(html))
    return found, base.group(1) if base else None


def build(html, now):
    found, base = parse(html)
    local = now.astimezone(ZoneInfo("America/Toronto"))
    use = found["night"] if local.hour >= NIGHT_FROM and len(found["night"].get("run", {})) >= 25 else found["day"]
    runs, lifts, parks = (use.get(k, {}) for k in ("run", "lift", "park"))
    if len(runs) < 25 or len(lifts) < 8:
        raise ValueError(f"page layout changed? found {len(runs)} runs and {len(lifts)} lifts")
    # The map and the resort name a few things differently.
    run_rows = [["Yodler Mountain" if n == "Yodler" else n, s] for n, s in runs.items()]
    lift_rows = [[n, s] for n, s in lifts.items() if not n.startswith("Kinder")]
    lift_rows.append(["Kinder Carpet", int(any(s for n, s in lifts.items() if n.startswith("Kinder")))])
    return {
        "t": now.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "base": base, "src": URL,
        "tot": {"runs": [sum(runs.values()), len(runs)], "lifts": [sum(lifts.values()), len(lifts)]},
        "runs": run_rows + [[n, s] for n, s in parks.items()], "lifts": lift_rows,
    }


if __name__ == "__main__":
    try:
        req = urllib.request.Request(URL, headers={"User-Agent": "slope-maps-3d status updater (personal, hourly)"})
        with urllib.request.urlopen(req, timeout=30) as r:
            page = r.read().decode("utf-8", "replace")
        data = build(page, datetime.now(timezone.utc))
    except Exception as e:
        sys.exit(f"Status not updated: {e}")
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("runs open {}/{}, lifts open {}/{}".format(*data["tot"]["runs"], *data["tot"]["lifts"]))
