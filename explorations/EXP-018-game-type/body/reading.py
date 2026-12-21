"""Build a single offline reading trial on the G presentation."""
from pathlib import Path
import sys, base64, hashlib
OUT=Path(__file__).resolve().parent
sys.path.insert(0,str(OUT.parent))
from finial import assemble
import build

FONTS=[OUT/'fonts/EbbGrid.woff2',OUT/'fonts/EbbBold.woff2',OUT.parent/'vault/fonts/Lamp12.woff2']


def transform(s,duel):
    s=assemble.transform(s,duel)
    start=s.index('// Added only to the pixel trial')
    end=s.index('</script>',s.index('// The main document',start))
    s=s[:start]+(OUT/'switch.js').read_text('utf8')+s[end:]
    if not duel:
        for p in FONTS:
            data=base64.b64encode(p.read_bytes()).decode()
            rule='@font-face{font-family:'+p.stem+';font-weight:100 900;src:url(data:font/woff2;base64,'+data+') format("woff2")}\n'
            s=build.once(s,'<style id="pixelFont">','<style id="pixelFont">'+rule)
            token='id="fontNotices">'
            s=build.once(s,token,token+p.with_suffix('.txt').read_text('utf8'))
        # Keep the canvas measure and paint paths shared, with one cache per face.
        face="window.bagCopy()"
        s=build.once(s,"role==='copy'?'"+build.COPY+"'", "role==='copy'?"+face)
        s=build.once(s,"?'px "+build.COPY+"':","?'px '+"+face+":")
        s=build.once(s,"const key=document.documentElement.hasAttribute('data-tiles')","const key="+face)
        s=build.once(s,'const ebbLines=new Map();',"""const ebbLines=new Map();
window.bagCopy=()=>{
  const font=({h:'EbbPixel',i:'EbbGrid',j:'Lamp12',k:'EbbBold'})[document.documentElement.dataset.copy];
  return (font?font+', EbbPixel, ':'')+'"""+build.COPY+"""';
};
window.addEventListener('load',()=>document.fonts.ready.then(()=>{ebbLines.clear();if(quiet && state.screen==='arrange') draw()}),{once:true});""")
    s=build.once(s,"['Finial16','Jacquard24'","['EbbGrid','EbbBold','Lamp12','Finial16','Jacquard24'")
    return build.once(s,'</head>','<style>'+(OUT/'body.css').read_text('utf8')+'</style>\n</head>')


if __name__=='__main__':
    data=build.build(transform)
    (OUT/'play.html').write_bytes(data)
    print(len(data),hashlib.sha256(data).hexdigest())
