"""Keep the WordPress service page in sync with the public, localized experience."""
import json
import re
from build_site import LANGUAGES


def package_access_service(base, archive, prefix):
    dist = base / "dist"
    old = json.loads((base / "wordpress-content/previous-access-language.json").read_text())
    previous = json.loads((base / "wordpress-content/previous-access-copy.json").read_text())
    upgrades = {}
    language_answers = {}
    for lang in LANGUAGES:
        current = json.loads((base / "site-locales" / f"{lang}.json").read_text())
        language_answers[lang] = [old[lang], current["langA"]]
        upgrades[lang] = {
            key: [previous[lang][key], re.sub(r"</?(?:em|strong)>", "", current[key])]
            for key in ("wp3", "shareText")
        }
        upgrades[lang]["artAlt"] = previous[lang]["artAlt"]
        page = (dist / f"erisilebilirlik-{lang}.html").read_text()
        start = '<main id="main" tabindex="-1">'
        if page.count(start) != 1 or page.count("</main>") != 1:
            raise ValueError(f"Missing accessibility service content for {lang}")
        content = page.split(start, 1)[1].split("</main>", 1)[0]
        archive.writestr(prefix + f"access-service/{lang}.html", content.strip())
    archive.writestr(prefix + "access-service/language-upgrade.json", json.dumps(language_answers, ensure_ascii=False))
    archive.writestr(prefix + "access-service/copy-upgrade.json", json.dumps(upgrades, ensure_ascii=False))
    archive.write(dist / "studio-details.css", prefix + "access-service/service.css")
    archive.write(dist / "studio-media/reading.webp", prefix + "access-service/reading.webp")
