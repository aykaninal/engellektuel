"""Render the localized accessibility report for homepage HTML checks."""
from html import escape
import json
from pathlib import Path
import re

BASE = Path(__file__).resolve().parent


def access_scanner_copy(code):
    return json.loads((BASE / 'site' / 'access-scanner-locales' / (code + '.json')).read_text())


def render_access_scanner(code):
    shared = json.loads((BASE / 'site' / 'scanner-locales' / (code + '.json')).read_text())
    labels = access_scanner_copy(code)
    nav = json.loads((BASE / 'site' / 'nav-locales.json').read_text())[code]
    client = {k: shared[k] for k in ('invalid', 'unsupported', 'unreachable', 'limited', 'failed')}
    client.update({k: v for k, v in labels.items() if isinstance(v, str)})
    markup = (BASE / 'site' / 'studio-access-scanner.html').read_text()
    fields = {k: escape(v) for k, v in {**shared, **labels}.items() if isinstance(v, str)}
    fields.update(code=code, navLabel=escape(nav['navAccessibility']),
                  copy=json.dumps(client, ensure_ascii=False).replace('<', r'\u003c'))
    return re.sub(r'{{([A-Za-z]+)}}', lambda m: fields[m[1]], markup)
