"""Render the hosted and WordPress account panel from the same site navigation."""
from html import escape
import json

from build_site import site_address_examples
from build_site_navigation import primary_navigation, primary_navigation_items
from build_social_links import footer_social_labels, footer_social_links


def render_panel(base, *, platform_login=True):
    nav_catalog = json.loads((base / "site/nav-locales.json").read_text(encoding="utf-8"))
    catalog = {}
    for code, words in nav_catalog.items():
        common = json.loads((base / "site-locales" / (code + ".json")).read_text(encoding="utf-8"))
        examples = site_address_examples(base, code)
        catalog[code] = {
            "examples": {key: examples[key] for key in ("domain", "policy")},
            "menu": common["nav"], "footerNav": words["footerNav"],
            "links": primary_navigation_items(code, words),
            "social": footer_social_labels(words),
        }
    default = nav_catalog["tr"]
    links = primary_navigation("tr", default)
    template = (base / "central/ui/panel.html").read_text(encoding="utf-8")
    fields = {
        "{{platformLogout}}": '<a id="sign-out" class="quiet-link sign-out" target="_top" hidden data-word="signOut"></a>' if platform_login else "",
        "{{platformLogin}}": '<div class="member-legacy"><a id="sign-in" class="quiet-link" target="_top" data-word="legacyLogin"></a></div>' if platform_login else "",
        "{{primaryLinks}}": links,
        "{{domainExample}}": escape(catalog["tr"]["examples"]["domain"], quote=True),
        "{{policyExample}}": escape(catalog["tr"]["examples"]["policy"], quote=True),
        "{{footerNav}}": escape(default["footerNav"], quote=True),
        "{{menuLabel}}": escape(catalog["tr"]["menu"], quote=True),
        "{{footerSocial}}": footer_social_links(default),
        "{{navigationCopy}}": json.dumps(catalog, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c"),
    }
    for slot, content in fields.items():
        template = template.replace(slot, content)
    return template


def build_panel_shell(base, dist):
    target = dist / ".panel" / "panel.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(render_panel(base), encoding="utf-8")
