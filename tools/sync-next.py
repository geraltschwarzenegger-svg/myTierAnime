#!/usr/bin/env python3
"""Include Astral Next sources in the website and the self-contained HTML."""
from pathlib import Path

root = Path(__file__).resolve().parent.parent
addon = root / 'addons/astral-next'
app = root / 'src/app.html'
start = '<!-- ASTRAL NEXT BEGIN -->'
end = '<!-- ASTRAL NEXT END -->'
styles = ('astral-next.css', 'luxury-ui.css', 'fx-ultra.css')
scripts = (
    'ambient-audio.js', 'catalog-import.js', 'helix-canvas.js', 'fx-ultra.js',
    'luxury-ui.js', 'view-transitions.js', 'astral-next.js',
)

def include(names):
    return '\n\n'.join((addon / name).read_text(encoding='utf-8').strip() for name in names)

source = app.read_text(encoding='utf-8')
first = source.index(start)
last = source.index(end, first) + len(end)
generated = f'{start}\n<style>\n{include(styles)}\n</style>\n<script>\n(() => {{\n{include(scripts)}\n}})();\n</script>\n{end}'
app.write_text(source[:first] + generated + source[last:], encoding='utf-8')
print('Astral Next synchronized.')
