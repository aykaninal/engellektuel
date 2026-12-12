"""Build the public, localized visitor guide from the widget's own control names and instructions."""
import hashlib
import json
import re
from html import escape
from itertools import groupby



TASK_GROUPS = (
    ("guide-reading", ("size", "font", "line", "align", "spacing", "magnify", "reader")),
    ("guide-colors", ("contrast", "strength", "autoNight", "mono", "saturation", "brightness", "textColor", "headingColor", "backgroundColor", "colorFilter")),
    ("guide-attention", ("mask", "guide", "motion", "images", "mute")),
    ("guide-controls", ("focus", "links", "cursor", "targets", "hoverHighlight", "headingHighlight", "tooltip")),
    ("guide-page", ("speech", "scan")),
)

# Keep these locations aligned with the live widget's Settings tab.
TOOL_SECTIONS = {
    **dict.fromkeys(("contrast", "strength"), ("tabSettings", "colors", "contrastSettings")),
    **dict.fromkeys(("size", "font", "line", "align", "spacing", "magnify", "headingHighlight"), ("tabSettings", "type")),
    **dict.fromkeys(("autoNight", "mono", "saturation", "brightness", "colorFilter"), ("tabSettings", "colors")),
    **dict.fromkeys(("textColor", "headingColor", "backgroundColor"), ("tabSettings", "colors", "customColors")),
    **dict.fromkeys(("reader", "guide", "motion", "mask", "images", "mute", "focus", "links", "cursor",
                     "targets", "hoverHighlight", "tooltip", "speech"), ("tabSettings", "read")),
    "scan": ("tabSettings", "tools"),
}


def menu_guide_data(base, code):
    guide = json.loads((base / "site" / "menu-guide" / f"{code}.json").read_text(encoding="utf-8"))
    widget = json.loads((base / "src" / "locales" / f"{code}.json").read_text(encoding="utf-8"))
    copy = widget["copy"]
    labels = dict(quick=copy["tabProfiles"], settings=copy["tabSettings"],
                  navigation=copy["tabNavigate"], reset=copy["reset"], guide=copy["guideLink"])
    guide["steps"] = [step.format_map(labels) for step in guide["steps"]]
    for key in ("navText", "resetText"):
        guide[key] = guide[key].format_map(labels)
    return guide


def tool_name(widget, key):
    if key in widget["choices"]:
        return widget["choices"][key][0]
    return widget["copy"][key]


def profile_texts(widget):
    rows = list(zip(widget["profiles"], widget["profilePurpose"], widget["profileHelp"], strict=True))
    # The ninth locale entry describes the specialized color-vision control in Settings.
    return rows[:8]


def tool_help(widget, key):
    return widget["copy"]["nightHint"] if key == "autoNight" else widget["toolHelp"][key]


def render_task(widget, anchor, question, keys):
    blocks = []
    for path, items in groupby(keys, key=TOOL_SECTIONS.__getitem__):
        location = " <span aria-hidden=\"true\">/</span> ".join(
            escape(widget["copy"][part]) for part in path
        )
        rows = []
        for key in items:
            options = ""
            if key == "colorFilter":
                options = '<ul class="mg-filters">' + "".join(
                    f"<li>{escape(name)}</li>" for name in widget["choices"][key][2:]
                ) + "</ul>"
            rows.append(
                f'<div><dt id="guide-tool-{key}" tabindex="-1">{escape(tool_name(widget, key))}</dt>'
                f'<dd>{escape(tool_help(widget, key))}{options}</dd></div>'
            )
        blocks.append(f'<p class="mg-path">{location}</p><dl class="mg-tools">{"".join(rows)}</dl>')
    return (f'<section class="mg-task" aria-labelledby="{anchor}"><h3 id="{anchor}" tabindex="-1">'
            f'{escape(question)}</h3>{"".join(blocks)}</section>')


def render_menu_guide(base, code, guide, widget):
    from build_studio import menu_image_size

    if len(guide["steps"]) != 3:
        raise ValueError(f"Expected three opening instructions for {code}")
    tasks = list(zip(TASK_GROUPS, guide["questions"], strict=True))
    sections = [("guide-start", guide["startTitle"]), ("guide-profiles", guide["profilesTitle"])]
    sections.extend((anchor, question) for (anchor, _), question in tasks)
    sections.extend((
        ("guide-navigation", guide["navTitle"]),
        ("guide-reset", guide["resetTitle"]),
    ))
    links = "".join(f'<li><a href="#{anchor}">{escape(label)}</a></li>' for anchor, label in sections)
    index = (f'<nav class="mg-index" aria-labelledby="guide-index"><h2 id="guide-index">'
             f'{escape(guide["contentsLabel"])}</h2><ul>{links}</ul></nav>')
    tool_sections = "".join(render_task(widget, anchor, question, keys)
                            for (anchor, keys), question in tasks)
    profiles = "".join(
        f'<details><summary><span><strong>{escape(name)}</strong>'
        f'<span class="mg-purpose">{escape(purpose)}</span></span></summary><p>{escape(detail)}</p></details>'
        for name, purpose, detail in profile_texts(widget)
    )
    asset = f"engellektuel-menu-{code}.webp"
    width, height = menu_image_size((base / "site" / "brand" / asset).read_bytes())
    image_labels = json.loads((base / "site" / "hero-reference-locales.json").read_text(encoding="utf-8"))
    image_alt = escape(image_labels[code]["artAlt"], quote=True)
    steps = "".join(f"<li>{escape(step)}</li>" for step in guide["steps"])
    labels = {key: escape(value) for key, value in guide.items() if isinstance(value, str)}
    demo_url = f'/hizmetleri-dene.html?lang={escape(code, quote=True)}&amp;view=menu#frame-slot'
    return f"""<main id="main" class="menu-guide" tabindex="-1">
  <header class="mg-hero">
    <div class="mg-hero-copy"><h1>{labels["title"]}</h1><p>{labels["intro"]}</p>
      <a class="mg-open" data-widget-target="menu" aria-haspopup="dialog" href="{demo_url}">{labels["openLabel"]}</a>
    </div>
    <div class="mg-screen"><img src="/studio-media/{asset}" width="{width}" height="{height}" alt="{image_alt}" decoding="async"></div>
  </header>
  <div class="mg-layout">
    {index}
    <div class="mg-content">
      <section class="mg-start" aria-labelledby="guide-start"><h2 id="guide-start" tabindex="-1">{labels["startTitle"]}</h2><ol>{steps}</ol></section>
      <section class="mg-section" aria-labelledby="guide-profiles"><h2 id="guide-profiles" tabindex="-1">{labels["profilesTitle"]}</h2>
        <p>{labels["profilesIntro"]}</p><div class="mg-profiles">{profiles}</div>
      </section>
      <section class="mg-section" aria-labelledby="guide-tasks"><h2 id="guide-tasks" tabindex="-1">{labels["tasksTitle"]}</h2>{tool_sections}</section>
      <section class="mg-section mg-brief" aria-labelledby="guide-navigation"><h2 id="guide-navigation" tabindex="-1">{labels["navTitle"]}</h2><p>{labels["navText"]}</p></section>
      <section class="mg-section mg-brief" aria-labelledby="guide-reset"><h2 id="guide-reset" tabindex="-1">{labels["resetTitle"]}</h2><p>{labels["resetText"]}</p></section>
    </div>
  </div>
</main>"""

def guide_revision(blocks):
    """Identify the editable stock instructions independently of WordPress URLs and theme markup."""
    first = next(i for i,b in enumerate(blocks) if len(b) == 4 and b[3] == "guide-start")
    last = next(i for i,b in enumerate(blocks) if len(b) == 4 and b[3] == "guide-reset") + 2
    parts = []
    for block in blocks[first:last]:
        kind, text = block[:2]
        if kind == "heading":
            prefix = "h" + str(block[2]) + ":" + (block[3] if len(block) > 3 else "")
        elif kind == "steps":
            prefix, text = "ol", " ".join(text)
        elif kind == "paragraph":
            prefix = "p"
        else:
            raise ValueError("Unexpected guide block: " + kind)
        parts.append(prefix + " " + re.sub(r"\s+", " ", text).strip())
    return hashlib.sha256("\n".join(parts).encode("utf-8")).hexdigest()
