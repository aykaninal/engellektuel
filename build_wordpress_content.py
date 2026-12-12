"""Package the optional native WordPress Pages installer with the public site's copy."""
from html.parser import HTMLParser
import json
import re
import subprocess
from build_plugin_zip import PluginZip
from build_wp_scanners import pack_scanners
from build_wp_visitor_routes import pack_visitor_routes
from build_wordpress_demo import pack_wordpress_demo
from build_wp_access_service import package_access_service

from build_access_scan import access_scanner_copy
from build_contact import CONTACT_LINKS
from build_menu_guide import TASK_GROUPS, TOOL_SECTIONS, menu_guide_data, profile_texts, tool_name, tool_help, guide_revision, render_menu_guide
from build_panel_shell import render_panel
from build_studio_cookies import COOKIE_REGULATIONS
from build_studio_details import ACCESS_STANDARDS, reference_signs
from build_site import LANGUAGES, MENU_GUIDE_SLUG, ORIGIN
from build_site_navigation import primary_navigation_items
from build_social_links import footer_social_labels, footer_social_links


class MemberGuide(HTMLParser):
    """Read each translated guide as editable headings, paragraphs and lists."""
    def __init__(self):
        super().__init__()
        self.sections = {}
        self.section = None
        self.tag = None
        self.buffer = []
        self.items = []
        self.code = ""

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section" and attrs.get("id") in LANGUAGES:
            self.section = attrs["id"]
            self.sections.setdefault(self.section, [])
        if self.section and tag in ("p", "li", "h2", "h3"):
            self.tag, self.buffer = tag, []
        if tag == "code" and attrs.get("id") == "php-code":
            self.tag, self.buffer = "sample", []

    def handle_data(self, text):
        if self.tag:
            self.buffer.append(text)

    def handle_endtag(self, tag):
        if self.tag == "sample" and tag == "code":
            self.code = "".join(self.buffer).strip()
            self.tag = None
        elif self.section and self.tag and tag == self.tag:
            value = "".join(self.buffer).strip()
            if tag == "li":
                self.items.append(value)
            elif tag == "p":
                self.sections[self.section].append(["paragraph", value])
            elif self.sections[self.section]:
                self.sections[self.section].append(["heading", value, int(tag[1])])
            self.tag = None
        if self.section and tag == "ol":
            self.sections[self.section].append(["steps", self.items])
            self.items = []
        if tag == "section":
            self.section = None


def page_catalog(base, lang, hub, guide):
    def load(name):
        return json.loads((base / "site" / name).read_text())[lang]

    site = json.loads((base / "site-locales" / f"{lang}.json").read_text())
    nav, owner = load("nav-locales.json"), load("owner-locales.json")
    contact, demo = load("contact-locales.json"), load("demo-locales.json")
    studio = load("studio-locales.json")
    privacy = load("home-privacy-locales.json")
    search = load("seo-locales.json")
    cookie_guide = json.loads((base / "site/cookie-guide" / f"{lang}.json").read_text())
    menu_guide = menu_guide_data(base, lang)
    scanner = json.loads((base / "site/scanner-locales" / f"{lang}.json").read_text())
    t = {**site, **owner, **nav, **hub, **studio, **load("studio-access-locales.json"), **load("studio-cookie-locales.json")}
    demo_url = f"{ORIGIN}/hizmetleri-dene.html?lang={lang}&icon=brand"
    panel_url = f"{ORIGIN}/panel?lang={lang}"
    wp_zip = ORIGIN + "/indir/engellektuel-wordpress.zip"

    def words(key):
        return re.sub(r"</?(?:em|strong)>", "", t[key])

    def paragraph(key):
        return ["paragraph", words(key)]

    def heading(key):
        return ["heading", words(key)]

    def example_blocks(*topics):
        blocks = []
        for topic in topics:
            blocks.extend([["heading", words(topic + "Title"), 3], paragraph(topic + "Text")])
        return blocks

    def button(text, url):
        return ["button", text, url]

    def page(key, slug, title, blocks):
        item = {"title": title, "slug": slug, "blocks": blocks}
        if key in ("home", "demo"):
            item["searchTitle"] = search[key + "Title"]
            item["searchDescription"] = search[key + "Description"]
        if key == "menuGuide":
            item["guideRevision"] = guide_revision(blocks)
        if key == "demo":
            item["interactive"] = {**demo, "iconLabel": hub["installIconLegend"]}
        if key == "contact":
            item["searchDescription"] = contact["intro"]
        if key == "home":
            old_steps = load("previous-onboarding.json")
            item["onboardingUpdates"] = [[before, site[field]] for field, before in old_steps.items()]
            item["deviceLanguage"] = load("first-party-words.json")["deviceLanguage"]
            labels = footer_social_labels(nav)
            item["navigationPattern"] = {
                "label": site["nav"], "footerNav": nav["footerNav"], "skip": site["skip"], "account": owner["ownerNav"], "memberDashboard": owner["memberDashboard"],
                "items": primary_navigation_items(lang, nav),
                "publicFooterChannels": footer_social_links(nav), "articleContents": menu_guide["contentsLabel"],
                "channels": [["button", "WhatsApp", CONTACT_LINKS["whatsapp"]],
                             ["social", [[network, labels[network], CONTACT_LINKS[network]]
                                         for network in ("linkedin", "instagram", "youtube", "x")]]],
            }
        return key, item

    titles = {
        "home": site["home"], "accessibility": nav["navAccessibility"], "cookies": nav["navCookies"],
        "demo": demo["title"], "panel": hub["title"], "members": hub["memberTitle"], "contact": nav["navContact"],
        "cookieGuide": cookie_guide["title"], "menuGuide": menu_guide["title"],
    }

    def jump(key):
        return button(titles[key], "page:" + key)

    scan_site = button(scanner["title"], f"{ORIGIN}/cerez-tarayici-{lang}.html")
    scan_access = button(access_scanner_copy(lang)["title"], f"{ORIGIN}/erisilebilirlik-tarayici-{lang}.html")

    def group(style, *blocks):
        return ["group", list(blocks), "eng-studio-" + style]

    home = [
        ["scanners", lang],
        group("hero",
              group("hero-copy", ["image", "brand", site["brandImage"]],
                    heading("studioHeadline"), paragraph("studioIntro"),
                    group("actions", button(site["demo"], demo_url), button(privacy["heroJump"], "#cerez-ve-riza"))),
              ["hero-art", lang]),
        ["standards", lang],
        heading("studioServiceTitle"),
        group("services",
              group("service", ["heading", titles["accessibility"], 3], paragraph("studioAccessText"),
                    group("actions", jump("accessibility"))),
              group("service", ["heading", titles["cookies"], 3], paragraph("studioCookieText"),
                    group("actions", jump("cookies")))),
        ["privacy", lang],
        group("setup", heading("studioStepsTitle"),
              group("steps", *(group("step", ["heading", words(step + "Title"), 3], paragraph(step + "Text"))
                               for step in ("stepSite", "stepService", "stepInstall"))),
              group("actions", jump("panel"), jump("members"))),
        jump("contact"),
    ]
    access = [
        heading("accessHeadline"), paragraph("accessLead"), heading("useHeading"), *example_blocks("useRead", "useShop"),
        button(site["tryMenu"], demo_url + "&mode=accessibility&view=menu"), jump("menuGuide"),
        scan_access, ["heading", words("accessibleStandardsTitle"), 2, "standartlar"], paragraph("accessibleStandardsIntro"),
    ]
    for key, label, source in ACCESS_STANDARDS:
        access.extend([["heading", label, 3, key], paragraph(key + "StandardText"),
                       ["link", t[key + "StandardLink"], source]])
    access.extend([heading("scopeQ"), paragraph("scopeA"), heading("faqTitle")])
    for topic in ("keyboard", "lang", "prefs", "coverage"):
        access.extend([heading(topic + "Q"), paragraph(topic + "A")])
    access.extend([heading("wpTitle"), ["steps", [words(k) for k in ("wp1", "wp2", "wp3")]],
                   button(t["wpDownload"], wp_zip), heading("oneLine"),
                   ["paragraph", site["embedHelp"].replace("{body}", "</body>")],
                   ["code", f'<script defer src="{ORIGIN}/erisim-dugmesi.js" data-icon="brand"></script>'],
                   paragraph("selfHost"), button(t["downloadWeb"], ORIGIN + "/indir/engellektuel-web.zip"),
                   heading("shareTitle"), paragraph("shareText"), button(site["goSetup"], f"{ORIGIN}/{lang}.html#kurulum"),
                   jump("panel")])
    cookies = [
        heading("cookie_heading"), paragraph("cookie_intro"), heading("cookie_visitor"), paragraph("cookie_visitor_text"),
        button(site["cookiePreview"], demo_url + "&mode=cookies"),
        button(cookie_guide["linkLabel"], "page:cookieGuide"), scan_site,
        heading("cookie_owner"), paragraph("cookie_id_a"),
        ["heading", words("cookie_laws_title"), 2, "mevzuat"], paragraph("cookie_laws_intro"),
    ]
    for law, source in COOKIE_REGULATIONS.items():
        cookies.extend([["heading", law.upper(), 3, law], paragraph(f"cookie_{law}_text"),
                        ["link", t[f"cookie_{law}_link"], source]])
    cookies += [
        heading("cookie_install"), paragraph("cookie_setup"),
        heading("ownerHeading"), paragraph("ownerLead"), paragraph("ownerInstall"), heading("notice"),
        paragraph("noticeHelp"), paragraph("policyHelp"), heading("gateTitle"), paragraph("gateText"),
        heading("decisions"), paragraph("summaryHint"), jump("panel"), jump("members"),
    ]
    cookie_reading = [["paragraph", cookie_guide["intro"]]]
    for section in cookie_guide["sections"]:
        cookie_reading.append(["heading", section["title"]])
        cookie_reading.extend(["paragraph", text] for text in section["body"])
    cookie_reading.extend([
        ["heading", cookie_guide["stepsTitle"]], ["steps", cookie_guide["steps"]],
        button(cookie_guide["demoLabel"], f"{ORIGIN}/cerez-izinleri-{lang}.html#cookie-demo-title"),
        button(cookie_guide["setupLabel"], f"{ORIGIN}/kurulum-{lang}.html#kurulum"),
        scan_site,
        ["heading", cookie_guide["sourcesLabel"]],
    ])
    cookie_reading.extend(["link", source["label"], source["url"]] for source in cookie_guide["sources"])
    cookie_reading.append(jump("cookies"))
    widget = json.loads((base / "src/locales" / f"{lang}.json").read_text())
    guide_sections = [("guide-start", menu_guide["startTitle"]), ("guide-profiles", menu_guide["profilesTitle"]),
                      ("guide-tasks", menu_guide["tasksTitle"]), ("guide-navigation", menu_guide["navTitle"]),
                      ("guide-reset", menu_guide["resetTitle"])]
    menu_reading = [
        ["paragraph", menu_guide["intro"]],
        group("guide-try", button(menu_guide["openLabel"], demo_url + "&mode=accessibility&view=menu#frame-slot")),
        ["menu-screen", lang, load("hero-reference-locales.json")["artAlt"]],
        ["heading", menu_guide["contentsLabel"]], ["guide-index", guide_sections],
        ["heading", menu_guide["startTitle"], 2, "guide-start"], ["steps", menu_guide["steps"]],
        ["heading", menu_guide["profilesTitle"], 2, "guide-profiles"], ["paragraph", menu_guide["profilesIntro"]],
    ]
    for name, purpose, detail in profile_texts(widget):
        menu_reading.extend([["heading", name, 3], ["paragraph", purpose], ["paragraph", detail]])
    menu_reading.append(["heading", menu_guide["tasksTitle"], 2, "guide-tasks"])
    for (anchor, keys), question in zip(TASK_GROUPS, menu_guide["questions"], strict=True):
        menu_reading.append(["heading", question, 3, anchor])
        previous = None
        for key in keys:
            path = TOOL_SECTIONS[key]
            if path != previous:
                menu_reading.append(["paragraph", " › ".join(widget["copy"][part] for part in path)])
                previous = path
            menu_reading.extend([["heading", tool_name(widget, key), 4, "guide-tool-" + key],
                                 ["paragraph", tool_help(widget, key)]])
            if key == "colorFilter":
                menu_reading.append(["paragraph", " · ".join(widget["choices"][key][2:])])
    menu_reading.extend([["heading", menu_guide["navTitle"], 2, "guide-navigation"], ["paragraph", menu_guide["navText"]],
                         ["heading", menu_guide["resetTitle"], 2, "guide-reset"], ["paragraph", menu_guide["resetText"]],
                         jump("accessibility")])
    menu_reading.append(["guide-revision", guide_revision(menu_reading)])
    trial = [["paragraph", demo["signupHint"]], button(demo["signup"], panel_url + "&account=register")]
    for mode in ("accessibility", "cookies", "both"):
        trial.extend([["heading", demo[mode]], ["paragraph", demo["hints"][mode].replace("{icon}", demo["icons"]["brand"])],
                      button(site["demo"], demo_url + "&mode=" + mode)])
    trial.extend([["heading", demo["privacy"]], ["paragraph", demo["privacyText"]]])
    portal = [heading("headline"), paragraph("intro"), paragraph("privacy"), button(owner["ownerOpen"], panel_url),
              heading("setupHeading"), paragraph("platformStart"), paragraph("registerHint")]
    for topic in ("builder", "store", "cms", "custom"):
        portal.extend([heading(topic + "Title"), paragraph(topic + "Help")])
    portal.extend([paragraph("platformCheck"), button(t["getSiteCode"], panel_url),
                   heading("ownerLocal"), paragraph("ownerLocalHelp"), button(t["wpDownload"], wp_zip),
                   button(t["ownerDownload"], ORIGIN + "/indir/engellektuel-izin-paneli.zip"),
                   button(t["ownerPrepare"], f"{ORIGIN}/kurulum-{lang}.html#izin-paneli"), jump("members")])
    members = [heading("memberGuide")]
    if lang in guide.sections:
        members.extend(guide.sections[lang])
        sample_title = {"tr": "PHP örneği", "en": "PHP example", "el": "Παράδειγμα PHP", "fr": "Exemple PHP"}
        members.extend([["heading", sample_title.get(lang, "PHP")], ["code", guide.code]])
    else:
        members.extend([paragraph("memberHint"), heading("memberKey"), paragraph("memberKeyHint"), paragraph("memberRelayHint")])
    members.extend([button(hub["memberGuide"], f"{ORIGIN}/uye-baglantisi-{lang}.html"),
                    button(owner["ownerOpen"], panel_url)])
    social = ["social", [[key, nav["social" + key.capitalize()], CONTACT_LINKS[key]]
                         for key in ("linkedin", "instagram", "youtube", "x")]]
    founder = [
        ["row", [
            ["image", "portrait", "Aykan İnal"],
            ["group", [["heading", "Aykan İnal"], ["link", "www.aykaninal.com.tr", CONTACT_LINKS["website"]],
                       ["paragraph", contact["role"]]]],
        ]],
        ["paragraph", contact["intro"]], ["row", [button(contact["message"], CONTACT_LINKS["whatsapp"]), social]],
    ]
    return dict(page(key, slug, titles[key], blocks + ([jump("home")] if key != "home" else []))
                for key, slug, blocks in (
                    ("home", "engellektuel-" + lang, home), ("accessibility", "erisilebilirlik", access),
                    ("cookies", "cerez-izinleri", cookies), ("demo", "deneme", trial), ("panel", "panel", portal),
                    ("members", "uye-rehberi", members), ("contact", "iletisim", founder),
                    ("cookieGuide", "cerez-yonetimi-rehberi", cookie_reading),
                    ("menuGuide", MENU_GUIDE_SLUG, menu_reading)))


def build_wordpress_content(base, download, widget_package=None):
    source = base / "wordpress-content"
    if widget_package is None:
        widget_package = base / "dist/indir/engellektuel-wordpress.zip"
    guide = MemberGuide()
    guide.feed((base / "site/member-guide.html").read_text())
    if not guide.code or not {"tr", "en", "fr", "el"}.issubset(guide.sections) or not all(guide.sections.values()):
        raise ValueError("Cannot read the public member guide")
    script = (base / "central/ui/words.js").read_text().strip()
    hub = json.loads(script.removeprefix("window.HUB_WORDS = ").removesuffix(";"))
    download.mkdir(parents=True, exist_ok=True)
    target = download / "engellektuel-wordpress-icerik.zip"
    prefix = "engellektuel-icerik/"
    with PluginZip(target, "w") as archive:
        pack_visitor_routes(archive, prefix, base, download, LANGUAGES)
        pack_scanners(archive, prefix, base, LANGUAGES)
        pack_wordpress_demo(archive, prefix, base)
        # Ship exactly the same installer implementation as the existing hosted scripts.
        loader = subprocess.check_output(
            ["node", "--input-type=module", "-e", "import {loader} from './central/embed.mjs'; process.stdout.write(loader)"],
            cwd=base,
        )
        archive.writestr(prefix + "demo/embed-loader.js", loader)
        archive.write(source / "menu-guide-legacy.json", prefix + "menu-guide/legacy.json")
        archive.write(base / "site/menu-guide.css", prefix + "menu-guide/guide.css")
        for code in LANGUAGES:
            widget = json.loads((base / "src/locales" / (code + ".json")).read_text())
            guide_html = render_menu_guide(base, code, menu_guide_data(base, code), widget)
            body = guide_html.split('<div class="mg-content">', 1)[1].rsplit("</div>", 2)[0]
            archive.writestr(prefix + "menu-guide/" + code + ".html", '<div class="menu-guide mg-content">' + body + '</div>')

        package_access_service(base, archive, prefix)
        for file in sorted(source.iterdir()):
            if file.suffix in (".php", ".css", ".js"):
                archive.write(file, prefix + file.name)
        for filename in ("engellektuel-site-prefs.css", "engellektuel-site-prefs.js"):
            archive.write(base / "dist" / filename, prefix + filename)
        for filename in ("home-scanners.html", "home-scanners.css", "home-scanners.js", "scan-address.js", "home-standards.html", "home-standards.css",
                         "home-standards-locales.json", "home-privacy.html", "home-privacy.css", "home-privacy-locales.json"):
            archive.write(base / "site" / filename, prefix + filename)
        archive.write(base / "site/hero-reference-locales.json", prefix + "home-hero-art-locales.json")
        for kind in ("html", "css"):
            archive.write(base / "site" / f"hero-reference-art.{kind}", prefix + f"home-hero-art.{kind}")
        archive.write(source / "previous-hero.json", prefix + "previous-hero.json")
        home_words = json.loads((base / "site/home-scanner-locales.json").read_text())
        studio_words = json.loads((base / "site/studio-locales.json").read_text())
        for code in LANGUAGES:
            scanner = json.loads((base / "site/scanner-locales" / f"{code}.json").read_text())
            home_words[code].update({key: scanner[key] for key in ("invalid", "placeholder")})
            home_words[code]["cookieDisclosure"] = scanner["browser"]["disclosure"]
            home_words[code].update({key: studio_words[code][key] for key in ("studioHeadline", "studioIntro")})
            home_words[code]["demo"] = json.loads((base / "site-locales" / f"{code}.json").read_text())["demo"]
        archive.writestr(prefix + "home-scanner-words.json", json.dumps(home_words, ensure_ascii=False))
        portal = prefix + "account/"
        archive.write(widget_package, portal + "engellektuel-wordpress.zip")
        for file in sorted((base / "central/ui").iterdir()):
            if file.name == "panel.html":
                archive.writestr(portal + file.name, render_panel(base, platform_login=False))
            elif file.suffix in (".html", ".js", ".css"):
                archive.write(file, portal + file.name)
        for filename in ("engellektuel-flags.js", "engellektuel-flags.css", "engellektuel-simge.png",
                         "favicon.svg", "engellektuel-rubik-bold.woff"):
            archive.write(base / "dist" / filename, portal + filename)
        for filename in ("site-navigation.css", "footer-social.css"):
            archive.write(base / "site" / filename, portal + filename)
        logo_css = (base / "dist/studio-mark.css").read_text().replace('url("/engellektuel-', 'url("engellektuel-')
        archive.writestr(portal + "studio-mark.css", logo_css)
        for file in sorted((base / "dist").glob("studio-logo*.svg")):
            archive.write(file, portal + file.name)
        for code in LANGUAGES:
            archive.write(base / "src/flags" / f"{code}.png", prefix + f"flags/{code}.png")
        archive.write(base / "src/flags/LICENSE.txt", prefix + "flags/LICENSE.txt")
        labels, taglines = {}, {}
        for code in LANGUAGES:
            taglines[code] = json.loads((base / "site-locales" / f"{code}.json").read_text())["brandTagline"]
            labels[code] = {name: json.loads((base / "site" / directory / f"{code}.json").read_text())["title"]
                            for name, directory in (("cookies", "scanner-locales"), ("access", "access-scanner-locales"))}
        archive.writestr(portal + "service-labels.js", "window.HUB_SCAN_LABELS=" + json.dumps(labels)
                         + ";window.HUB_BRAND_TAGLINES=" + json.dumps(taglines) + ";")
        archive.writestr(prefix + "languages.json", json.dumps(LANGUAGES, ensure_ascii=False))
        for image in ("aykan-inal.webp", "engellektuel-logo.png"):
            archive.write(base / "dist" / image, prefix + "images/" + image)
        for image in ("engellektuel-atolye.webp", "engellektuel-focus-key.webp", "engellektuel-consent-studio.webp", "engellektuel-access-atelier.webp", "wordpress-mark.svg", "w3c-publisher.png"):
            archive.write(base / "site/brand" / image, prefix + "images/" + image)
        for key, icon in reference_signs(base).items():
            ink = "#d5d1ff" if key in ("wcag", "aria", "en") else "#ffceae"
            svg = icon.replace("<svg ", f'<svg xmlns="http://www.w3.org/2000/svg" color="{ink}" fill="none" stroke="currentColor" '
                               'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ', 1)
            archive.writestr(prefix + f"images/reference-{key}.svg", svg)
        for lang in LANGUAGES:
            image = f"engellektuel-menu-{lang}.webp"
            archive.write(base / "site/brand" / image, prefix + "images/" + image)
            catalog = page_catalog(base, lang, hub[lang], guide)
            archive.writestr(prefix + f"content/{lang}.json", json.dumps(catalog, ensure_ascii=False, indent=1))
    return target
