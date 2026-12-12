"""Render the cookie service page using the dashboard's own labels for sample records."""
import json
import re
from html import escape

COOKIE_REGULATIONS = {
    "kvkk": "https://www.kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber#page=31",
    "gdpr": "https://eur-lex.europa.eu/eli/reg/2016/679/",
    "lgpd": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
}


def render_cookie_page(base, code, context, signs):
    catalog = json.loads((base / "site/studio-cookie-locales.json").read_text())
    words = catalog[code]
    if words.keys() != catalog["tr"].keys() or not all(isinstance(s, str) and s.strip() for s in words.values()):
        raise ValueError(f"Incomplete cookie service copy for {code}")
    hub_script = (base / "central/ui/words.js").read_text().strip()
    dashboard = json.loads(hub_script.removeprefix("window.HUB_WORDS = ").removesuffix(";"))[code]
    dashboard_keys = (
        "accepted", "rejected", "withdrawn", "custom", "yes", "no", "date", "action",
        "gateText", "memberHint", "installWordPressHint", "installPasteHint", "installOtherTitle",
    )
    values = {
        **context,
        **{key: escape(value) for key, value in words.items()},
        **{key: escape(dashboard[key]) for key in dashboard_keys},
    }
    values["lawCards"] = "".join(
        f'<article id="{law}" tabindex="-1"><h3>{signs[law]}<bdi dir="ltr">{law.upper()}</bdi></h3><p>{values[f"cookie_{law}_text"]}</p>'
        f'<a class="studio-link" href="{source}">{values[f"cookie_{law}_link"]}</a></article>'
        for law, source in COOKIE_REGULATIONS.items()
    )
    values["purposeRows"] = "".join(
        f'<div><dt>{escape(dashboard[key])}</dt><dd data-purpose="{key}"></dd></div>'
        for key in ("functional", "analytics", "performance", "marketing")
    )
    template = (base / "site/studio-cookies.html").read_text()
    page = re.sub(r"{{([A-Za-z0-9_]+)}}", lambda match: values[match[1]], template)
    if "{{" in page:
        raise ValueError(f"Unresolved cookie service field for {code}")
    return page
