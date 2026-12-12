"""Render services, the cookie guide and the founder’s contact page in the site’s languages."""
from html import escape
import json
import re

from build_contact import CONTACT_LINKS, contact_path, contact_social_links
from build_services import SERVICE_PATHS
from build_site import LANGUAGES, MENU_GUIDE_SLUG, ORIGIN, SLOTS, html_language
from build_menu_guide import menu_guide_data, render_menu_guide
from build_site_navigation import primary_navigation
from build_social_links import footer_social_links
from build_studio_mark import studio_brand
from build_studio_cookies import COOKIE_REGULATIONS, render_cookie_page
from build_access_scan import access_scanner_copy, render_access_scanner


DETAIL_PATHS = {
    **SERVICE_PATHS, "contact": "iletisim", "guide": "cerez-yonetimi-rehberi",
    "menu-guide": MENU_GUIDE_SLUG,
    "scanner": "cerez-tarayici", "access-scanner": "erisilebilirlik-tarayici",
}

ACCESS_STANDARDS = (
    ("wcag", "WCAG 2.2", "https://www.w3.org/TR/WCAG22/"),
    ("aria", "WAI-ARIA", "https://www.w3.org/WAI/standards-guidelines/aria/"),
    ("en", "EN 301 549", "https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf"),
)


def reference_signs(base):
    """Reuse the homepage drawings wherever a referenced standard is explained."""
    hero = (base / "site/hero-reference-art.html").read_text(encoding="utf-8")
    signs = dict(re.findall(
        r'<a\b[^>]*\bhref="{{([a-z]+)Url}}"[^>]*>\s*(<svg\b[^>]*>.*?</svg>)',
        hero, re.DOTALL,
    ))
    expected = {key for key, _, _ in ACCESS_STANDARDS} | COOKIE_REGULATIONS.keys()
    missing = expected - signs.keys()
    if missing:
        raise ValueError(f"Missing homepage reference symbols: {sorted(missing)}")
    return signs


def detail_path(section, code):
    return contact_path(code) if section == "contact" else f"/{DETAIL_PATHS[section]}-{code}.html"


def render(template, values):
    return SLOTS.sub(lambda field: values[field[1]], template)


def render_guide(template, guide, values):
    sections = []
    index = []
    for number, section in enumerate(guide["sections"], start=1):
        anchor = f"guide-section-{number}"
        title = escape(section["title"])
        paragraphs = "".join(f"<p>{escape(text)}</p>" for text in section["body"])
        sections.append(f'<section aria-labelledby="{anchor}"><h2 id="{anchor}">{title}</h2>{paragraphs}</section>')
        index.append(f'<li><a href="#{anchor}">{title}</a></li>')
    labels = {key: escape(guide[key]) for key in ("stepsTitle", "sourcesLabel", "demoLabel", "setupLabel")}
    index.extend((
        f'<li><a href="#guide-steps">{labels["stepsTitle"]}</a></li>',
        f'<li><a href="#guide-sources">{labels["sourcesLabel"]}</a></li>',
    ))
    sources = []
    for source in guide["sources"]:
        url = source["url"]
        if not url.startswith(("https://", "http://")):
            raise ValueError(f"Invalid guide source for {values['code']}: {url}")
        sources.append(f'<li><a href="{escape(url, quote=True)}">{escape(source["label"])}</a></li>')
    return render(template, {
        **values, **labels, "guideIndex": "".join(index), "guideSections": "".join(sections),
        "guideSteps": "".join(f"<li>{escape(text)}</li>" for text in guide["steps"]),
        "guideSources": "".join(sources),
    })


def text_sample(labels, demo, widget):
    size = escape(widget["choices"]["size"][0])
    decrease = escape(widget["copy"]["decrease"])
    increase = escape(widget["copy"]["increase"])
    return (
        f'<p id="type-sample">{escape(demo["text"])}</p>'
        f'<div class="studio-proof-controls" role="group" aria-label="{size}">'
        f'<button type="button" id="sample-smaller" aria-label="{size} · {decrease}" disabled>−</button>'
        f'<output id="sample-scale" aria-label="{labels["scale"]}">100%</output>'
        f'<button type="button" id="sample-larger" aria-label="{size} · {increase}">+</button></div>'
    )


def build_studio_details(base, dist):
    signs = reference_signs(base)
    templates = {name: (base / "site" / f"studio-{name}.html").read_text() for name in ("detail", "access", "contact", "guide", "scanner")}
    catalogs = {name: json.loads((base / "site" / f"{name}-locales.json").read_text()) for name in ("owner", "nav", "demo", "contact", "studio-access", "studio-cookie")}
    for asset in ("browser-cookie-ui.js", "browser-cookie-ui.css", "scan-export.js", "scan-export.css", "scan-report-timing.js", "menu-guide.css"):
        (dist / asset).write_bytes((base / "site" / asset).read_bytes())
    for code in LANGUAGES:
        guide = json.loads((base / "site" / "cookie-guide" / f"{code}.json").read_text())
        menu_guide = menu_guide_data(base, code)
        scanner = json.loads((base / "site" / "scanner-locales" / f"{code}.json").read_text())
        access_scan = access_scanner_copy(code)
        common = json.loads((base / f"site-locales/{code}.json").read_text())
        widget = json.loads((base / f"src/locales/{code}.json").read_text())
        nav = catalogs["nav"][code]
        demo = catalogs["demo"][code]
        copy = {**common, **nav, **catalogs["owner"][code], **catalogs["contact"][code], **catalogs["studio-access"][code]}
        labels = {key: escape(value) for key, value in copy.items()}
        public = {
            **labels, "code": code, "htmlLang": html_language(code), "direction": "rtl" if code in ("ar", "fa") else "ltr",
            "footerSocial": footer_social_links(nav),
            "accessPath": detail_path("accessibility", code), "cookiePath": detail_path("cookies", code), "contactPath": detail_path("contact", code),
            "menuGuidePath": detail_path("menu-guide", code), "menuGuideTitle": escape(menu_guide["title"]),
            "guidePath": detail_path("guide", code), "guideLinkLabel": escape(guide["linkLabel"]),
            "scannerPath": detail_path("scanner", code), "scannerTitle": escape(scanner["title"]),
            "accessScannerPath": detail_path("access-scanner", code), "accessScannerTitle": escape(access_scan["title"]),
            "studioBrand": studio_brand(code, common["brandTagline"], common["home"], f"/{code}.html"),
        }
        for section in DETAIL_PATHS:
            options = []
            alternates = []
            for lang, name in LANGUAGES.items():
                target = detail_path(section, lang)
                current = " selected" if lang == code else ""
                options.append(f'<option value="{lang}" lang="{html_language(lang)}" dir="auto" data-path="{target}"{current}>{escape(name)}</option>')
                alternates.append(f'<link rel="alternate" hreflang="{html_language(lang)}" href="{ORIGIN}{target}">')
            alternates.append(f'<link rel="alternate" hreflang="x-default" href="{ORIGIN}{detail_path(section, "tr")}">')
            values = {
                **public, "canonical": ORIGIN + detail_path(section, code),
                "ogType": "article" if section in ("guide", "menu-guide") else "website",
                "shareImage": ORIGIN + ("/aykan-inal.webp" if section == "contact" else "/studio-logo.png"),
                "shareImageAlt": "Aykan İnal" if section == "contact" else labels["brandImage"],
                "alternates": "\n  ".join(alternates), "languageOptions": "".join(options), "section": section, "sectionAssets": "",
                "primaryLinks": primary_navigation(code, nav, section),
            }
            if section == "contact":
                values.update(
                    title=labels["navContact"], socials=contact_social_links(nav),
                    whatsappUrl=escape(CONTACT_LINKS["whatsapp"]), webUrl=escape(CONTACT_LINKS["website"]),
                )
                values["main"] = render(templates["contact"], values)
            elif section == "cookies":
                cookie = catalogs["studio-cookie"][code]
                values.update(
                    title=escape(cookie["cookie_heading"]), description=escape(cookie["cookie_intro"]),
                    demoUrl=f"/hizmetleri-dene.html?lang={code}&amp;mode=cookies",
                    sectionAssets='<link rel="stylesheet" href="/studio-cookies.css"><script defer src="/studio-cookies.js"></script>',
                )
                values["main"] = render_cookie_page(base, code, values, signs)
            elif section == "menu-guide":
                values.update(
                    section="menu-guide-page", title=escape(menu_guide["title"]), description=escape(menu_guide["intro"]),
                    shareImage=f"{ORIGIN}/studio-media/engellektuel-menu-{code}.webp",
                    shareImageAlt=escape(menu_guide["title"]),
                    sectionAssets='<link rel="stylesheet" href="/menu-guide.css">',
                    main=render_menu_guide(base, code, menu_guide, widget),
                )
            elif section == "guide":
                values.update(
                    title=escape(guide["title"]), description=escape(guide["intro"]),
                    sectionAssets='<link rel="stylesheet" href="/studio-cookie-guide.css">',
                )
                values["main"] = render_guide(templates["guide"], guide, values)
            elif section == "scanner":
                radar_keys = ("scanBadge", "pendingTitle", "scanTarget", "scanElapsed", "scanPause", "scanResume", "scanRestart")
                client_keys = ("invalid", "limited", "completed", "partial", "categories", "browser")
                client = json.dumps({key: scanner[key] for key in client_keys}, ensure_ascii=False).replace("<", "\\u003c")
                values.update(
                    title=escape(scanner["title"]), description=escape(scanner["lead"]),
                    sectionAssets=('<link rel="stylesheet" href="/studio-scanner.css"><link rel="stylesheet" href="/access-scanner.css"><link rel="stylesheet" href="/browser-cookie-ui.css">'
                                   '<script defer src="/browser-cookie-ui.js"></script>'),
                )
                values["main"] = render(templates["scanner"], {
                    **values, **{k: escape(v) for k, v in scanner.items() if isinstance(v, str)},
                    **{k: escape(v) for k, v in scanner["browser"].items()},
                    **{k: escape(access_scan[k]) for k in radar_keys}, "scannerCopy": client,
                    "installAction": escape(access_scan["installAction"]),
                })
            elif section == "access-scanner":
                values.update(
                    title=escape(access_scan["title"]), description=escape(access_scan["lead"]),
                    sectionAssets=('<link rel="stylesheet" href="/studio-scanner.css"><link rel="stylesheet" href="/access-scanner.css">'
                                   '<script defer src="/access-scanner.js"></script>'),
                    main=render_access_scanner(code),
                )
            else:
                values.update(
                    title=labels["navAccessibility"], description=labels["accessLead"], proofTitle=labels["sampleTitle"],
                    demoUrl=f"/hizmetleri-dene.html?lang={code}&amp;mode=accessibility&amp;view=menu",
                    colorDemoUrl=f"/hizmetleri-dene.html?lang={code}&amp;mode=accessibility&amp;view=color",
                    proofBody=text_sample(labels, demo, widget),
                    standardCards="".join(
                        f'<article id="{key}" tabindex="-1"><h3>{signs[key]}<bdi dir="ltr">{name}</bdi></h3><p>{labels[key + "StandardText"]}</p>'
                        f'<a class="studio-link" href="{url}">{labels[key + "StandardLink"]}</a></article>'
                        for key, name, url in ACCESS_STANDARDS
                    ),
                )
                values["main"] = render(templates["access"], values)
            if section in ("scanner", "access-scanner"):
                paths = (("scanner", scanner["title"]), ("access-scanner", access_scan["title"]))
                links = []
                for target, label in paths:
                    current = ' aria-current="page"' if section == target else ''
                    links.append(f'<a href="{detail_path(target, code)}"{current}>{escape(label)}</a>')
                switcher = '<div class="scan-switcher">' + ''.join(links) + '</div>'
                values["main"] = values["main"].replace('<header class="scanner-mast">', '<header class="scanner-mast">' + switcher)
                shared_assets = ('<script defer src="/scan-address.js"></script><link rel="stylesheet" href="/scan-export.css"><script defer src="/scan-export.js"></script>'
                                 '<script defer src="/scan-report-timing.js"></script>')
                if section == "access-scanner":
                    shared_assets += '<script defer src="/structural-audit.js"></script>'
                values["sectionAssets"] = shared_assets + values["sectionAssets"]
            page = render(templates["detail"], values)
            if "{{" in page:
                raise ValueError(f"Unresolved template field in {section} ({code})")
            (dist / detail_path(section, code).lstrip("/")).write_text(page)
