"""Production H typography from T-081, including embedded OFL notices."""
import base64
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent / 'type'
OUT = HERE / 'standard'
COPY = 'Arial, Microsoft YaHei, PingFang SC, Noto Sans CJK SC, Noto Sans SC, sans-serif'
NAME = 'KaiTi, STKaiti, Kaiti SC, Noto Serif SC, SimSun, serif'


def once(s, old, new):
    assert s.count(old) == 1, old
    return s.replace(old, new)


FONTS = {
    'Finial16': HERE / 'vault/fonts/Finial16.woff2',
    'Jacquard24': HERE / 'chapel/fonts/Jacquard24.woff2',
    'EbbPixel': HERE / 'pixel/fonts/fusion-pixel-12px-monospaced-zh_hans.ttf.woff2',
}
NOTICES = [HERE / 'vault/fonts/Finial16.txt', HERE / 'chapel/fonts/j24.txt',
           *sorted((HERE / 'pixel/fonts').rglob('*.txt'))]
BODY = 'EbbPixel, ' + COPY
TITLE = 'Finial16, EbbPixel, ' + NAME


def head(duel):
    if duel:
        fonts = """<script>document.head.append(parent.document.getElementById('pixelFont').cloneNode(true))</script>"""
    else:
        notices = '\n'.join(p.read_text('utf8').rstrip() for p in NOTICES)
        notices = '\n'.join(line.rstrip() for line in notices.splitlines())
        fonts = f'<script type="text/plain" id="fontNotices">{notices}</script><style id="pixelFont">'
        for face, path in FONTS.items():
            data = base64.b64encode(path.read_bytes()).decode()
            adjust = 135 if face == 'Jacquard24' else 100
            fonts += (f'@font-face{{font-family:{face};font-weight:100 900;size-adjust:{adjust}%;'
                      f'src:url(data:font/woff2;base64,{data}) format("woff2");font-display:swap}}\n')
        fonts += '</style>'
    style = (OUT / 'standard.css').read_text('utf8')
    return fonts + f"""<style>{style}</style>
<script>for(const f of {json.dumps(list(FONTS))})document.fonts.load('32px '+f).catch(()=>{{}})</script>
</head>"""


def patch(s, duel):
    s = once(s, '</head>', head(duel))
    old = "'px Georgia, KaiTi, SimSun, serif'"
    if duel:
        return once(s, old, f"'px {BODY}'")
    s = once(s, "function label(x,y,n,col=bone,size=26,align='center')",
             "function label(x,y,n,col=bone,size=26,align='center',role='value')")
    s = once(s, "c.font='600 '+size+"+old+";c.textAlign=align",
             f"c.font=(role==='copy'?'400 ':'700 ')+size+'px '+"
             f"(role==='name'?'{TITLE}':'{BODY}');c.textAlign=align")
    # Invalidate measurements made before the fonts were ready on direct entry.
    s = once(s, 'const ebbLines=new Map();', """const ebbLines=new Map();
window.addEventListener('load',()=>document.fonts.ready.then(()=>{
  ebbLines.clear();if(quiet && state.screen==='arrange') draw()
}),{once:true});""")
    s = once(s, "c.font='600 '+size+"+old, f"c.font='400 '+size+'px {BODY}'")
    s = once(s, "label(left,yy,str,col,size,'left')", "label(left,yy,str,col,size,'left','copy')")
    s = once(s, "'#e2bf91',19);yy", "'#e2bf91',19,'center','copy');yy")
    for args in ["cx,566,name+(bonus?'  +'+bonus:''),iv,26",
                 "x,y-43,name,bone,27", "x,y-52,name,iv,23", "x,y-49,name,bone,29"]:
        s = once(s, f"label({args})", f"label({args},'center','name')")
    s = once(s, """'px Georgia, "Microsoft YaHei", serif'""", f"'px {BODY}'")
    s = once(s, "c.font='bold 25px Georgia'", f"c.font='bold 25px {BODY}'")
    return once(s, 'c.font="bold 24px KaiTi,serif"', f"c.font='bold 24px {TITLE}'")
