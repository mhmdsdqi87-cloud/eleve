#!/usr/bin/env python3
"""ÉLÉVÉ build — assembles source chunks into a single self-contained index.html"""
import re, sys, pathlib

SRC = pathlib.Path('/home/z/my-project/scripts/eleve/src')
OUT = pathlib.Path('/home/z/my-project/download/eleve')

order = ['01-head.html', '02-styles-1.css', '03-styles-2.css', '04-shell.html',
         '05-core.js', '06-data.js', '07-engine.js', '08-ui.js',
         '09-pages-shop.js', '10-pages-cart.js', '11-pages-content.js',
         '12-pages-account.js', '13-pages-admin.js', '14-pages-admin2.js', '15-main.js']

parts = []
for name in order:
    p = SRC / name
    if not p.exists():
        sys.exit(f'MISSING SOURCE: {name}')
    parts.append(p.read_text(encoding='utf-8'))

html = '\n'.join(parts)

# sanity checks
checks = {
    'script_open_count': html.count('<script>'),
    'script_close_count': html.count('</script>'),
    'style_open': html.count('<style>'),
    'style_close': html.count('</style>'),
}
assert checks['script_close_count'] == 1, f"script close != 1: {checks}"
assert checks['script_close_count'] == 1, f"script close != 1: {checks}"
assert checks['style_open'] == 1 and checks['style_close'] == 1, f"style tags: {checks}"

OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'index.html').write_text(html, encoding='utf-8')

size = (OUT / 'index.html').stat().st_size
print(f'BUILT {OUT / "index.html"} — {size/1024:.1f} KB')

# leftover-placeholder scan (in JS strings we never ship)
leftovers = []
for pat in ['TODO', 'FIXME', 'undefined placeholder', 'XXX']:
    for m in re.finditer(re.escape(pat), html):
        ctx = html[max(0, m.start()-40):m.start()+40].replace('\n', ' ')
        if pat == 'XXX' or pat == 'TODO':
            leftovers.append(f'{pat}: …{ctx}…')
if leftovers:
    print('PLACEHOLDER SCAN:')
    for l in leftovers[:10]:
        print('  ', l)
print('OK')
