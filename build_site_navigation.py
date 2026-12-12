"""Shared primary page links for public headers, footers and browser-localized shells."""
from html import escape

from build_contact import contact_path


def primary_navigation_items(code, labels):
    return [
        ("home", f"/{code}.html", labels["navHome"]),
        ("accessibility", f"/erisilebilirlik-{code}.html", labels["navAccessibility"]),
        ("cookies", f"/cerez-izinleri-{code}.html", labels["navCookies"]),
        ("standards", f"/{code}.html#standartlar", labels["navStandards"]),
        ("demo", f"/hizmetleri-dene.html?lang={code}", labels["navDemo"]),
        ("contact", contact_path(code), labels["navContact"]),
    ]


def primary_navigation(code, labels, current="", origin=""):
    links = []
    for key, href, name in primary_navigation_items(code, labels):
        active = ' aria-current="page"' if key == current else ""
        css = ' class="nav-demo"' if key == "demo" else ""
        links.append(f'<a data-nav-page="{key}"{css} href="{escape(origin + href, quote=True)}"{active}>{escape(name)}</a>')
    return "".join(links)
