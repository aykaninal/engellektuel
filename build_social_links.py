"""Render the public footer's localized contact links."""
from html import escape

from build_contact import CONTACT_LINKS, ICONS

WHATSAPP_ICON = (
    '<path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.8a8.5 8.5 0 1 1 16.2-4Z"/>'
    '<path d="M8.2 7.3c-.6.2-1 1-1 1.7 0 1.2 1.2 3.1 2.8 4.6 1.5 1.4 3.2 2.2 4.6 2.3.8 0 1.8-.5 2-1.3'
    'l.1-.7-2.4-1.2-1 1c-1.4-.6-2.4-1.5-3.2-2.9l.7-.9-1-2.5Z" fill="currentColor" stroke="none"/>'
)


def footer_social_labels(nav_words):
    """Return the same accessible names for static and runtime-localized footers."""
    return {
        'group': nav_words['navContact'],
        'whatsapp': nav_words['socialWhatsapp'],
        **{network: nav_words['social' + network.capitalize()] for network in ICONS},
    }


def footer_social_links(nav_words):
    """Keep icons decorative and give each link one accessible action name."""
    def svg(path):
        return (f'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" '
                f'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
                f'stroke-linejoin="round">{path}</svg>')

    labels = footer_social_labels(nav_words)
    wa_label = escape(labels["whatsapp"], quote=True)
    links = [
        f'<a class="eg-footer-whatsapp" data-footer-social="whatsapp" href="{escape(CONTACT_LINKS["whatsapp"], quote=True)}" rel="noreferrer" '
        f'aria-label="{wa_label}" title="{wa_label}">{svg(WHATSAPP_ICON)}<span>WhatsApp</span></a>'
    ]
    for network, path in ICONS.items():
        label = escape(labels[network], quote=True)
        href = escape(CONTACT_LINKS[network], quote=True)
        links.append(f'<a class="eg-footer-network" data-footer-social="{network}" href="{href}" rel="noreferrer" '
                     f'aria-label="{label}" title="{label}">{svg(path)}</a>')

    group = escape(labels['group'], quote=True)
    return (f'<div class="eg-footer-channels" data-footer-social-group role="group" aria-label="{group}">'
            + ''.join(links) + '</div>')
