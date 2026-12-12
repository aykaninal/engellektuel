"""Build Engellektuel's localized signatures and small two-colour application icon.

The SVG geometry is in site/brand. Run this module after editing either drawing
or a localized slogan. All exported assets are self-contained for use on other
sites, including WordPress. Inkscape is only needed to regenerate the PNGs.
"""
from html import escape
import json
import re
from pathlib import Path
import subprocess

from build_studio_mark import studio_brand

BASE = Path(__file__).resolve().parent
WIDTH, HEIGHT = 307, 61


def brand_header(code, tagline, accessible_label, href):
    return studio_brand(code, tagline, accessible_label, href, classes="eng-brand")


def svg(content, view_box, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view_box}" role="img">\n'
            f'  <title>{escape(title)}</title>\n{content}\n</svg>\n')


def geometry(filename):
    source = (BASE / 'site' / 'brand' / filename).read_text().strip()
    return source.split('>', 1)[1].rsplit('</svg>', 1)[0].strip()


def build_signatures(dist=None):
    if dist is None:
        dist = BASE / 'dist'
    mark, name = geometry('monogram.svg'), geometry('wordmark.svg')
    full_name = svg(name, '0 0 238 43', 'Engellektuel')
    for filename in ('engellektuel-yazi.svg', 'studio-wordmark.svg'):
        (dist / filename).write_text(full_name)

    tile = ('<rect width="80" height="80" rx="18" fill="#3449dc"/>\n'
            f'<g transform="translate(8 5)" color="#fff">{mark}</g>')
    icon = svg(tile, '0 0 80 80', 'Engellektuel')
    for filename in ('studio-simge.svg', 'favicon.svg'):
        (dist / filename).write_text(icon)

    # Keep both clauses of the slogan legible at header size, including Chinese
    # full stops, and let the monogram span the full signature height.
    for locale in sorted((BASE / 'site-locales').glob('*.json')):
        code = locale.stem
        tagline = json.loads(locale.read_text())['brandTagline']
        lines = [line for line in re.split(r'(?<=[.。])\s*', tagline, maxsplit=1) if line]
        double = len(lines) == 2
        height = HEIGHT + (13 if double else 0)
        mark_size = height / HEIGHT
        name_x = 68 + (13 if double else 0)
        width = WIDTH + (13 if double else 0)
        direction = 'rtl' if code in ('ar', 'fa') else 'ltr'
        x = name_x + (236 if direction == 'rtl' else 0)
        font_size = 14.5 if code in ('fa', 'en') or double else 16
        captions = ''.join(f'<tspan x="{x}" y="{56 + i * 15}">{escape(line)}</tspan>'
                           for i, line in enumerate(lines))
        caption = (f'<text xml:lang="{code}" direction="{direction}" font-family="Arial, '
                   f'Noto Sans, sans-serif" font-size="{font_size}" fill="#36445c">{captions}</text>')
        contents = (f'<g transform="scale({mark_size:.4f}) translate(0 -3)" color="#3449dc">{mark}</g>\n'
                    f'<g transform="translate({name_x} 0)">{name}</g>\n{caption}')
        filename = 'studio-logo.svg' if code == 'tr' else f'studio-logo-{code}.svg'
        (dist / filename).write_text(svg(contents, f'0 0 {width} {height + 3}', f'Engellektuel · {tagline}'))

    pngs = [('studio-logo.svg', 'engellektuel-logo.png', 1600),
            ('studio-simge.svg', 'engellektuel-simge.png', 96)]
    for vector, raster, width in pngs:
        subprocess.run(['inkscape', str(dist / vector), f'--export-width={width}',
                        f'--export-filename={dist / raster}'], check=True)
    (dist / 'studio-logo.png').write_bytes((dist / 'engellektuel-logo.png').read_bytes())


if __name__ == '__main__':
    build_signatures()
