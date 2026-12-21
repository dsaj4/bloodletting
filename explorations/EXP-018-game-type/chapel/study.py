"""E vs C in the verified r1, reusing the pixel trial's frame switch."""
from pathlib import Path
import sys
import hashlib
import base64

OUT = Path(__file__).resolve().parent
sys.path.insert(0,str(OUT.parent))
import build
import pixel


def transform(s, duel):
    s = pixel.transform(s, duel)
    old = (build.HERE/'pixel.css').read_text('utf8')
    # Keep the C layout, text and readouts in both states.
    css = old.replace('data-full-pixel','data-unused-body-trial')
    s = build.once(s,old,css+(OUT/'titles.css').read_text('utf8'))
    if not duel:
        rules = ''
        for font,adjust in [('Chapel',100),('Jacquard24',135)]:
            data = base64.b64encode((OUT/'fonts'/(font+'.woff2')).read_bytes()).decode()
            rules += ('@font-face{font-family:'+font+';font-weight:100 900;size-adjust:'+str(adjust)
                      +'%;src:url(data:font/woff2;base64,'+data+') format("woff2")}\n')
        s = build.once(s,'<style id="pixelFont">','<style id="pixelFont">'+rules)
        notices = '\n'.join(p.read_text('utf8') for p in sorted((OUT/'fonts').glob('*.txt')))
        s = build.once(s,'id="fontNotices">','id="fontNotices">'+notices)
        s = build.once(s,"new URLSearchParams(location.search).has('full')",
                       "new URLSearchParams(location.search).get('type')!=='c'")
        # Keep canvas body measurement on C. Only change named labels.
        flag = "document.documentElement.hasAttribute('data-full-pixel')"
        s = build.once(s,"role==='copy'&&!"+flag,"role==='copy'")
        s = build.once(s,build.B+"&&!"+flag+"?'px "+build.COPY+"':",build.B+"?'px "+build.COPY+"':")
        for start in ["role==='name'?'", "?'bold 24px "]:
            old_face = start+'EbbPixel, '+build.NAME+"'"
            s = build.once(s,old_face,start.replace("?'","?(" + flag + "?'")+
                           "Chapel, EbbPixel, "+build.NAME+"':"+start.split('?')[1]+"EbbPixel, "+build.NAME+"')")
    s = build.once(s,"document.fonts.load('24px EbbPixel'", """for(const f of ['Chapel','Jacquard24'])document.fonts.load('32px '+f).catch(()=>{});
document.fonts.load('24px EbbPixel'""")
    s = s.replace('data-full-pixel','data-chapel')
    return s.replace('像素正文','圣堂铭文').replace('D · 圣堂铭文','E · 圣堂铭文').replace('[ACD]','[ACE]').replace('[CD]','[CE]')


if __name__=='__main__':
    data=build.build(transform)
    (OUT/'play.html').write_bytes(data)
    print(len(data),hashlib.sha256(data).hexdigest())
