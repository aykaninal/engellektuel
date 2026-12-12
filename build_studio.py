"""Render the public homepage and its localized, explicitly selected editions."""
import json
from html import escape

from build_site import LANGUAGES, ORIGIN, SLOTS, html_language, markup, menu_guide_path, page_metadata
from build_contact import contact_path
from build_site_navigation import primary_navigation
from build_social_links import footer_social_links
from build_studio_mark import studio_brand
from build_studio_details import reference_signs


def menu_image_size(data):
    """Read dimensions from the VP8 key frame in our exported WebP screenshots."""
    if data[:4] != b"RIFF" or data[8:16] != b"WEBPVP8 " or data[23:26] != b"\x9d\x01\x2a":
        raise ValueError("The menu screenshot must be a VP8 WebP image")
    return (int.from_bytes(data[26:28], "little") & 0x3fff,
            int.from_bytes(data[28:30], "little") & 0x3fff)


def build_studio(base, dist):
    template = (base / "site/studio-home.html").read_text()
    scan_template = (base / "site/home-scanners.html").read_text()
    standards_template = (base / "site/home-standards.html").read_text()
    standards_catalog = json.loads((base / "site/home-standards-locales.json").read_text())
    hero_template = (base / "site/hero-reference-art.html").read_text()
    reference_labels = json.loads((base / "site/hero-reference-locales.json").read_text())
    flag_svg = reference_signs(base)["kvkk"].replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
    (dist / "turkiye-bayragi.svg").write_text(flag_svg, encoding="utf-8")
    privacy_template = (base / "site/home-privacy.html").read_text()
    privacy_catalog = json.loads((base / "site/home-privacy-locales.json").read_text())
    scan_catalog = json.loads((base / "site/home-scanner-locales.json").read_text())
    for asset in ("home-scanners.css", "home-scanners.js", "scan-address.js"):
        (dist / asset).write_bytes((base / "site" / asset).read_bytes())
    (dist / "home-standards.css").write_bytes((base / "site/home-standards.css").read_bytes())
    (dist / "home-privacy.css").write_bytes((base / "site/home-privacy.css").read_bytes())
    (dist / "hero-reference-art.css").write_bytes((base / "site/hero-reference-art.css").read_bytes())
    demo_art = "engellektuel-access-atelier.webp"
    (dist / "studio-media").mkdir(exist_ok=True)
    (dist / "studio-media" / demo_art).write_bytes((base / "site/brand" / demo_art).read_bytes())
    key_art = "engellektuel-focus-key.webp"
    (dist / "studio-media" / key_art).write_bytes((base / "site/brand" / key_art).read_bytes())
    privacy_art = "engellektuel-consent-studio.webp"
    (dist / "studio-media" / privacy_art).write_bytes((base / "site/brand" / privacy_art).read_bytes())
    (dist / "w3c-publisher.png").write_bytes((base / "site/brand/w3c-publisher.png").read_bytes())
    (dist / "wordpress-mark.svg").write_bytes((base / "site/brand/wordpress-mark.svg").read_bytes())
    studio = json.loads((base / "site/studio-locales.json").read_text())
    nav = json.loads((base / "site/nav-locales.json").read_text())
    owners = json.loads((base / "site/owner-locales.json").read_text())
    if studio.keys() != LANGUAGES.keys():
        raise ValueError("Studio homepage languages do not match the site")

    alternates = "\n".join(
        f'<link rel="alternate" hreflang="{html_language(lang)}" href="{ORIGIN}/{lang}.html">'
        for lang in LANGUAGES
    ) + f'\n<link rel="alternate" hreflang="x-default" href="{ORIGIN}/">'

    metadata = page_metadata(base)
    website = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "WebSite", "@id": ORIGIN + "/#website", "name": "Engellektuel",
             "url": ORIGIN + "/", "publisher": {"@id": ORIGIN + "/#organization"}},
            {"@type": "Organization", "@id": ORIGIN + "/#organization", "name": "Engellektuel",
             "url": ORIGIN + "/", "logo": ORIGIN + "/studio-logo.png"},
        ],
    }
    site_schema = json.dumps(website, separators=(",", ":"))
    for code in LANGUAGES:
        words = studio[code]
        scanner = json.loads((base / "site" / "scanner-locales" / f"{code}.json").read_text())
        if words.keys() != studio["tr"].keys() or not all(isinstance(v, str) and v.strip() for v in words.values()):
            raise ValueError(f"Incomplete studio homepage text for {code}")
        scan_words = scan_catalog[code]
        scan_values = {
            **scan_words, "invalid": scanner["invalid"], "placeholder": scanner["placeholder"],
            "cookieDisclosure": scanner["browser"]["disclosure"],
            "chooserUrl": "/tarama", "routeField": "", "code": code, "titleTag": "h1",
        }
        scan_entry = SLOTS.sub(lambda field: escape(scan_values[field[1]]), scan_template)
        standards = {
            **standards_catalog[code],
            "w3cMarkUrl": "/w3c-publisher.png",
            "keyArtUrl": f"/studio-media/{key_art}",
            "focusDemoUrl": f"/erisilebilirlik-{code}.html#klavye-ornegi",
            "standardsDetailUrl": f"/erisilebilirlik-{code}.html#standartlar",
        }
        privacy = {
            **privacy_catalog[code],
            "turkeyFlagUrl": "/turkiye-bayragi.svg", "privacyArtUrl": f"/studio-media/{privacy_art}", "wordpressMarkUrl": "/wordpress-mark.svg",
            "lawDetailUrl": f"/cerez-izinleri-{code}.html#mevzuat",
            "wpDownloadUrl": "/indir/engellektuel-wordpress.zip",
            "embedGuideUrl": f"/kurulum-{code}.html#kurulum",
        }
        menu_art = f"engellektuel-menu-{code}.webp"
        menu_bytes = (base / "site/brand" / menu_art).read_bytes()
        menu_width, menu_height = menu_image_size(menu_bytes)
        (dist / "studio-media" / menu_art).write_bytes(menu_bytes)
        reference = {
            **reference_labels[code], "artUrl": f"/studio-media/{menu_art}",
            "artWidth": str(menu_width), "artHeight": str(menu_height),
            **{key + "Url": f"/erisilebilirlik-{code}.html#{key}" for key in ("wcag", "aria", "en")},
            **{key + "Url": f"/cerez-izinleri-{code}.html#{key}" for key in ("kvkk", "gdpr", "lgpd")},
        }
        common = json.loads((base / f"site-locales/{code}.json").read_text())
        values = {key: markup(key, value) for key, value in
                  {**common, **owners[code], **nav[code], **words}.items()}
        menu_guide = json.loads((base / "site/menu-guide" / f"{code}.json").read_text())
        values.update(menuGuidePath=menu_guide_path(code), menuGuideTitle=escape(menu_guide["title"]))
        home = f"/{code}.html"
        options = []
        for language, name in LANGUAGES.items():
            selected = " selected" if code == language else ""
            options.append(
                f'<option value="{language}" lang="{html_language(language)}" dir="auto" '
                f'data-path="/{language}.html"{selected}>{escape(name)}</option>'
            )
        headline, accent = words["studioHeadline"].split("\n")
        values.update({
            "headlineLines": f"<span>{escape(headline)}</span> <em>{escape(accent)}</em>",
            "code": code, "htmlLang": html_language(code),
            "scanEntry": scan_entry,
            "heroReferenceArt": SLOTS.sub(lambda field: escape(reference[field[1]]), hero_template),
            "heroArtPath": reference["artUrl"], "heroArtAlt": escape(reference["artAlt"]),
            "heroArtWidth": reference["artWidth"], "heroArtHeight": reference["artHeight"],
            "homePrivacy": SLOTS.sub(lambda field: escape(privacy[field[1]]), privacy_template),
            "privacyJump": escape(privacy["heroJump"]),
            "homeStandards": SLOTS.sub(lambda field: escape(standards[field[1]]), standards_template),
            "direction": "rtl" if code in ("ar", "fa") else "ltr",
            "languageOptions": "".join(options), "alternateLinks": alternates,
            "homeSeoTitle": escape(metadata[code]["homeTitle"]),
            "homeDescription": escape(metadata[code]["homeDescription"]),
            "siteSchema": site_schema,
            "origin": ORIGIN, "contactPath": contact_path(code),
            "primaryLinks": primary_navigation(code, nav[code], "home"), "footerSocial": footer_social_links(nav[code]),
            "studioBrand": studio_brand(code, common["brandTagline"], common["home"], home),
        })
        for filename in ([f"{code}.html", "index.html"] if code == "tr" else [f"{code}.html"]):
            values["entry"] = "auto" if filename == "index.html" else "explicit"
            values["canonicalUrl"] = ORIGIN + ("/" if filename == "index.html" else home)
            page = SLOTS.sub(lambda match: values[match[1]], template)
            if "{{" in page:
                raise ValueError(f"Unresolved homepage field in {filename}")
            (dist / filename).write_text(page)
