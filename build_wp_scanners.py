"""Ship the same localized scanner screens and isolated ruleset to WordPress."""
import re


def pack_scanners(archive, prefix, base, languages):
    dist = base / "dist"
    folder = prefix + "scans/"
    assets = ("studio-details.css", "studio-scanner.css", "access-scanner.css", "browser-cookie-ui.css",
              "scan-export.css", "scan-export.js", "scan-report-timing.js", "access-scanner.js",
              "browser-cookie-ui.js", "structural-audit.js", "structural-frame.html", "structural-licenses.txt")
    for asset in assets:
        archive.write(dist / asset, folder + asset)
    for lang in languages:
        for kind, slug in (("access", "erisilebilirlik-tarayici"), ("cookies", "cerez-tarayici")):
            source = (dist / f"{slug}-{lang}.html").read_text()
            start = source.index('<main id="main"')
            end = source.index("</main>", start) + len("</main>")
            screen = source[start:end].replace('id="main"', 'id="eng-public-main"', 1)
            for target, route in (("access", "erisilebilirlik-tarayici"), ("cookies", "cerez-tarayici")):
                screen = screen.replace(f'href="/{route}-{lang}.html"', 'href="{{' + target + '}}"')
            if re.search(r'href="/(cerez|erisilebilirlik)-tarayici-', screen):
                raise ValueError(f"Unlocalized scanner switch in {slug}-{lang}")
            archive.writestr(folder + f"{kind}-{lang}.html", screen)
