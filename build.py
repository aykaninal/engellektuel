"""Build the self-contained widget and both installable distributions."""
from html import escape
from pathlib import Path
import base64
import json
import re
import shutil
import zipfile

from build_site import LANGUAGES, ORIGIN, build_site, menu_guide_path, page_metadata
from build_search_discovery import build_search_discovery
from build_first_party import build_preferences_assets, add_preferences_to_pages
from build_structural import build_structural
from build_studio import build_studio
from build_studio_details import build_studio_details
from build_wordpress_content import build_wordpress_content
from build_panel_shell import build_panel_shell
from build_demo_pages import render_demo_pages
from build_plugin_zip import PluginZip
from build_site_navigation import primary_navigation_items
from build_member_guides import MEMBER_GUIDES, member_guide_path, render_member_guide
from build_social_links import footer_social_labels

base = Path(__file__).resolve().parent
src = base / "src"
dist = base / "dist"
download = dist / "indir"
download.mkdir(exist_ok=True)
template = (src / "widget.js").read_text()
for name in ("catalog", "effects", "actions", "interface"):
    fragment = (src / (name + ".js")).read_text().rstrip()
    template = template.replace("/* @" + name + " */", fragment)
languages = tuple(LANGUAGES)
flag_dir = src / "flags"
flag_images = {
    lang: "data:image/png;base64," + base64.b64encode((flag_dir / f"{lang}.png").read_bytes()).decode("ascii")
    for lang in languages
}
flag_license = (flag_dir / "LICENSE.txt").read_text()
picker_js = (src / "flag-picker.js").read_text().replace(
    "/* @flagImages */", json.dumps(flag_images, separators=(",", ":"))
)
picker_js = "/*! flag-icons 7.5.0\n" + flag_license + "\n*/\n" + picker_js
picker_css = (src / "flag-picker.css").read_text()
public_flag_js = dist / "engellektuel-flags.js"
public_flag_css = dist / "engellektuel-flags.css"
public_flag_js.write_text("(function () {\n'use strict';\n" + picker_js + "\nwindow.EngFlagPicker = attachEngFlagPicker;\n})();\n")
public_flag_css.write_text(picker_css)
template = template.replace("/* @flagPicker */", picker_js)
locales = {code: json.loads((src / "locales" / f"{code}.json").read_text()) for code in languages}
english = locales["en"]
for code, locale in locales.items():
    assert locale.keys() == english.keys(), f"{code}: widget catalog sections"
    for section in ("copy", "choices", "toolHelp"):
        assert locale[section].keys() == english[section].keys(), f"{code}: {section} keys"
    assert len(locale["profiles"]) == len(english["profiles"]), f"{code}: profile count"
    assert set(locale["toolHelp"]) == (set(english["choices"]) - {"autoNight"}) | {"scan", "speech"}, f"{code}: control explanations"
    assert len(locale["profilePurpose"]) == len(locale["profiles"]), f"{code}: profile purpose count"
    assert len(locale["profileHelp"]) == len(locale["profiles"]), f"{code}: profile description count"
    assert locale["copy"]["navLevel"].count("{level}") == 1, f"{code}: heading level"
    assert locale["copy"]["active"].count("{count}") == 1, f"{code}: settings count"
    for setting, values in locale["choices"].items():
        assert len(values) == len(english["choices"][setting]), f"{code}: choices for {setting}"
    strings = [*locale["copy"].values(), *locale["profiles"], *locale["profilePurpose"], *locale["profileHelp"], *locale["toolHelp"].values()]
    strings.extend(label for values in locale["choices"].values() for label in values)
    assert all(isinstance(label, str) and label.strip() for label in strings), f"{code}: empty label"
template = template.replace("/* @locales */", json.dumps(locales, ensure_ascii=False, separators=(",", ":")))
for name in ("panel", "page"):
    css = (src / (name + ".css")).read_text().replace("/* @flagPickerCss */", picker_css)
    template = template.replace("/* @" + name + "css */", json.dumps(css, ensure_ascii=False))
brand_icon = "data:image/png;base64," + base64.b64encode((dist / "engellektuel-simge.png").read_bytes()).decode("ascii")
launcher_mark = (base / "site/brand/monogram.svg").read_text().replace('<svg ', '<svg aria-hidden="true" focusable="false" ', 1)
template = template.replace("/* @launchermark */", json.dumps(launcher_mark))
template = template.replace("/* @brandicon */", json.dumps(brand_icon))
template = template.replace("/* @guideOrigin */ ''", json.dumps(ORIGIN))
assert not re.search(r"/\* @\w+ \*/", template)
widget = dist / "erisim-dugmesi.js"
widget.write_text(template)
consent = dist / "engellektuel-consent.js"
css_in_literal = picker_css.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
consent_source = (src / "engellektuel-consent.js").read_text()
consent_source = consent_source.replace("/* @flagPicker */", picker_js).replace("/* @flagPickerCss */", css_in_literal)
consent_source = consent_source.replace("/* @brandicon */", json.dumps(brand_icon))
assert not re.search(r"/\* @\w+ \*/", consent_source)
consent.write_text(consent_source)
(dist / "ornek.html").write_bytes((base / "example.html").read_bytes())
demo_copy = json.loads((base / "site/demo-locales.json").read_text())
demo_nav = json.loads((base / "site/nav-locales.json").read_text())
demo_owner = json.loads((base / "site/owner-locales.json").read_text())
assert set(demo_copy) == set(languages)
for lang, labels in demo_copy.items():
    assert labels.keys() == demo_copy["tr"].keys()
    assert set(labels["hints"]) == {"both", "cookies", "accessibility"}
    assert set(labels["icons"]) == {"brand", "person", "eye"}
metadata = page_metadata(base)
for lang, labels in demo_copy.items():
    labels["demoTitle"] = metadata[lang]["demoTitle"]
    labels["demoDescription"] = metadata[lang]["demoDescription"]
    labels["menuGuideTitle"] = json.loads((base / "site/menu-guide" / f"{lang}.json").read_text())["title"]
    labels["menuGuidePath"] = menu_guide_path(lang)
    site_labels = json.loads((base / "site-locales" / f"{lang}.json").read_text())
    labels["brandTagline"] = site_labels["brandTagline"]
    labels["home"] = site_labels["home"]
    labels["nav"] = site_labels["nav"]
    labels["ownerNav"] = demo_owner[lang]["ownerNav"]
    labels["footerNav"] = demo_nav[lang]["footerNav"]
    labels["primaryLinks"] = primary_navigation_items(lang, demo_nav[lang])
    labels["socialLabels"] = footer_social_labels(demo_nav[lang])
render_demo_pages(base, dist, demo_copy, demo_nav)
demo_catalog = json.dumps(demo_copy, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
demo_script = (base / "site/demo-services.js").read_text().replace("/* @demoCopy */ {}", demo_catalog)
demo_tools = {path.name: path.read_text() for path in (widget, consent)}
assert demo_script.count("/* @demoTools */ {}") == 1
(dist / "demo-services.js").write_text(demo_script.replace(
    "/* @demoTools */ {}", json.dumps(demo_tools, ensure_ascii=False, separators=(",", ":"))
))

member_guide = dist / "uye-baglantisi.html"
member_guide.write_text(render_member_guide(base), encoding="utf-8")
for lang in MEMBER_GUIDES:
    (dist / member_guide_path(lang)[1:]).write_text(render_member_guide(base, edition=lang))
offline_member_guide = render_member_guide(base, ORIGIN)
build_site(base, dist)
build_preferences_assets(base, dist, languages)
widget_package = download / "engellektuel-wordpress.zip"
with PluginZip(widget_package, "w") as out:
    for php_file in sorted((base / "wordpress").glob("*.php")):
        out.write(php_file, "erisim-dugmesi/" + php_file.name)
    out.write(widget, "erisim-dugmesi/assets/erisim-dugmesi.js")
    out.writestr("erisim-dugmesi/assets/launcher-mark.svg", launcher_mark.replace("<svg ", '<svg color="#fff" ', 1))
    out.write(dist / "engellektuel-simge.png", "erisim-dugmesi/assets/engellektuel-simge.png")
    out.write(consent, "erisim-dugmesi/assets/engellektuel-consent.js")
    out.write(public_flag_js, "erisim-dugmesi/assets/" + public_flag_js.name)
    out.write(public_flag_css, "erisim-dugmesi/assets/" + public_flag_css.name)
    out.write(base / "wordpress/flags-admin.js", "erisim-dugmesi/assets/flags-admin.js")
    out.write(base / "website-guide.txt", "erisim-dugmesi/KURULUM.txt")
    out.writestr("erisim-dugmesi/uye-baglantisi.html", offline_member_guide)
with zipfile.ZipFile(download / "engellektuel-web.zip", "w", zipfile.ZIP_DEFLATED) as out:
    out.write(widget, "erisim-dugmesi.js")
    out.write(consent, "engellektuel-consent.js")
    out.write(public_flag_js, public_flag_js.name)
    out.write(public_flag_css, public_flag_css.name)
    out.write(base / "example.html", "ornek.html")
    out.write(base / "website-guide.txt", "KURULUM.txt")
    out.writestr("uye-baglantisi.html", offline_member_guide)

standalone = base / "standalone"
with zipfile.ZipFile(download / "engellektuel-izin-paneli.zip", "w", zipfile.ZIP_DEFLATED) as out:
    out.writestr("uye-baglantisi.html", offline_member_guide)
    for filename in ("README.md", "setup.php"):
        out.write(standalone / filename, filename)
    for asset in sorted((standalone / "public").iterdir()):
        if asset.is_file() and asset.suffix in (".php", ".css", ".js"):
            out.write(asset, "public/" + asset.name)
    out.write(consent, "public/engellektuel-consent.js")
    for lang in languages:
        out.write(flag_dir / f"{lang}.png", f"public/flags/{lang}.png")
    out.write(flag_dir / "LICENSE.txt", "public/flags/LICENSE.txt")

for platform in ("wordpress", "web"):
    shutil.copyfile(download / f"engellektuel-{platform}.zip", download / f"erisim-dugmesi-{platform}.zip")

build_studio(base, dist)
build_studio_details(base, dist)
build_structural(base, dist)

add_preferences_to_pages(dist)
build_panel_shell(base, dist)
build_wordpress_content(base, download, widget_package)

build_search_discovery(dist, ORIGIN)
