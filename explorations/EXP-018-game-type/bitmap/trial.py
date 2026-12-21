"""Keep E as the reference, adding only two Han subsets to the font payload."""
from pathlib import Path
import base64
import hashlib
import sys

OUT = Path(__file__).resolve().parent
sys.path.insert(0, str(OUT.parent))
from chapel import study
import build


def transform(s, duel):
    s = study.transform(s, duel)
    # Keep E's styles in both states, then override the Chinese type in F.
    s = s.replace('html[data-type-b][data-chapel]', 'html[data-type-b]')
    s = s.replace('data-chapel', 'data-tiles')
    css = (OUT/'tiles.css').read_text('utf8')
    s = build.once(s, '</head>', '<style>'+css+'</style>\n</head>')
    if not duel:
        rules = ''
        for font in ('TileBook','TileHeavy'):
            data = base64.b64encode((OUT/'fonts'/(font+'.woff2')).read_bytes()).decode()
            rules += ('@font-face{font-family:'+font+';font-weight:100 900;'
                      'src:url(data:font/woff2;base64,'+data+') format("woff2")}\n')
        s = build.once(s,'<style id="pixelFont">','<style id="pixelFont">'+rules)
        notices = (OUT/'fonts/LICENSE.txt').read_text('utf8')
        s = build.once(s,'id="fontNotices">','id="fontNotices">'+notices)
        s = build.once(s,"get('type')!=='c'","get('type')!=='e'")
        # F and E use the same Jacquard numerals and the same body copy.
        for prefix in ('', 'bold 24px '):
            face = 'EbbPixel, '+build.NAME
            old = "?'"+prefix+'Chapel, '+face+"':'"+prefix+face+"'"
            new = "?'"+prefix+'TileBook, '+face+"':'"+prefix+'Chapel, '+face+"'"
            s = build.once(s,old,new)
    s = build.once(s,"['Chapel','Jacquard24']","['Chapel','Jacquard24','TileBook','TileHeavy']")
    return (s.replace('E · 圣堂铭文','F · 九格点阵').replace('C · 像素标题','E · 圣堂铭文')
            .replace('像素标题|圣堂铭文','圣堂铭文|九格点阵')
            .replace('[ACE]', '[AEF]').replace('[CE]', '[EF]'))


if __name__ == '__main__':
    data = build.build(transform)
    (OUT/'play.html').write_bytes(data)
    print(len(data),hashlib.sha256(data).hexdigest())
