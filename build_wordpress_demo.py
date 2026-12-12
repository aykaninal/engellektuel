"""Package the original Osmancık demo as local, translated sample documents."""
from html import escape
import json
import re


def pack_wordpress_demo(archive, prefix, base):
    template = (base / "site/demo-services.html").read_text()
    sample = re.search(r'<template id="sample">\s*(<style>.*?</style>)(.*?)</template>', template, re.S)
    if not sample:
        raise ValueError("Missing demo sample template")
    translations = json.loads((base / "site/demo-locales.json").read_text())
    for lang, words in translations.items():
        body = re.sub(r'(data-sample="([a-zA-Z]+)">)(</)', lambda m: m[1] + escape(words[m[2]]) + m[3], sample[2])
        direction = "rtl" if lang in ("ar", "fa") else "ltr"
        tag = "zh-Hans" if lang == "zh" else lang
        document = (f'<!doctype html><html lang="{tag}" dir="{direction}"><head><meta charset="utf-8">'
                    '<meta name="viewport" content="width=device-width,initial-scale=1">'
                    f'<title>{escape(words["library"])}</title>{sample[1]}</head><body>{body}</body></html>')
        archive.writestr(prefix + f"demo/sample-{lang}.html", document)
    for script in ("erisim-dugmesi.js", "engellektuel-consent.js"):
        archive.write(base / "dist" / script, prefix + "demo/" + script)
