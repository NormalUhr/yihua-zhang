#!/usr/bin/env python3
"""Rebuild assets/fonts/noto-serif-sc-headings.woff2.

The Chinese name and headings use Noto Serif SC. A full Chinese font is
several megabytes, so the site ships a file that holds only the characters
those headings use. Run this after you change the Chinese name or a Chinese
heading (a page title or a section title):

    bundle exec jekyll build
    python3 scripts/update-chinese-heading-font.py

The script reads the built Chinese pages in _site/zh/, collects the Chinese
characters of the name and headings, and downloads a font file with exactly
those characters from the Google Fonts API. It needs no extra packages.
"""

import re
import sys
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_site" / "zh"
OUTPUT = ROOT / "assets" / "fonts" / "noto-serif-sc-headings.woff2"

# Must match the font-weight of "Noto Serif SC Headings" in assets/css/site.css.
WEIGHT = 500

# Google Fonts returns WOFF2 only to browsers that support it.
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


# Elements without an end tag, which would otherwise never close.
VOID_ELEMENTS = {"br", "wbr", "img"}


class HeadingText(HTMLParser):
    """Collects the text of <h1>, <h2> and the site name link."""

    def __init__(self):
        super().__init__()
        self.depth = 0
        self.text = []

    def handle_starttag(self, tag, attrs):
        if tag in VOID_ELEMENTS:
            return
        classes = (dict(attrs).get("class") or "").split()
        if self.depth or tag in ("h1", "h2") or "site-name" in classes:
            self.depth += 1

    def handle_endtag(self, tag):
        if self.depth:
            self.depth -= 1

    def handle_data(self, data):
        if self.depth:
            self.text.append(data)


def heading_characters():
    pages = sorted(SITE.rglob("*.html"))
    if not pages:
        sys.exit(f"No pages in {SITE}. Run `bundle exec jekyll build` first.")
    parser = HeadingText()
    for page in pages:
        parser.feed(page.read_text(encoding="utf-8"))
    # Keep Chinese characters and full-width punctuation. Latin text uses Fraunces.
    return "".join(sorted({c for c in "".join(parser.text) if ord(c) >= 0x2E80}))


def download(text):
    query = urllib.parse.urlencode({"family": f"Noto Serif SC:wght@{WEIGHT}", "text": text})
    request = urllib.request.Request(
        f"https://fonts.googleapis.com/css2?{query}", headers={"User-Agent": USER_AGENT}
    )
    css = urllib.request.urlopen(request).read().decode("utf-8")
    match = re.search(r"url\((https://[^)]+)\)", css)
    if not match:
        sys.exit("Google Fonts did not return a font file:\n" + css)
    return urllib.request.urlopen(match.group(1)).read()


def main():
    text = heading_characters()
    OUTPUT.write_bytes(download(text))
    print(f"Wrote {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size} bytes) with: {text}")


if __name__ == "__main__":
    main()
