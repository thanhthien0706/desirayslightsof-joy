#!/usr/bin/env python3
"""Writes one page per light (html/light/<slug>.html) and the What We Do gallery.

Edit tools/lights.json or tools/light-template.html, then run:
    python3 tools/build_lights.py
"""
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "html"
PAGES = SITE / "light"


def thumb(light):
    """480px copy for cards, or the full photo when there is none."""
    small = f"assets/images/what-we-do/thumbs/{pathlib.Path(light['img']).stem}.webp"
    return small if (SITE / small).exists() else light["img"].lstrip("/")


def card(light, prefix, indent):
    return (f'{indent}<a href="/light/{light["slug"]}"><img src="{prefix}{thumb(light)}" alt="" '
            f'loading="lazy" decoding="async"><span>{html.escape(light["name"])}</span></a>')


def gallery_section(light):
    """Extra photos of one light; nothing when there are none."""
    photos = light.get("photos")
    if not photos:
        return ""
    items = "\n".join(
        f'            <img src="../{p["img"].lstrip("/")}" alt="{html.escape(p["alt"])}" '
        f'width="{p["width"]}" height="{p["height"]}" loading="lazy" decoding="async">' for p in photos)
    return ('      <section class="cd-photos">\n        <div class="container">\n'
            f'          <h2>Photos of <em>{html.escape(light["name"])}&rsquo;s Light</em></h2>\n'
            f'          <div class="cd-photo-grid">\n{items}\n          </div>\n'
            '        </div>\n      </section>\n')


def main():
    lights = json.loads((ROOT / "tools/lights.json").read_text(encoding="utf-8"))
    template = (ROOT / "tools/light-template.html").read_text(encoding="utf-8")

    slugs = [light["slug"] for light in lights]
    if len(set(slugs)) != len(slugs) or not all(re.fullmatch(r"[a-z0-9-]+", s) for s in slugs):
        raise SystemExit("Each slug must be unique and use only a-z, 0-9 and -")
    missing = [light["img"] for light in lights if not (SITE / light["img"].lstrip("/")).is_file()]
    if missing:
        raise SystemExit(f"Photo not found: {', '.join(missing)}")

    PAGES.mkdir(exist_ok=True)
    for old in PAGES.glob("*.html"):
        if old.stem not in slugs:
            old.unlink()

    for i, light in enumerate(lights):
        before, after = lights[i - 1], lights[(i + 1) % len(lights)]
        more = [lights[(i + n) % len(lights)] for n in range(1, min(7, len(lights)))]
        values = {
            "name": html.escape(light["name"]),
            "photos": gallery_section(light),
            # A blank line (\n\n) in a note starts a new paragraph.
            "note": html.escape(light["note"]).replace("\n\n", '</p>\n              <p class="cd-note">'),
            "alt": html.escape(light["alt"]),
            "img": html.escape(light["img"].lstrip("/")),
            "thumb": thumb(light),
            "prev_thumb": thumb(before),
            "next_thumb": thumb(after),
            "prev_slug": before["slug"],
            "prev_name": html.escape(before["name"]),
            "next_slug": after["slug"],
            "next_name": html.escape(after["name"]),
            "more": "\n".join(card(m, "../", " " * 12) for m in more),
        }
        page = re.sub(r"\{\{(\w+)\}\}", lambda m: values[m.group(1)], template)
        (PAGES / f"{light['slug']}.html").write_text(page, encoding="utf-8")

    gallery = SITE / "what_we_do.html"
    cards = "\n".join(card(light, "", " " * 10) for light in lights if not light.get("founder"))
    text, count = re.subn(r"(<!-- LIGHTS:START.*?-->\n).*?(<!-- LIGHTS:END -->)",
                          lambda m: f"{m[1]}{cards}\n{m[2]}", gallery.read_text(encoding="utf-8"), flags=re.S)
    if count != 1:
        raise SystemExit("LIGHTS:START / LIGHTS:END markers not found in what_we_do.html")
    gallery.write_text(text, encoding="utf-8")
    print(f"Built {len(lights)} pages")


if __name__ == "__main__":
    main()
