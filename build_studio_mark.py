"""Render the same localized signature in public headers, footers and setup pages."""
from html import escape


def studio_brand(code, tagline, accessible_label, href, classes="studio-brand"):
    filename = "studio-logo.svg" if code == "tr" else f"studio-logo-{code}.svg"
    return (
        f'<a class="{classes}" href="{escape(href, quote=True)}" '
        f'aria-label="{escape(accessible_label, quote=True)}. {escape(tagline, quote=True)}">'
        f'<img src="/{filename}" alt="Engellektuel" decoding="sync"></a>'
    )
