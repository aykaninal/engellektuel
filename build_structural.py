"""Package the isolated axe-core HTML structure checker and its notices."""
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil


def build_structural(base, dist):
    source = Path(base) / 'site'
    vendor = source / 'structural-vendor'
    dist = Path(dist)
    messages = json.dumps(json.loads((vendor / 'rules.json').read_text()), ensure_ascii=False, separators=(',', ':'))
    scripts = [
        (vendor / 'axe-4.11.4.min.js').read_text(),
        'const ENG_RULE_TEXT = ' + messages + ';',
        (source / 'structural-frame.js').read_text(),
    ]
    scripts = [re.sub(r'</script', r'<\\/script', script, flags=re.I) for script in scripts]
    digests = ['\'sha256-' + base64.b64encode(hashlib.sha256(script.encode()).digest()).decode() + '\'' for script in scripts]
    policy = ("default-src 'none'; script-src " + ' '.join(digests) +
              "; script-src-attr 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'")
    html = ('<!doctype html><html><head><meta charset="utf-8">'
            '<meta http-equiv="Content-Security-Policy" content="' + policy + '">'
            '</head><body>' + ''.join('<script>' + script + '</script>' for script in scripts) + '</body></html>')
    (dist / 'structural-frame.html').write_text(html)
    shutil.copyfile(source / 'structural-audit.js', dist / 'structural-audit.js')
    # Preserve third-party license notices and tell readers where to get the source.
    notice = ('Includes axe-core 4.11.4 from Deque Systems, Inc., and translations of selected rule text.\n'
              'Source: https://github.com/dequelabs/axe-core/tree/v4.11.4\n\n')
    (dist / 'structural-licenses.txt').write_text(notice + (vendor / 'LICENSE-MPL-2.0.txt').read_text() +
                                                 '\n' + (vendor / 'LICENSE-3RD-PARTY.txt').read_text())
