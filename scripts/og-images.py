#!/usr/bin/env python3
"""
Draw the social card (og:image) of every indexable page, one per language.

    python3 scripts/og-images.py

Writes public/og/<page>.<language>.jpg, 1200x630, e.g. public/og/oss.es.jpg
and public/og/services-cloud-cost.de.jpg; the Colombia page gets a Spanish
card only, and each article one per language it is written in. The home page keeps the portrait
card, /og-card.jpg. src/lib/site.ts (ogImagePath) points each page at its
file, and a unit test fails if one is missing.

The words come from the same places the pages take them: the SEO titles in
src/locales/<language>/translation.json and, for the case studies, the
client and service in src/data/timeline.ts. Run it again after changing a
page title. Needs Pillow; uses Inter when the machine has it.
"""

import json
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
LANGUAGES = ["en", "es", "fr", "de"]
W, H = 1200, 630

FONT_DIRS = [Path("/usr/share/fonts/opentype/inter"), Path("/usr/share/fonts/truetype/dejavu")]


def font(weight: str, size: int) -> ImageFont.FreeTypeFont:
    names = {
        "bold": ["Inter-Bold.otf", "DejaVuSans-Bold.ttf"],
        "semibold": ["Inter-SemiBold.otf", "DejaVuSans-Bold.ttf"],
        "regular": ["Inter-Regular.otf", "DejaVuSans.ttf"],
        "mono": ["DejaVuSansMono.ttf"],
    }[weight]
    for directory in FONT_DIRS:
        for name in names:
            if (directory / name).exists():
                return ImageFont.truetype(str(directory / name), size)
    return ImageFont.load_default(size)


def read_ts_list(name: str) -> list[str]:
    source = (ROOT / "src/lib/site.ts").read_text()
    block = re.search(rf"export const {name} = \[(.*?)\]", source, re.S).group(1)
    return re.findall(r"'([^']+)'", block)


def case_study_source(case_id: str) -> dict:
    """The client and title of a case study's entry in the timeline."""
    source = (ROOT / "src/data/timeline.ts").read_text()
    at = source.index(f"caseStudyId: '{case_id}'")
    start = source.rfind("\n      {", 0, at)
    entry = source[start:at]
    title = re.search(r"\n        title: '([^']*)'", entry).group(1)
    client = re.search(r"\n        client: '([^']*)'", entry)
    kind = re.search(r"\n        kind: '([^']*)'", entry)
    return {"title": title, "client": client and client.group(1), "kind": kind and kind.group(1)}


def pages(language: str) -> list[tuple[str, str, str]]:
    """(file stem, kicker, title) for every page that gets its own card."""
    t = json.loads((ROOT / f"src/locales/{language}/translation.json").read_text())
    seo = t["seo"]
    out = [
        ("projects", "", seo["projects"]["title"]),
        ("oss", "", seo["oss"]["title"]),
        ("contact", "", seo["contact"]["title"]),
        ("checklist", "", seo["checklist"]["title"]),
        ("privacy", "", seo["privacy"]["title"]),
        ("blog", t["blog"]["kicker"], t["blog"]["title"]),
    ]
    items = t["services"]["items"]
    for slug, key in SERVICE_KEYS.items():
        item = items[key]
        out.append((f"services-{slug}", item["kicker"], item["title"]))
    for case_id in read_ts_list("CASE_STUDY_IDS"):
        original = case_study_source(case_id)
        copy = t.get("caseStudies", {}).get(case_id, {})
        client_from_title, *service = original["title"].split(" - ")
        client = copy.get("client") or original["client"] or client_from_title
        service_name = copy.get("service") or (" - ".join(service) or original["kind"])
        title = seo["caseStudy"]["title"].replace("{{service}}", service_name).replace("{{client}}", client)
        out.append((f"case-studies-{case_id}", client, title))
    # An article gets a card in each language it is written in, which is
    # each language that has its text in src/locales/<language>/blog/.
    for article in sorted((ROOT / f"src/locales/{language}/blog").glob("*.json")):
        slug = article.stem
        out.append((f"blog-{slug}", "Blog", t["blog"]["posts"][slug]["title"]))
    if language == "es":
        # The Colombia page exists in Spanish only.
        page = t["colombiaPage"]
        out.append(("consultor-software-colombia", page["kicker"], page["title"]))
    return out


def service_keys() -> dict[str, str]:
    source = (ROOT / "src/data/services.ts").read_text()
    return dict(re.findall(r"slug: '([^']+)',\s*key: '([^']+)'", source))


def wrap(draw: ImageDraw.ImageDraw, text: str, face, width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if draw.textlength(candidate, font=face) <= width or not line:
            line = candidate
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def background() -> Image.Image:
    base = Image.new("RGB", (W, H), (5, 8, 20))
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((800, -160, 1260, 300), fill=(70, 55, 130))
    g.ellipse((-200, 430, 300, 830), fill=(60, 30, 60))
    glow = glow.filter(ImageFilter.GaussianBlur(140))
    return Image.blend(base, Image.composite(glow, base, glow.convert("L")), 0.85)


def avatar(size: int) -> Image.Image:
    photo = Image.open(ROOT / "public/me.jpeg").convert("RGB")
    side = min(photo.size)
    left = (photo.width - side) // 2
    photo = photo.crop((left, 0, left + side, side)).resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4, size * 4), fill=255)
    photo.putalpha(mask.resize((size, size), Image.LANCZOS))
    return photo


def draw_card(kicker: str, title: str) -> Image.Image:
    card = background()
    draw = ImageDraw.Draw(card)
    margin = 80

    y = 92
    if kicker:
        face = font("semibold", 26)
        draw.text((margin, y), kicker.upper(), font=face, fill=(147, 197, 253))
        y += 56

    # The biggest size that fits the title in three lines.
    for size in (72, 66, 60, 54, 48):
        face = font("bold", size)
        lines = wrap(draw, title, face, W - 2 * margin)
        if len(lines) <= 3:
            break
    for line in lines:
        draw.text((margin, y), line, font=face, fill=(255, 255, 255))
        y += int(size * 1.18)

    face_size = 72
    picture = avatar(face_size)
    bottom = H - 72 - face_size
    card.paste(picture, (margin, bottom), picture)
    name_x = margin + face_size + 22
    draw.text((name_x, bottom + 6), "Andrés Suárez", font=font("semibold", 30), fill=(255, 255, 255))
    draw.text((name_x, bottom + 44), "andressuarez.dev", font=font("regular", 22), fill=(160, 166, 185))
    return card


SERVICE_KEYS = service_keys()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for language in LANGUAGES:
        for stem, kicker, title in pages(language):
            path = OUT / f"{stem}.{language}.jpg"
            draw_card(kicker, title).save(path, "JPEG", quality=84, optimize=True, progressive=True)
            print(path.relative_to(ROOT), "-", title)


if __name__ == "__main__":
    main()
