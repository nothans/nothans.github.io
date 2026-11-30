# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Write the latest nothans.com posts into index.html, between the posts markers. Standard library only.

uv run tools/latest_posts.py

nothans.com's feed sends no CORS header, so the page cannot read it in the browser; this runs daily in a GitHub
Action instead. It keeps the page unchanged when the feed cannot be read, so a bad day at the blog never empties
the list.
"""
import email.utils
import html
import pathlib
import re
import urllib.request
import xml.etree.ElementTree as ET

FEED = "https://nothans.com/feed"
COUNT = 5
START, END = "<!-- posts:start -->", "<!-- posts:end -->"
PAGE = pathlib.Path(__file__).resolve().parent.parent / "index.html"


def posts():
    request = urllib.request.Request(FEED, headers={"User-Agent": "nothans.github.io (+https://nothans.github.io)"})
    with urllib.request.urlopen(request, timeout=30) as response:
        root = ET.fromstring(response.read())
    for item in root.iter("item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        date = email.utils.parsedate_to_datetime(item.findtext("pubDate"))
        if title and link.startswith("https://nothans.com/"):
            yield title, link, date


def main():
    try:
        latest = list(posts())[:COUNT]
    except Exception as error:  # noqa: BLE001  network or feed trouble: keep what is there
        print(f"feed not read ({error}); page unchanged")
        return 0
    if not latest:
        print("feed had no posts; page unchanged")
        return 0
    items = [
        f'      <li><a href="{html.escape(link)}">{html.escape(title)}</a> '
        f'<time datetime="{date:%Y-%m-%d}">{date:%B} {date.day}, {date:%Y}</time></li>'
        for title, link, date in latest
    ]
    block = START + "\n    <ol>\n" + "\n".join(items) + "\n    </ol>\n    " + END
    page = PAGE.read_text(encoding="utf-8")
    pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)
    if not pattern.search(page):
        print("posts markers not found in index.html")
        return 1
    updated = pattern.sub(lambda _: block, page)
    if updated != page:
        PAGE.write_text(updated, encoding="utf-8", newline="\n")
        print(f"index.html updated with {len(items)} posts")
    else:
        print("index.html already current")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
