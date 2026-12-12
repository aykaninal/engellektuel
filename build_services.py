"""Render localized visitor and site-owner guides for the two web services."""
from html import escape
import json

from build_brand import brand_header
from build_contact import contact_path
from build_site import LANGUAGES, ORIGIN, SLOTS, html_language


SERVICE_PATHS = {
    "accessibility": "erisilebilirlik",
    "cookies": "cerez-izinleri",
}

SERVICE_ICONS = {
    "accessibility": '<circle cx="16" cy="6" r="2.5"/><path d="M5 11q11 5 22 0m-11 2v7m0-2-7 10m7-10 7 10"/>',
    "cookies": '<path d="M28 16a6 6 0 0 1-6-6 6 6 0 0 1-6-6A12 12 0 1 0 28 16Z"/><circle cx="12" cy="13" r="1"/><circle cx="11" cy="21" r="1"/><circle cx="19" cy="22" r="1"/>',
}


def service_path(service, code):
    return f"/{SERVICE_PATHS[service]}-{code}.html"


def build_services(base, dist):
    template = (base / "site/service.html").read_text()
    nav = json.loads((base / "site/nav-locales.json").read_text())
    owner = json.loads((base / "site/owner-locales.json").read_text())
    demo = json.loads((base / "site/demo-locales.json").read_text())
    for code in LANGUAGES:
        common = json.loads((base / f"site-locales/{code}.json").read_text())
        labels = {key: escape(value) for key, value in {**common, **nav[code], **owner[code]}.items()}
        for service in SERVICE_PATHS:
            accessibility = service == "accessibility"
            path = service_path(service, code)
            options = []
            alternates = []
            for lang, name in LANGUAGES.items():
                translation = service_path(service, lang)
                selected = " selected" if lang == code else ""
                options.append(f'<option value="{lang}" lang="{html_language(lang)}" dir="auto" data-path="{translation}"{selected}>{escape(name)}</option>')
                alternates.append(f'<link rel="alternate" hreflang="{html_language(lang)}" href="{ORIGIN}{translation}">')
            use_cases = (
                [("useShopTitle", "useShopText"), ("keyboardQ", "keyboardA"), ("prefsQ", "prefsA")]
                if accessibility else
                [("whyOwnerTitle", "cookieInstructions"), ("useOwnerTitle", "useOwnerText")]
            )
            labels["cookieInstructions"] = escape(demo[code]["hints"]["cookies"])
            articles = "".join(
                f'<article><h3>{labels[title]}</h3><p>{labels[text]}</p></article>'
                for title, text in use_cases
            )
            values = {
                **labels,
                "code": code, "htmlLang": html_language(code), "direction": "rtl" if code in ("ar", "fa") else "ltr",
                "service": service, "path": path, "origin": ORIGIN, "contactPath": contact_path(code),
                "brandHeader": brand_header(code, common["brandTagline"], common["home"], f"/{code}.html"),
                "alternates": "\n  ".join(alternates), "languageOptions": "".join(options),
                "accessPath": service_path("accessibility", code), "cookiePath": service_path("cookies", code),
                "currentAccess": ' aria-current="page"' if accessibility else "",
                "currentCookies": "" if accessibility else ' aria-current="page"',
                "title": labels["navAccessibility" if accessibility else "navCookies"],
                "description": labels["whyRead" if accessibility else "whyOwner"],
                "exampleTitle": labels["useReadTitle" if accessibility else "whyFocusTitle"],
                "exampleText": labels["useReadText" if accessibility else "whyFocus"],
                "demoLabel": labels["accessPreview" if accessibility else "cookiePreview"],
                "demoQuery": f"lang={code}&amp;mode={service}" + ("&amp;view=menu" if accessibility else ""),
                "serviceIcon": SERVICE_ICONS[service], "useCases": articles,
            }
            page = SLOTS.sub(lambda match: values[match[1]], template)
            (dist / path.lstrip("/")).write_text(page)
