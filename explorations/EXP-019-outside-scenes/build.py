"""Build the standalone EXP-019 comparison from the exact audible release."""
from pathlib import Path
import hashlib
import json
import sys

here = Path(__file__).resolve().parent
release = here.parents[1] / "prototypes/first-act/release-20261221"
source = Path(sys.argv[1]) / "public/index.html"
raw = source.read_bytes()
expected = json.loads((release / "sha256.json").read_bytes())["public/index.html"]
if hashlib.sha256(raw).hexdigest() != expected or not expected.startswith("1d76ce4dde04af8f"):
    raise ValueError("Expected act1-20261221-r1 with sound")
html = raw.decode()
start = html.index("function start(kind,duration,data,done){")
end = html.index("function choose(key,kbd=", start)
part = html[start:end]


def patch(old, new):
    global part
    if part.count(old) != 1:
        raise ValueError(old)
    part = part.replace(old, new)


# Reuse the original sail path, seal and curtain. Only its progress pauses.
patch("    Journey.pass(state,id);return", """    if(quiet){Journey.pass(state,id);return}
    const sailSeconds=.96, holdSeconds=.69;
    start('sail',sailSeconds+holdSeconds,{to:id,holdSeconds},()=>Journey.pass(state,id));
    return""")
patch("  ActEvents.motion(anim,state,quiet);",
      "  if(!anim.holdSeconds)ActEvents.motion(anim,state,quiet);")
patch("      if(anim.kind==='pour')Fracture.sound", """      if(anim.holdSeconds){
        // Hold at full light before the original curtain closes. Water and sparks keep moving.
        const sail=anim.duration-anim.holdSeconds, elapsed=time-anim.from;
        const held=Math.min(anim.holdSeconds,Math.max(0,elapsed-.7*sail));
        anim.p=clamp((elapsed-held)/sail);
      }
      if(anim.kind==='pour')Fracture.sound""")
# Only replace the cover painter. The original manual shares this canvas.
html = html[:start] + part + html[end:]
title = (here / 'title.js').read_text(encoding='utf8')
title = title.replace('  // INSERT PULSE', (here / 'pulse.js').read_text(encoding='utf8'))
title = title.replace('  // INSERT STUDIES', (here / 'studies.js').read_text(encoding='utf8'))
html = html.replace("    if(k==='g')by('gray').click();",
                    "    if(chapter<0&&!press&&LowTide.select(k)){drawTitle();return}\n    if(k==='g')by('gray').click();", 1)
title = title.replace('    // INSERT DROWNED', (here / 'drowned.js').read_text(encoding='utf8'))
title = title.replace('    // INSERT RUINS', (here / 'ruins.js').read_text(encoding='utf8'))
title = title.replace('    // INSERT NAVE', (here / 'nave.js').read_text(encoding='utf8'))
title = title.replace('    // INSERT CLERESTORY', (here / 'clerestory.js').read_text(encoding='utf8'))
css = (here / 'title.css').read_text(encoding='utf8')
html = html.replace('</head>', '<style>\n'+css+'\n</style></head>', 1)
html = html.replace('const Front=(()=>{', title+'\nconst Front=(()=>{', 1)
html = html.replace('Chapel.paint(t,focus,progress,ring,sw,pull);',
                    '''LowTide.paint(paint,t,focus,progress);
        cover.style.opacity=1-ease((progress-.12)/.63);''', 1)
html = html.replace('const dy=43*Math.max(ease(progress*5),pull);',
                    'const dy=10*Math.max(ease(progress*5),pull);', 1)
# Keep lens as the alternate-view flag so picking, Escape and audio stay intact.
part = html
patch("  const holding=s=>Number.isInteger(s.picked);",
      '''  const holding=s=>Number.isInteger(s.picked);
  const reading=(s,p)=>p.tide?!s.lens:s.lens;''')
patch("s.lens?'还原铭牌':'放大铭牌，I'", "reading(s,p)?'还原铭牌':'放大铭牌，I'")
patch("if(s.lens)html+=note(", "if(reading(s,p))html+=note(")
patch("announce(s.lens?v.name+", "announce(reading(s,v)?v.name+")
patch("}else if(s.lens){", "}else if(reading(s,p)){")
patch("if(!s.lens)stroke([-4,-12,-4,6]", "if(!reading(s,p))stroke([-4,-12,-4,6]")
patch("  function fountain(t,hi,full,p){",
      (here / 'spring.js').read_text(encoding='utf8')+'  function fountain(t,hi,full,p){')
patch("vessel('spring',x,y,193+rise*20,.19*sin(.78*t),.15);",
      "springFlask(x,y,t,rise,hi&&!full);")
patch("drop(x,325+67*a*a,3+a*3)", "drop(x,325+(y-411)*a*a,3+a*3)")
html = part
target = here / "play.html"
output = html.encode()
target.write_bytes(output)
print(target, hashlib.sha256(output).hexdigest())
