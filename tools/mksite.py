#!/usr/bin/env python3
"""Собрать index.html для GitHub Pages из src/app.html.

Офлайн-файл возит внутри 254 подмножества шрифтов и html2canvas — суммарно
10,8 МБ base64. Сайт использует собственные шрифты и html2canvas из assets/vendor.
Сборка добавляет SRI и CSP с хешами встроенных скриптов, копирует ассеты
и обновляет ту же политику для HTTP-заголовков Worker.

    python3 tools/mksite.py src/app.html index.html
"""
import re
import sys
import base64
import hashlib
import json
import shutil
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
VENDOR = REPO / 'assets/vendor'

# блок встроенных шрифтов начинается этим маркером и тянется до </style>,
# сразу за ним идёт <script src="<uuid>"> с html2canvas
FONT_BLOCK = re.compile(
    r'<style>/\* cyrillic-ext \*/.*?</style>\s*<script src="[0-9a-f-]{36}"></script>',
    re.S,
)

def replacement():
    integrity = 'sha384-' + base64.b64encode(hashlib.sha384((VENDOR / 'html2canvas-1.4.1.min.js').read_bytes()).digest()).decode()
    return '<link rel="stylesheet" href="assets/vendor/fonts.css">\n' + f'<script src="assets/vendor/html2canvas-1.4.1.min.js" integrity="{integrity}" defer></script>'

EXTRA_HEAD = """<meta name="theme-color" content="#0c1422">
<meta name="referrer" content="no-referrer">
<link rel="manifest" href="manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:title" content="ASTRAVA · The Astral Chapter · V5.3.134.71">
<meta property="og:description" content="Твоя вселенная аниме: тиры, календарь, спираль памяти и девять атмосфер.">
<meta property="og:image" content="https://geraltschwarzenegger-svg.github.io/myTierAnime/docs/images/astrava-observatory-banner.webp">
<link rel="preload" as="image" href="assets/art/astrava-celestial-terrace.webp" fetchpriority="high">
"""


def build(app_path: str, out_path: str) -> None:
    src = open(app_path, encoding="utf-8").read()

    out, n = FONT_BLOCK.subn(lambda _: replacement(), src, count=1)
    if n != 1:
        raise SystemExit("не нашёл встроенный блок шрифтов — формат src/app.html изменился")

    out = re.sub(r'<link rel="preconnect"[^>]+>\s*', '', out)
    # Keep portable source/standalone builds embedded, and cache real files on
    # the website. Refuse stale source art instead of silently shipping a mismatch.
    for pattern, name in [
        (r'(const HERO_BLOOM_ART=")data:image/webp;base64,([^"]+)(";)', 'astrava-celestial-terrace.webp'),
        (r'(--garden-image:\s*url\(")data:image/webp;base64,([^"]+)("\))', 'astrava-celestial-palace.webp'),
    ]:
        relative = 'assets/art/' + name
        def local_art(match):
            if base64.b64decode(match[2], validate=True) != (REPO / relative).read_bytes():
                raise ValueError('Embedded art differs from ' + relative)
            return match[1] + relative + match[3]
        out, count = re.subn(pattern, local_art, out, count=1)
        if count != 1:
            raise ValueError('Missing embedded artwork: ' + name)
    reaction_sheets = ['s-tier-1', 's-tier-2', 's-tier-3', 'call-of-the-night',
                       'dress-up-darling', 'angel-next-door', 'jujutsu-kaisen',
                       'cyber-roman', 'cyber-talia']
    for sheet, name in enumerate(reaction_sheets, 1):
        relative = 'assets/reactions/' + name + '.webp'
        pattern = r'(\.cat-sticker\.sheet-' + str(sheet) + r' \{ background-image:url\(")data:image/webp;base64,([^"]+)("\))'
        out, count = re.subn(pattern, local_art, out, count=1)
        if count != 1:
            raise ValueError('Missing sticker atlas: ' + relative)
    # Individual album photos are local files on the site; src/app.html keeps
    # their data URLs so the standalone HTML can still embed the artwork.
    def local_album_photos(match):
        entries = json.loads(match[2])
        for entry in entries.values():
            file = (REPO / entry['file']).resolve()
            if file.parent != (REPO / 'assets/album').resolve() or file.suffix != '.webp' or not file.is_file():
                raise ValueError('Unexpected album photo path')
            entry['src'] = entry['file']
        return match[1] + json.dumps(entries, ensure_ascii=False, separators=(',', ':')) + match[3]
    out = re.sub(r'(<script type="application/json" id="albumOverrides">)(.*?)(</script>)', local_album_photos, out, count=1, flags=re.S)
    out = out.replace('\x00', r'\u0000')
    out = out.replace("<title>", EXTRA_HEAD + "<title>", 1)

    hashes = []
    for attrs, code in re.findall(r'<script\b([^>]*)>(.*?)</script>', out, re.S | re.I):
        if re.search(r'\bsrc\s*=|\btype\s*=\s*["\']application/json', attrs, re.I):
            continue
        hashes.append("'sha256-" + base64.b64encode(hashlib.sha256(code.encode()).digest()).decode() + "'")
    policy = "; ".join([
        "default-src 'self'", "script-src 'self' " + ' '.join(hashes),
        "style-src 'self' 'unsafe-inline'", "img-src 'self' https: data: blob:",
        "font-src 'self' data:", "media-src 'self' blob:", "connect-src 'self' https://api.github.com https://graphql.anilist.co https://shikimori.io",
        "worker-src 'self'",
        "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com"
    ])
    meta = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">\n'
    out = out.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n' + meta, 1)
    (REPO / 'site/src/security-policy.mjs').write_text('// Generated by tools/mksite.py. Rebuild after editing inline scripts.\nexport const WEB_CSP = ' + json.dumps(policy) + ';\n')
    target = Path(out_path).resolve().parent / 'assets/vendor'
    if target != VENDOR:
        shutil.copytree(VENDOR, target, dirs_exist_ok=True)
        covers = REPO / 'assets/covers/library'
        if covers.exists():
            shutil.copytree(covers, target.parent / 'covers/library', dirs_exist_ok=True)
        album = REPO / 'assets/album'
        if album.exists():
            shutil.copytree(album, target.parent / 'album', dirs_exist_ok=True)
        art = REPO / 'assets/art'
        if art.exists():
            shutil.copytree(art, target.parent / 'art', dirs_exist_ok=True)
        reactions = REPO / 'assets/reactions'
        if reactions.exists():
            shutil.copytree(reactions, target.parent / 'reactions', dirs_exist_ok=True)
        audio = REPO / 'assets/audio'
        if audio.exists():
            shutil.copytree(audio, target.parent / 'audio', dirs_exist_ok=True)
        shutil.copy2(REPO / 'assets/astrava-mark.svg', target.parent / 'astrava-mark.svg')
        shutil.copytree(REPO / 'assets/pwa', target.parent / 'pwa', dirs_exist_ok=True)
        for asset in ('manifest.webmanifest', 'sw.js'):
            shutil.copy2(REPO / asset, target.parent.parent / asset)

    open(out_path, "w", encoding="utf-8").write(out)
    before, after = len(src.encode()), len(out.encode())
    print(f"{out_path}: {after/1024:.0f} КБ (исходник {before/1024:.0f} КБ)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    build(sys.argv[1], sys.argv[2])
