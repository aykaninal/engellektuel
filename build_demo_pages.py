"""Build crawlable, localized entry points to the interactive demo."""
from html import escape

from build_site import LANGUAGES, ORIGIN, SLOTS, html_language
from build_site_navigation import primary_navigation
from build_social_links import footer_social_links


def demo_path(language):
    return f"/hizmetleri-dene-{language}.html" if language else "/hizmetleri-dene.html"


def render_demo_pages(base, dist, catalog, navigation):
    template = (base / "site/demo-services.html").read_text()
    editions = {html_language(code): demo_path(code) for code in LANGUAGES}
    editions["x-default"] = demo_path(None)
    alternates = "\n  ".join(f'<link rel="alternate" hreflang="{code}" href="{ORIGIN}{path}">'
                             for code, path in editions.items())
    for edition in [None, *LANGUAGES]:
        code = edition or "tr"
        words = catalog[code]
        fields = {key: escape(text) for key, text in words.items() if isinstance(text, str)}
        options = []
        for lang, name in LANGUAGES.items():
            selected = " selected" if lang == code else ""
            options.append(f'<option value="{lang}" lang="{html_language(lang)}" dir="auto"{selected}>{escape(name)}</option>')
        fields.update(htmlLang=html_language(code), code=code, edition=edition or "",
                      direction="rtl" if code in ("fa", "ar") else "ltr", origin=ORIGIN,
                      canonical=ORIGIN + demo_path(edition), alternates=alternates, options="".join(options),
                      homeUrl=f"/{code}.html", homeLabel=escape(words["home"] + ". " + words["brandTagline"]),
                      logoUrl="/studio-logo.svg" if code == "tr" else f"/studio-logo-{code}.svg",
                      initialHint=escape(words["hints"]["accessibility"].replace("{icon}", words["icons"]["brand"])),
                      demoNavigation=primary_navigation(code, navigation[code], current="demo"),
                      demoSocial=footer_social_links(navigation[code]))
        (dist / demo_path(edition)[1:]).write_text(SLOTS.sub(lambda m: fields[m[1]], template))
