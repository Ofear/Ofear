"""Makes the font assets/no-space.woff2. It has only a space, and the space has no width.

The picture uses it as an open gate before a word: see systemStyle() in src/senses.mjs.
Run: pip install fonttools brotli && python3 tools/make-gate-font.py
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


font = FontBuilder(256, isTTF=True)
font.setupGlyphOrder(['.notdef', 'space'])
font.setupCharacterMap({0x20: 'space'})
font.setupGlyf({'.notdef': tiny_shape(), 'space': TTGlyphPen(None).glyph()})
font.setupHorizontalMetrics({'.notdef': (0, 0), 'space': (0, 0)})
font.setupHorizontalHeader(ascent=205, descent=-51)
font.setupNameTable({'familyName': 'Gate', 'styleName': 'Regular'})
font.setupOS2(sTypoAscender=205, sTypoDescender=-51, usWinAscent=205, usWinDescent=51)
font.setupPost()
font.font.flavor = 'woff2'
font.save('assets/no-space.woff2')
