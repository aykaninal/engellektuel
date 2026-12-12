"""Publish the localized member-consent guides and retain the combined download."""
import json
import re
from html import escape, unescape
from urllib.parse import urlsplit

from build_site import LANGUAGES, ORIGIN, SLOTS, html_language
from build_site_navigation import primary_navigation
from build_social_links import footer_social_links


MEMBER_GUIDES = {
    "tr": ("Üye hesaplarını çerez tercihlerine bağlama rehberi", "WordPress veya özel sitenizde üyelerin çerez tercihlerini hesaplarıyla eşleştirin. Kurulumu test etmeyi ve üye bağlantısını kapatmayı öğrenin."),
    "en": ("Link member accounts to cookie preferences", "Connect cookie choices to signed-in accounts on a WordPress or custom website. Learn how to set up, test and turn off member linking."),
    "fr": ("Associer les préférences de cookies aux comptes des membres", "Associez les choix de cookies aux comptes connectés sur WordPress ou sur un site sur mesure. Découvrez comment configurer, tester et désactiver cette option."),
    "el": ("Σύνδεση προτιμήσεων cookie με λογαριασμούς μελών", "Συνδέστε τις επιλογές cookie με τους λογαριασμούς των μελών στο WordPress ή στον δικό σας ιστότοπο. Μάθετε πώς να ρυθμίσετε, να δοκιμάσετε και να απενεργοποιήσετε τη σύνδεση."),
    "de": ("Die Cookie-Auswahl einem Mitgliedskonto zuordnen", "Verknüpfen Sie die Cookie-Entscheidungen angemeldeter Mitglieder mit ihrem Konto. Anleitung für WordPress und eigene Websites mit Tests für Mitglieder und Gäste."),
    "ru": ("Связь аккаунта участника с настройками cookie", "Настройте привязку выбора cookie к аккаунту на WordPress или на собственном сайте. Проверьте результат для зарегистрированного участника и гостя."),
    "az": ("Üzv hesabını kuki seçimi ilə əlaqələndirmək", "WordPress və ya öz saytınızda daxil olmuş üzvlərin kuki seçimlərini hesabları ilə əlaqələndirin. Üzv və qonaq üçün nəticəni yoxlayın."),
    "tk": ("Agzanyň hasabyny kuki saýlawy bilen baglanyşdyrmak", "WordPress ýa-da öz saýtyňyzda agzalaryň kuki saýlawlaryny hasaplary bilen baglanyşdyryň. Netijäni agza we myhman hökmünde barlaň."),
    "ar": ("ربط حساب العضو بخيارات ملفات تعريف الارتباط", "اربط خيارات ملفات تعريف الارتباط بحسابات الأعضاء المسجّلين في WordPress أو في موقعك الخاص، ثم تحقّق من النتيجة بحساب عضو وبصفة زائر."),
    "fa": ("پیوند دادن تنظیمات کوکی به حساب کاربر", "انتخاب کوکی را به حساب کاربران واردشده در وردپرس یا سایت اختصاصی خود پیوند دهید و نتیجه را برای یک عضو و یک مهمان بررسی کنید."),
    "zh": ("将 Cookie 选择与会员账户关联", "在 WordPress 或自建网站上，将已登录会员的 Cookie 选择关联到其账户，并分别以会员和访客身份验证记录。"),
}


def member_guide_path(code):
    return f"/uye-baglantisi-{code}.html" if code else "/uye-baglantisi.html"


def localized_chapter(source, edition):
    """Use the selected chapter and its notes beside the shared PHP/HTTP examples."""
    section = re.compile(r'<section(?: lang="[a-z]+")? id="([a-z]+)" aria-labelledby="\1-title">.*?</section>', re.S)
    if set(section.findall(source)) != MEMBER_GUIDES.keys():
        raise ValueError("Member guide chapters do not match the available editions")
    def select_section(match):
        if match[1] != edition:
            return ""
        if edition == "tr":
            return match[0]
        return re.sub(r'<(/?)h([23])\b', lambda m: f'<{m[1]}h{int(m[2])-1}', match[0])
    source = section.sub(select_section, source)
    def select_summary(match):
        if edition == "tr":
            label = match[1].split(" / ", 1)[0]
        else:
            label = re.search(fr'<span lang="{edition}">([^<]+)</span>', match[1])[1]
        return f"<summary>{label}</summary>"
    source = re.sub(r'<summary>(.*?)</summary>', select_summary, source)
    protocol = source.index('<details id="protocol">')
    notes = re.sub(r'<p(?: lang="([a-z]+)")?>.*?</p>',
                   lambda m: m[0] if (m[1] or "tr") == edition else "", source[protocol:], flags=re.S)
    return source[:protocol] + notes


def offline_guide_links(html, service_origin, lang):
    """Point downloadable guides at public WordPress pages, preserving local chapter jumps and API examples."""
    brand = "https://www.engellektuel.com"
    def replace(match):
        url = urlsplit(unescape(match[2]))
        slug = url.path.removeprefix("/").removesuffix(".html")
        if slug in MEMBER_GUIDES:
            dest = f"/?eng_lang={slug}"
        elif slug == "panel":
            dest = f"/?engellektuel_account=1&lang={lang}"
        else:
            code_match = re.fullmatch(r"(.+)-([a-z]{2})", slug)
            code = code_match[2] if code_match and code_match[2] in MEMBER_GUIDES else lang
            stem = code_match[1] if code_match and code_match[2] in MEMBER_GUIDES else slug
            destination = {"hizmetleri-dene": "deneme", "uye-baglantisi": "uye-rehberi",
                           "iletisim": "iletisim", "erisilebilirlik": "erisilebilirlik", "cerez-izinleri": "cerez-izinleri"}.get(stem)
            if not destination:
                return match[0]
            dest = f"/engellektuel-{code}/{destination}/"
        return match[1] + escape(brand + dest + ("#" + url.fragment if url.fragment else ""), quote=True) + '"'
    return re.sub(r'(<(?:a|link)\b[^>]*?\bhref=")(' + re.escape(service_origin) + r'/[^"]*)"', replace, html)


def render_member_guide(base, origin="", edition=None):
    code = edition or "tr"
    site = json.loads((base / f"site-locales/{code}.json").read_text())
    words = json.loads((base / "site/nav-locales.json").read_text())[code]
    owner = json.loads((base / "site/owner-locales.json").read_text())[code]
    title, description = MEMBER_GUIDES[code]
    alternates = {html_language(lang): member_guide_path(lang) for lang in MEMBER_GUIDES}
    alternates["x-default"] = member_guide_path(None)
    chapter_links = []
    for lang in MEMBER_GUIDES:
        href = f"#{lang}" if origin else member_guide_path(lang)
        preference = f' data-engellektuel-language="{lang}"' if not origin else ""
        chapter_links.append(f'<a href="{href}" lang="{html_language(lang)}"{preference}>{escape(LANGUAGES[lang])}</a>')
    fields = {
        **{key: escape(site[key]) for key in ("skip", "nav", "home", "language")},
        "origin": ORIGIN, "code": code, "htmlLang": html_language(code),
        "direction": "rtl" if code in ("ar", "fa") else "ltr", "title": escape(title), "description": escape(description),
        "ownerNav": escape(owner["ownerNav"]), "footerNav": escape(words["footerNav"]), "canonical": ORIGIN + member_guide_path(edition),
        "alternates": "\n".join(f'<link rel="alternate" hreflang="{lang}" href="{ORIGIN}{path}">' for lang, path in alternates.items()),
        "assetBase": escape(origin, quote=True), "primaryLinks": primary_navigation(code, words, origin=origin),
        "chapterLinks": "".join(chapter_links), "footerSocial": footer_social_links(words),
        "logo": "/studio-logo.svg" if code == "tr" else f"/studio-logo-{code}.svg",
        "mastScripts": '<script defer src="/central-ui/header-height.js"></script><script defer src="/studio-nav.js"></script>' if not origin else "",
    }
    source = (base / "site/member-guide.html").read_text()
    if edition:
        source = localized_chapter(source, edition)
    # Chapters in the combined offline guide keep the reading direction of their language.
    source = re.sub(r'<section lang="(ar|fa)"', r'<section lang="\1" dir="rtl"', source)
    html = SLOTS.sub(lambda match: fields[match[1]], source)
    return offline_guide_links(html, origin, code) if origin else html
