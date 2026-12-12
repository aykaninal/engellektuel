"""Ship the existing installation guide and its downloads on the WordPress origin."""

def pack_visitor_routes(archive, prefix, base, download, languages):
    dist = base / "dist"
    archive.write(base / "wordpress-content/visitor-routes.json", prefix + "visitor-routes.json")
    for filename in ("engellektuel-web.zip", "engellektuel-izin-paneli.zip"):
        source = download / filename
        archive.write(source if source.is_file() else dist / "indir" / filename, prefix + "downloads/" + filename)
    for filename in ("site.css", "kurulum.css", "studio-system.css", "studio-simge.svg", "studio-logo.png", "studio-nav.js", "site.js"):
        archive.write(dist / filename, prefix + "setup/" + filename)
    for lang in languages:
        html = (dist / f"kurulum-{lang}.html").read_text()
        html = html.replace('id="site-language"', 'id="site-language" data-native-setup="true"')
        # The destination finder lives in the local-installation disclosure, below the tabs.
        html = html.replace('class="guide-intro shell" id="izin-paneli"', 'class="guide-intro shell"')
        html = html.replace('<details class="owner-card">', '<details class="owner-card" id="izin-paneli">')
        archive.writestr(prefix + f"setup/{lang}.html", html)
