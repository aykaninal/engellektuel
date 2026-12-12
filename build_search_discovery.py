"""Publish only the site's public, canonical documents to search engines."""
from html.parser import HTMLParser
from xml.etree import ElementTree as ET


class SearchHead(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = None
        self.noindex = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "link" and "canonical" in attrs.get("rel", "").lower().split():
            self.canonical = attrs.get("href")
        if tag == "meta" and attrs.get("name", "").lower() == "robots":
            directives = attrs.get("content", "").lower().replace(",", " ").split()
            self.noindex |= "noindex" in directives or "none" in directives


def build_search_discovery(dist, origin):
    sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for file in sorted(dist.glob("*.html")):
        head = SearchHead()
        head.feed(file.read_text(encoding="utf-8").split("</head>", 1)[0])
        path = "/" if file.name == "index.html" else "/" + file.name
        if head.canonical == origin + path and not head.noindex:
            ET.SubElement(ET.SubElement(sitemap, "url"), "loc").text = head.canonical

    if not len(sitemap):
        raise ValueError("No public canonical URLs found in the generated pages")
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(dist / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    (dist / "robots.txt").write_text(
        "User-agent: *\nDisallow: /api/\nDisallow: /embed/\n\n"
        f"Sitemap: {origin}/sitemap.xml\n",
        encoding="utf-8",
    )
