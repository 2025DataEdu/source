#!/usr/bin/env python3
"""원본 사이트에서 다운로드용 원본 파일을 모두 받아 drive_upload/ 에 같은 폴더 구조로 모은다.
그 안의 `img`, `자료실` 두 폴더를 Google Drive 의 한 폴더에 그대로 끌어다 올리면 된다.

사용: python3 tools/fetch_originals.py
"""
import html, os, re, sys, urllib.request
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.environ.get("ORIGIN_BASE", "https://gmkorea-image-library.vercel.app/")
OUT = os.path.join(ROOT, "drive_upload")

page = open(os.path.join(ROOT, "src", "index.html"), encoding="utf-8").read()
paths = sorted({html.unescape(p) for p in re.findall(r'<a\b[^>]*?\bhref="([^"#][^"]*)"', page)} - {"index.html"})
paths = [p for p in paths if not p.startswith(("http:", "https:"))]

fail = 0
for i, p in enumerate(paths, 1):
    dst = os.path.join(OUT, *p.split("/"))
    if os.path.exists(dst) and os.path.getsize(dst) > 0:
        continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    try:
        with urllib.request.urlopen(BASE + quote(p), timeout=120) as r, open(dst + ".part", "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b:
                    break
                f.write(b)
        os.replace(dst + ".part", dst)
        print("[%d/%d] %s" % (i, len(paths), p))
    except Exception as e:
        fail += 1
        print("실패: %s (%s)" % (p, e), file=sys.stderr)

print("완료: %d개, 실패 %d개 → %s" % (len(paths) - fail, fail, OUT))
sys.exit(1 if fail else 0)
