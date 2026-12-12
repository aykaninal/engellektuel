"""Build the founder's public contact page in each site language."""
from html import escape
import json

from build_brand import brand_header



CONTACT_LINKS = {
    "whatsapp": "https://wa.me/905336803285",
    "linkedin": "https://tr.linkedin.com/in/aykaninal",
    "instagram": "https://www.instagram.com/aykaninal/",
    "youtube": "https://www.youtube.com/@aykaninal",
    "x": "https://x.com/aykaninal",
    "website": "https://www.aykaninal.com.tr/",
}

ICONS = {
    "linkedin": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5v6m4-6v6m0-3c0-3.7 5-4.2 5-.2v3.2"/><circle cx="7.5" cy="7.3" r=".6" fill="currentColor"/>',
    "instagram": '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".7" fill="currentColor"/>',
    "youtube": '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke-width="1"/>',
    "x": '<path d="m4 4 12.5 16H20L7.5 4H4Zm0 16L18.5 4"/>',
}


def contact_path(code):
    return "/iletisim.html" if code == "tr" else f"/iletisim-{code}.html"


def contact_social_links(navigation):
    cards = []
    for name, path in ICONS.items():
        label = escape(navigation["social" + name.capitalize()], quote=True)
        icon = f'<svg aria-hidden="true" viewBox="0 0 24 24">{path}</svg>'
        cards.append(f'<a class="channel-link" href="{escape(CONTACT_LINKS[name], quote=True)}" rel="me noreferrer" aria-label="{label}" title="{label}">{icon}</a>')
    return ''.join(cards)


def build_contact(base, dist):
    from build_site import LANGUAGES, ORIGIN, SLOTS, html_language

    catalog = json.loads((base / "site/contact-locales.json").read_text())
    navigation = json.loads((base / "site/nav-locales.json").read_text())
    template = (base / "site/contact.html").read_text()
    for lang in LANGUAGES:
        if catalog[lang].keys() != catalog["tr"].keys():
            raise ValueError(f"Missing contact translation for {lang}")
        labels = {k: escape(v) for k, v in catalog[lang].items()}
        common = json.loads((base / "site-locales" / f"{lang}.json").read_text())
        owner = json.loads((base / "site/owner-locales.json").read_text())[lang]
        options = []
        for code, name in LANGUAGES.items():
            selected = " selected" if code == lang else ""
            options.append(f'<option value="{code}" data-path="{contact_path(code)}" lang="{html_language(code)}" dir="auto"{selected}>{name}</option>')
        values = {
            **labels, "brandHeader": brand_header(lang, common["brandTagline"], common["home"], f"/{lang}.html"),
            "title": escape(navigation[lang]["navContact"]),
            "access": escape(navigation[lang]["navAccessibility"]), "cookies": escape(navigation[lang]["navCookies"]),
            "code": lang, "htmlLang": html_language(lang),
            "dir": "rtl" if lang in ("ar", "fa") else "ltr",
            "skip": escape(common["skip"]), "mainNav": escape(common["nav"]), "language": escape(common["language"]),
            "home": escape(common["home"]), "ownerNav": escape(owner["ownerNav"]),
            "path": contact_path(lang), "options": "".join(options),
            "socials": contact_social_links(navigation[lang]), "whatsappUrl": CONTACT_LINKS["whatsapp"], "webUrl": CONTACT_LINKS["website"],
            "alternates": "".join(f'<link rel="alternate" hreflang="{html_language(code)}" href="{ORIGIN}{contact_path(code)}">' for code in LANGUAGES),
        }
        (dist / contact_path(lang).lstrip("/")).write_text(SLOTS.sub(lambda m: values[m[1]], template))
