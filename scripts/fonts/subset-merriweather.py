#!/usr/bin/env python3
"""Builds the Merriweather files the site serves (app/fonts/).

Why: Google's "latin" Merriweather files are about 100 KB each (upright and
italic), and four fifths of that is kerning data: some 24,000 letter pairs,
most of them for accented letters the site never prints. This splits each
file in two without changing a single letter shape or spacing value:

  core  every character the site uses today, plus all of plain ASCII and the
        usual typographic punctuation. About 53 KB. Loaded on every page.
  rest  everything else that was in Google's file (accented letters and so
        on). Loaded by the browser only on a page that prints one of them.

The two are tied together with unicode-range in app/layout.js, so a character
from "rest" still appears in Merriweather, never in a fallback font. The only
thing lost is kerning between a core letter and a rest letter.

Run after changing CORE_EXTRA below (needs `pip install fonttools brotli`):

    python3 scripts/fonts/subset-merriweather.py

It rewrites app/fonts/*.woff2 and app/fonts/merriweather-ranges.json. Copy the
two range strings it prints into app/layout.js; scripts/check-font-ranges.js
(part of prebuild) fails the build if they do not match.

Sources (scripts/fonts/source/) are the files next/font/google downloaded for
Merriweather, subset "latin", weights 300-900, on 2026-12-28. SIL Open Font
License: modified versions may be redistributed.
"""
import io
import json
import os
from fontTools import subset
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "app", "fonts")

# Plain ASCII, always.
CORE = set(range(0x20, 0x7F))
# Everything beyond ASCII that the site's pages print today and that is in the
# font (found by scanning all 211 built pages on 2026-12-28), plus the usual
# typographic punctuation so ordinary new copy never needs "rest".
CORE_EXTRA = [
    0x00A0,  # no-break space
    0x00A7, 0x00A9, 0x00AE, 0x00B0, 0x00B1, 0x00B2, 0x00B7,  # § © ® ° ± ² ·
    0x00BC, 0x00BD, 0x00BE, 0x00D7,  # ¼ ½ ¾ ×
    0x00A2, 0x00A3, 0x20AC,  # ¢ £ €
    0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026,  # – — ‘ ’ “ ” • …
    0x2032, 0x2033, 0x2122, 0x2193, 0x2212,  # ′ ″ ™ ↓ −
]
CORE.update(CORE_EXTRA)


def ranges(codepoints):
    cps = sorted(codepoints)
    out, start, prev = [], cps[0], cps[0]
    for c in cps[1:] + [None]:
        if c is not None and c == prev + 1:
            prev = c
            continue
        out.append("U+%04X" % start if start == prev else "U+%04X-%04X" % (start, prev))
        if c is not None:
            start = prev = c
    return ", ".join(out)


def cut(src, codepoints, dest):
    opts = subset.Options()
    opts.layout_features = ["*"]   # keep kerning, ligatures, figures: everything
    opts.notdef_outline = True
    opts.name_IDs = ["*"]
    opts.hinting = True
    font = TTFont(src)
    s = subset.Subsetter(opts)
    s.populate(unicodes=sorted(codepoints))
    s.subset(font)
    font.flavor = "woff2"
    buf = io.BytesIO()
    font.save(buf)
    with open(dest, "wb") as f:
        f.write(buf.getvalue())
    return len(buf.getvalue())


def main():
    report = {}
    for style in ("roman", "italic"):
        src = os.path.join(HERE, "source", "merriweather-latin-%s.woff2" % style)
        have = set(TTFont(src).getBestCmap())
        core = CORE & have
        rest = have - core
        report.setdefault("core", ranges(core))
        report.setdefault("rest", ranges(rest))
        assert report["core"] == ranges(core) and report["rest"] == ranges(rest), "upright and italic cover different characters"
        a = cut(src, core, os.path.join(OUT, "merriweather-core-%s.woff2" % style))
        b = cut(src, rest, os.path.join(OUT, "merriweather-rest-%s.woff2" % style))
        print("%-7s source %6d bytes -> core %6d (%d characters) + rest %6d (%d characters)" % (style, os.path.getsize(src), a, len(core), b, len(rest)))
    with open(os.path.join(OUT, "merriweather-ranges.json"), "w") as f:
        json.dump(report, f, indent=2)
        f.write("\n")
    print("\ncore unicode-range:\n" + report["core"])
    print("\nrest unicode-range:\n" + report["rest"])


if __name__ == "__main__":
    main()
