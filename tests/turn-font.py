"""Optional rebuild of the small display face. Requires fonttools[woff].
Run after npm run index if issue or route titles change, then re-run npm run index.
Source font and SIL OFL are in assets/fonts. No network or system fonts required.
"""
from pathlib import Path
from html.parser import HTMLParser
from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen

root = Path(__file__).resolve().parents[1]
fonts = root / "assets/fonts"


class Titles(HTMLParser):
    active = False
    chars = set("布尔什维克档案长篇全卷目录")

    def handle_starttag(self, tag, attrs):
        if tag == "strong":
            self.active = True

    def handle_endtag(self, tag):
        if tag == "strong":
            self.active = False

    def handle_data(self, text):
        if self.active:
            self.chars.update(text)


titles = Titles()
titles.feed((root / "data/turn/index.html").read_text(encoding="utf8"))
missing = {ord(c) for c in titles.chars}
glyphs = {".notdef": TTGlyphPen(None).glyph()}
metrics = {".notdef": (1000, 0)}
mapping = {}
for path in sorted((fonts / "files").glob("*.woff2")):
    with TTFont(path) as face:
        codes = missing.intersection(face.getBestCmap())
        if not codes:
            continue
        cut = subset.Subsetter()
        cut.populate(unicodes=codes)
        cut.subset(face)
        instantiateVariableFont(face, {"wght": 900}, inplace=True)
        table = face.getGlyphSet()
        for code in sorted(codes):
            old = face.getBestCmap()[code]
            name = mapping[code] = "uni%04X" % code
            stroke = DecomposingRecordingPen(table)
            table[old].draw(stroke)
            pen = TTGlyphPen(None)
            stroke.replay(pen)
            glyphs[name] = pen.glyph()
            metrics[name] = face["hmtx"][old]
        units = face["head"].unitsPerEm
        asc, desc = face["hhea"].ascent, face["hhea"].descent
        missing -= codes
        if not missing:
            break
if missing:
    raise ValueError(missing)
out = FontBuilder(units, isTTF=True)
out.setupGlyphOrder(list(glyphs))
out.setupCharacterMap(mapping)
out.setupGlyf(glyphs)
out.setupHorizontalMetrics(metrics)
out.setupHorizontalHeader(ascent=asc, descent=desc)
out.setupNameTable({
    "familyName": "History Folio", "styleName": "Black",
    "psName": "HistoryFolio-Black", "fullName": "History Folio Black",
    "copyright": "Google Inc. Derived from Noto Serif SC.",
    "licenseDescription": "SIL Open Font License, Version 1.1",
    "licenseInfoURL": "https://openfontlicense.org/",
})
out.setupOS2(sTypoAscender=asc, sTypoDescender=desc, usWinAscent=asc,
             usWinDescent=-desc, usWeightClass=900)
out.setupPost()
out.font["head"].created = out.font["head"].modified = 3800000000
out.font.flavor = "woff2"
out.save(fonts / "folio.woff2")
print(len(mapping), "display glyphs")
