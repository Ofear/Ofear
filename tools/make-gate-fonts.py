"""Makes two fonts that have only a space, and a space has no ink.

assets/wide-space.woff2: the space is extremely wide.
assets/no-space.woff2: the space has no width at all.
The picture uses them as gates before a word: see senseComputer() in src/look.mjs.
Run: pip install fonttools brotli && python3 tools/make-gate-fonts.py
"""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen


def tiny_shape():
    # Browsers refuse a font with no shapes at all, so .notdef has one that nobody uses.
    pen = TTGlyphPen(None)
    pen.moveTo((0, 0))
    pen.lineTo((1, 0))
    pen.lineTo((1, 1))
    pen.closePath()
    return pen.glyph()


def make_font(path, space_width):
    font = FontBuilder(256, isTTF=True)
    font.setupGlyphOrder(['.notdef', 'space'])
    font.setupCharacterMap({0x20: 'space'})
    font.setupGlyf({'.notdef': tiny_shape(), 'space': TTGlyphPen(None).glyph()})
    font.setupHorizontalMetrics({'.notdef': (0, 0), 'space': (space_width, 0)})
    font.setupHorizontalHeader(ascent=205, descent=-51)
    font.setupNameTable({'familyName': 'Gate', 'styleName': 'Regular'})
    font.setupOS2(sTypoAscender=205, sTypoDescender=-51, usWinAscent=205, usWinDescent=51)
    font.setupPost()
    font.font.flavor = 'woff2'
    font.save(path)


make_font('assets/wide-space.woff2', 32000)
make_font('assets/no-space.woff2', 0)
