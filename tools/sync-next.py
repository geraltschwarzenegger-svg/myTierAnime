#!/usr/bin/env python3
"""Include Astral Next sources in the website and the self-contained HTML."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent.parent
addon = root / 'addons/astral-next'
app = root / 'src/app.html'
start = '<!-- ASTRAL NEXT BEGIN -->'
end = '<!-- ASTRAL NEXT END -->'
styles = ('astral-next.css', 'luxury-ui.css', 'fx-ultra.css', 'luxe-stage.css')
scripts = (
    'ambient-audio.js', 'catalog-import.js', 'helix-canvas.js', 'card-motion.js', 'fx-ultra.js',
    'observatory-3d.js', 'booster-3d.js', 'spring-board.js', 'tier-crests.js', 'tier-sculptures-3d.js', 'preview-cinema.js',
    'luxury-ui.js', 'view-transitions.js', 'astral-next.js',
)

def include(names):
    return '\n\n'.join((addon / name).read_text(encoding='utf-8').strip() for name in names)

source = app.read_text(encoding='utf-8')
first = source.index(start)
last = source.index(end, first) + len(end)
# Serve the 17 ink glyphs even in the single-file edition and offline viewer.
ink_font = 'assets/vendor/fonts/shippori-mincho-card-ink.woff2'
embedded_ink = b64encode((root / ink_font).read_bytes()).decode('ascii')
css = include(styles).replace(f'url("{ink_font}")', f'url("data:font/woff2;base64,{embedded_ink}")')
generated = f'{start}\n<style>\n{css}\n</style>\n<script>\n(() => {{\n{include(scripts)}\n}})();\n</script>\n{end}'
app.write_text(source[:first] + generated + source[last:], encoding='utf-8')
print('Astral Next synchronized.')
