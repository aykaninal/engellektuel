"""Add the service's own language preferences to public pages and the WP portal."""
import base64
import json
import re


def build_preferences_assets(base, dist, languages):
    words = json.loads((base / "site/first-party-words.json").read_text())
    assert words.keys() == set(languages)
    fields = set("title essential essentialHelp language languageHelp save reject accept close credit saved blocked alwaysActive on off deviceLanguage".split())
    assert all(labels.keys() == fields and all(labels.values()) for labels in words.values())
    script = (base / "site/first-party.js").read_text()
    (dist / "engellektuel-site-prefs.js").write_text(script.replace(
        "/* @servicePrefsWords */ {}", json.dumps(words, ensure_ascii=False, separators=(",", ":"))))
    icon = base64.b64encode((dist / "engellektuel-simge.png").read_bytes()).decode("ascii")
    css = (base / "site/first-party.css").read_text().replace("{{brandIcon}}", "data:image/png;base64," + icon)
    (dist / "engellektuel-site-prefs.css").write_text(css)


def add_preferences_to_pages(dist):
    assets = '<link rel="stylesheet" href="/engellektuel-site-prefs.css">\n<script src="/engellektuel-site-prefs.js"></script>\n'
    for page in dist.glob("*.html"):
        # The isolated auditor frame and the two embed demonstrations host their own UI.
        if page.name in {"structural-frame.html", "ornek.html", "hizmetleri-dene.html"} or page.name.startswith("hizmetleri-dene-"):
            continue
        text = page.read_text()
        if "/engellektuel-site-prefs.js" in text:
            continue
        text, count = re.subn(r"(?=<script\b|</head>)", lambda _: assets, text, count=1, flags=re.I)
        if count != 1:
            raise ValueError("Missing HTML head in " + page.name)
        page.write_text(text)
