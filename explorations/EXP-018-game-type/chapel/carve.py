"""Rebuild the OFL display family from Google Fonts source files in .tmp."""
import hashlib
import re
from pathlib import Path
from PIL import ImageFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).resolve().parent / 'fonts'
TEMP = OUT.parents[3] / '.tmp'
src = TEMP / 'serif.ttf'
assert hashlib.sha256(src.read_bytes()).hexdigest() == '050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9'
chars = sorted(set(re.findall(r'[\u3400-\u9fff]', (TEMP/'r1/public/index.html').read_text('utf8'))))
with TTFont(src) as source:
    assert set(map(ord, chars)) <= source.getBestCmap().keys()
    copyright_line = source['name'].getDebugName(0)
face = ImageFont.truetype(str(src), 32)
face.set_variation_by_axes([740])


def carve(ch):
    # Condense the horizontal strokes to 28 columns. Use only whole cells.
    mask, (left, top) = face.getmask2(ch, anchor='ls')
    w,h = mask.size
    def ink(x,y):
        return mask[y*w+x] if 0<=x<w else 0

    pen = TTGlyphPen(None)
    for y in range(h):
        run = None
        for x in range(29):
            j,r = divmod(x*8,7)
            j -= left
            dark = x<28 and (7-r)*ink(j,y)+(1+r)*ink(j+1,y)>=8*96
            if dark and run is None:
                run = x
            if not dark and run is not None:
                a,b = (run+2)*32,(x+2)*32
                v = -(y+top)*32
                pen.moveTo((a,v))
                pen.lineTo((b,v))
                pen.lineTo((b,v-32))
                pen.lineTo((a,v-32))
                pen.closePath()
                run = None
    return pen.glyph()


fb = FontBuilder(1024, isTTF=True)
cmap = {ord(c): 'uni%04X'%ord(c) for c in chars}
glyphs = {'.notdef': TTGlyphPen(None).glyph()}
glyphs.update({cmap[ord(c)]:carve(c) for c in chars})
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({k:(1024,getattr(g,'xMin',0)) for k,g in glyphs.items()})
fb.setupHorizontalHeader(ascent=896,descent=-128)
fb.setupNameTable(dict(familyName='Ebb Chapel',styleName='Regular',fullName='Ebb Chapel Regular',
                       psName='EbbChapel-Regular',copyright=copyright_line,
                       licenseDescription='Derived from Noto Serif SC. SIL Open Font License 1.1.',
                       licenseInfoURL='https://openfontlicense.org/'))
fb.setupOS2(sTypoAscender=896,sTypoDescender=-128,usWinAscent=896,usWinDescent=128)
fb.setupPost()
fb.font['head'].created = fb.font['head'].modified = 3800000000
fb.font.recalcTimestamp = False
fb.font.flavor = 'woff2'
fb.save(OUT/'Chapel.woff2')
with TTFont(TEMP/'j24.ttf',recalcTimestamp=False) as f:
    f.flavor='woff2'
    f.save(OUT/'Jacquard24.woff2')
for name in ('serif','j24'):
    notice = (TEMP/(name+'.txt')).read_text('utf8')
    if name=='serif':
        notice = copyright_line+'\n'+notice
    (OUT/(name+'.txt')).write_bytes(('\n'.join(s.rstrip() for s in notice.splitlines()).strip()+'\n').encode())
