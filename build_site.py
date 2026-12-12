"""Render the installation guide in each supported language, including its accessible labels."""
from html import escape
import json
import re

from build_studio_mark import studio_brand
from build_site_navigation import primary_navigation
from build_social_links import footer_social_links


LANGUAGES = {
    "tr": "Türkçe", "en": "English", "de": "Deutsch", "fr": "Français",
    "ru": "Русский", "az": "Azərbaycanca", "tk": "Türkmençe", "el": "Ελληνικά",
    "zh": "简体中文", "ar": "العربية", "fa": "فارسی",
}
ORIGIN = "https://erisim-dugmesi-aykan.aykaninal.chatgpt.site"
MENU_GUIDE_SLUG = "erisilebilirlik-menusu-rehberi"
MESSAGE_KEYS = ("urlError", "shareReady", "copied", "selectCopy", "ownerError")
SLOTS = re.compile(r"{{([A-Za-z][A-Za-z0-9]*)}}")


def site_address_examples(base, code):
    domain = "aykaninal.com.tr"
    words = json.loads((base / "site/scanner-locales" / f"{code}.json").read_text())
    example = words["placeholder"]
    if example.count(domain) != 1:
        raise ValueError(f"Missing example domain in the {code} address placeholder")
    return {
        "domain": example,
        "homepage": example.replace(domain, f"https://{domain}/"),
        "directory": example.replace(domain, f"https://{domain}/engellektuel/"),
        "script": example.replace(domain, f"https://{domain}/erisim-dugmesi.js"),
        "policy": example.replace(domain, f"https://{domain}/cookies"),
    }


def menu_guide_path(code):
    return f"/{MENU_GUIDE_SLUG}-{code}.html"


def html_language(code):
    return "zh-Hans" if code == "zh" else code


def page_metadata(base):
    catalog = json.loads((base / "site/seo-locales.json").read_text())
    fields = {"homeTitle", "homeDescription", "setupTitle", "demoTitle", "demoDescription"}
    if catalog.keys() != LANGUAGES.keys() or any(
        entry.keys() != fields or not all(isinstance(value, str) and value.strip() for value in entry.values())
        for entry in catalog.values()
    ):
        raise ValueError("Incomplete localized page metadata")
    return catalog


def markup(key, text):
    value = escape(text)
    tag = {"slogan": "em", "wp2": "strong", "wp3": "strong"}.get(key)
    if tag:
        if text.count(f"<{tag}>") != 1 or text.count(f"</{tag}>") != 1:
            raise ValueError(f"{key} needs one balanced {tag} element")
        for mark in (f"<{tag}>", f"</{tag}>"):
            value = value.replace(escape(mark), mark)
    if key == "embedHelp":
        if text.count("{body}") != 1:
            raise ValueError("embedHelp requires its {body} placeholder")
        value = value.replace("{body}", '<code dir="ltr">&lt;/body&gt;</code>')
    return value


def build_site(base, dist):
    from build_contact import contact_path

    for asset in ("studio-nav.js", "site-navigation.css", "footer-social.css"):
        (dist / asset).write_bytes((base / "site" / asset).read_bytes())
    source = base / "site-locales"
    keys = set(json.loads((source / "en.json").read_text()))
    owner_copy = json.loads((base / "site/owner-locales.json").read_text())
    owner_keys = set(owner_copy["en"])
    nav_copy = json.loads((base / "site/nav-locales.json").read_text())
    nav_keys = set(nav_copy["en"])
    metadata = page_metadata(base)
    template = (base / "site/home.html").read_text()
    alternates = '\n  '.join(
        f'<link rel="alternate" hreflang="{html_language(code)}" href="{ORIGIN}/kurulum-{code}.html">'
        for code in LANGUAGES
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{ORIGIN}/kurulum-tr.html">'
    for code in LANGUAGES:
        content = json.loads((source / f"{code}.json").read_text())
        if set(content) != keys or any(not isinstance(v, str) or not v.strip() for v in content.values()):
            raise ValueError(f"Site translation is incomplete: {code}")
        owner = owner_copy[code]
        if set(owner) != owner_keys or not all(isinstance(v, str) and v.strip() for v in owner.values()):
            raise ValueError(f"Owner sign-in translation is incomplete: {code}")
        navigation = nav_copy[code]
        if set(navigation) != nav_keys or not all(isinstance(v, str) and v.strip() for v in navigation.values()):
            raise ValueError(f"Navigation translation is incomplete: {code}")
        content.update(owner)
        content.update(navigation)
        client = {key: content[key] for key in MESSAGE_KEYS}
        translated = {key: markup(key, value) for key, value in content.items()}
        options = []
        for lang, name in LANGUAGES.items():
            selected = " selected" if code == lang else ""
            options.append(f'<option value="{lang}" lang="{html_language(lang)}" dir="auto"{selected}>{name}</option>')
        examples = site_address_examples(base, code)
        translated.update(
            scriptExample=escape(examples["script"]), homepageExample=escape(examples["homepage"]),
            directoryExample=escape(examples["directory"]),
            setupTitle=escape(metadata[code]["setupTitle"]),
            htmlLang=html_language(code), code=code, origin=ORIGIN, direction="rtl" if code in ("ar","fa") else "ltr",
            brandHeader=studio_brand(code, content["brandTagline"], content["home"], f"/{code}.html"),
            primaryLinks=primary_navigation(code, navigation), footerSocial=footer_social_links(navigation),
            contactPath=contact_path(code),
            alternateLinks=alternates, languageOptions=''.join(options),
            clientCopy=json.dumps(client, ensure_ascii=False).replace("<", r"\u003c"),
        )
        filename = f"kurulum-{code}.html"
        page = SLOTS.sub(lambda match: translated[match[1]], template)
        if "{{" in page:
            raise ValueError(f"Unresolved template field in {filename}")
        (dist / filename).write_text(page)
