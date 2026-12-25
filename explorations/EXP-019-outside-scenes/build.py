"""Build the standalone EXP-019 comparison from the exact audible release."""
from pathlib import Path
import base64
import hashlib
import json
import sys
from textwrap import indent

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
spring = (here / 'spring.js').read_text(encoding='utf8')
for tag, name in [('@@CUP@@', 'spout-r3.webp'), ('@@FLASK@@', 'flask.png')]:
    spring = spring.replace(tag, base64.b64encode((here / name).read_bytes()).decode())
patch("  function fountain(t,hi,full,p){", spring+'  function fountain(t,hi,full,p){')
patch("vessel('VSL-0003',0,-22-(hi?11:0),188,-.26+.12*sin(t),.31);",
      "spout(-22-(hi?11:0),-.26+.12*sin(t));")
patch("vessel('spring',x,y,193+rise*20,.19*sin(.78*t),.15);",
      "springFlask(x,y,t,rise);")
patch("drop(x,325+67*a*a,3+a*3)", "drop(x,325+(y-407)*a*a,3+a*3)")
patch("flash(x,y+19,58,'#fb1921',.41+.19*sin(t*3))",
      "flash(x,y+19,75,'#fb1921',.09+.04*sin(t*3))")
# Paint inside the existing layer stack. Keep the original prize layers and glass mask.
rites = (here/'rites.js').read_text(encoding='utf8')
stag = (here/'stag.js').read_text(encoding='utf-8-sig')
stag = stag.replace('    // INSERT CAUSEWAY', (here/'causeway.js').read_text(encoding='utf8'))
rites = rites.replace('  // INSERT STAG', stag)
rites = rites.replace('@@rack@@', (here/'rack-r3.json').read_text(encoding='utf8'))
for name in ['claw', 'stele']:
    data = (here/(name+'-r3.webp')).read_bytes()
    rites = rites.replace('@@'+name+'@@', base64.b64encode(data).decode())
patch("const Ferry=(()=>{", rites+"\nconst Ferry=(()=>{")
# Replace the keeper, its hand and the old suspension. Keep Tide's prize and payment logic.
start = part.index("  function crossing(t,red){")
end = part.index("  function drawPrize(", start)
part = part[:start] + part[end:]
patch("    crossing(t,red);", "    Rites.Stag.scene(t,tap,red,lift,wave,y);")
patch("        chain(77,-455,22,-322,20,'#66503f');", "")
patch("        chain(151,-445,119,-185,12,'#423234');", "")
patch("  function sea(t,red,tap){", "  function sea(t,red,tap,wave=0,y=0){")
patch("    ripples(602,618,(t*.67)%1,154,red>.4?'#b32d2b':'#b07343')",
      "    ripples(602+wave,618+y,(t*.67)%1,154,red>.4?'#b32d2b':'#b07343')")
# Leave a lit gap between the pointed stele and the new, narrower arch.
patch("sy=550+y-133*rise", "sy=550+y-115*rise")
patch("    light(600,396,387,'#ff8d2e',.23+.08*lift+.1*red+.04*sin(t*4));",
      "    Rites.Stag.lamp(wave,y,lift,()=>light(600,420,250,'#ff8d2e',.23+.08*lift+.1*red+.04*sin(t*4)));")
patch("layer('housing',Ferry.housing,wave,y);", "Rites.Stag.lamp(wave,y,lift,()=>layer('housing',Ferry.housing));")
patch("at(wave,y,()=>knock(cycle,tap,lift));", "Rites.Stag.lamp(wave,y,lift,()=>knock(cycle,tap,lift));")
patch("at(wave,y,()=>{\n      glass(t,lift,tap,red)", "Rites.Stag.lamp(wave,y,lift,()=>{\n      glass(t,lift,tap,red)")
patch("layer('fingers',Ferry.fingers);", "")
patch("layer('sill',Ferry.sill,wave,y);", "Rites.Stag.lamp(wave,y,lift,()=>{layer('sill',Ferry.sill);Rites.lantern(t,tap);Rites.Stag.lampDetail(t,tap)});")
patch("layer('bow',Ferry.bow);", "Rites.Stag.surface(t,tap,red,wave,y);")
patch("    if(p<=.44)drawPrize(stone,sx,sy,208+lift*15,t,0);", "")
patch("    Rites.Stag.lamp(wave,y,lift,()=>{\n      glass(t,lift,tap,red)", "    if(p<=.44)Rites.Stag.content(wave,y,lift,()=>drawPrize(stone,600,sy,208+lift*15,t,0));\n\n    Rites.Stag.lamp(wave,y,lift,()=>{\n      glass(t,lift,tap,red)")
patch("    sea(t,red,tap);", "    sea(t,red,tap,wave,y);")
# Both views run Tide's original clock, buttons, payment and prize flights.
# Project the four flight origins from the new drawing only on opt-in.
start = part.index("    Rites.Stag.scene(t,tap,red,lift,wave,y);")
end = part.index("    if(paid){", start)
paint = part[start:end]
origins = paint[paint.index("    const sx=600+wave"):paint.index("    flash(sx,419")]
if "const kx=" not in origins or "sea(t,red,tap,wave,y);" not in paint:
    raise ValueError("Unexpected tide painting order")
patch(paint, origins.replace("const ", "let ")+"""    const view=Rites.Stag.causeway?.({
      t,tap,red,lift,wave,y,cycle,near,p,sy,kx,ky,stone,claw,glass,knock,drawPrize,ripples
    });
    if(view){
      ({sx,sy,kx,ky}=view)
    }else{
"""+indent(paint.replace(origins, ""), "  ")+"""    }
""")
patch("const x=365+j*29,y=622+sin(t*5+j*4)*7;",
      "const x=(view?view.waterX-239:365)+j*29,y=(view?view.line+4:622)+sin(t*5+j*4)*7;")
patch("y=mix(792,478,q);", "y=mix(792,view?.paneY??478,q);")
patch("if(p>.23)ripples(604,618,", "if(!view&&p>.23)ripples(604,618,")
patch("drawPrize(stone,sx,sy,223,t,clamp((p-.49)/.28))",
      "drawPrize(stone,sx,sy,view?.stoneSize??223,t,clamp((p-.49)/.28))")
patch("drawPrize(claw,kx,ky,268,t,clamp((p-.57)/.26))",
      "drawPrize(claw,kx,ky,view?.clawSize??268,t,clamp((p-.57)/.26))")
patch("    Rites.Stag.surface(t,tap,red,wave,y);", "    if(!view)Rites.Stag.surface(t,tap,red,wave,y);")
patch("pointer(sx,sy,155,212);pointer(kx,ky,218,202)",
      """if(view){pointer(view.waterX,view.paneY-26,184,240);pointer(kx,ky,234,240)}
      else{pointer(sx,sy,155,212);pointer(kx,ky,218,202)}""")
patch("vessel(id,xx,yy,span,.18*sin(.97*t+(id===claw?2:0))+u*4,.19+.04*sin(.8*t)+u*.42);",
      "Rites.reward(id===claw,xx,yy,span,.18*sin(.97*t+(id===claw?2:0))+u*4);")
patch("  function piece(p,x,y,d,active=false,rail=true){",
      """  function piece(p,x,y,d,active=false,rail=true){
    if(state.screen==='temple'&&Rites.rack(p,x,y,d))return;""")
# Paint inside the workshop's original outlines. Keep the fire clock, poses,
# moving jaw, shader for the forge alphabet and the sales code in r1.
patch("const Kiln=(()=>{", (here/"foundry.js").read_text(encoding="utf8")+"\nconst Kiln=(()=>{")
patch("  shade.width=640;shade.height=253;\n  const g=shade.getContext('2d');g.scale(.4,.4);",
      """  shade.width=Foundry?800:640;shade.height=Foundry?316:253;
  const g=shade.getContext('2d');
  g.scale(shade.width/1600,shade.height/632.5);""")
patch("      limb(g,pts);", "      limb(g,pts);\n      Foundry?.limb(g,pts,phase);")
patch("    g.bezierCurveTo(-54,374,-114,358,-93,340);\n    g.fill();",
      """    g.bezierCurveTo(-54,374,-114,358,-93,340);
    g.fill();
    Foundry?.coat(g,'shell');""")
patch("      g.fill();\n      if(dir>0)limb(g,arcPoints(",
      """      if(Foundry)g.fillStyle=Foundry.root(g,[[72,169],[139,169]]);
      g.fill();g.fillStyle=black;
      Foundry?.coat(g,'fin');
      if(dir>0)limb(g,arcPoints(""")

patch("    ctx.restore();\n    // Foreshorten the suckers",
      "    Foundry?.grip(ctx,pts,point,front);\n    ctx.restore();\n    // Foreshorten the suckers")
# Trace the existing spine geometry inside its own clipped path.
patch("    for(const dir of [-1,1]){\n      g.save();g.scale(dir,1);\n      // The fins",
      '''    function quill(p){
      limb(g,p,Foundry?.root(g,p));
      Foundry?.spine(g,p)
    }
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      // The fins''')
for prefix in ("arcPoints([[68,221,31]", "arcPoints([[x-20,150,24]", "[[x,y,10],[x+44,y-33,4]"):
    patch("limb(g,"+prefix, "quill("+prefix)

# All the ridges above the arms share one translation, including during recoil.
patch("    g.save();g.translate(0,rise);g.fillStyle=black;g.beginPath();",
      """    g.save();g.translate(0,rise);
    function crown(g){
    g.fillStyle=black;g.beginPath();""")
patch("    g.restore();g.restore();\n    fade(.82+heat*.14",
      """    }
    if(Foundry)Foundry.crown(g,crown);else crown(g);
    g.restore();g.restore();
    fade(.82+heat*.14""")

patch("if(!built){masonry();grate();built=true}",
      "if(!built){masonry();grate();Foundry?.grate(iron.g);built=true}")
patch("      Keeper.back(t,pose);", "      Foundry?.bench(c);\n      Keeper.back(t,pose);")
# Both the release painter and its alternate HUD share the same two pans.
for stroke, call in [("      if(bare)stroke([-23,4,0,-1,28,4]", "Foundry?.dish(c,r,false);"),
                     ("      oval(0,0,78,9,'#2f1d1f','#794832',1.5);", "Foundry?.dish(c,114,true);")]:
    if part.count(stroke) != 2:
        raise ValueError(stroke)
    insert = "      " + call
    part = part.replace(stroke, insert+"\n"+stroke if "if(bare)" in stroke else stroke+"\n"+insert)
# Keep the shared plate rasterizer and Temple's interaction and item layers.
start = part.index("const Apse=(()=>{") + len("const Apse=(()=>{")
end = part.index("  return {paint,handsAt,plate}", start)
plate = part[part.index("  function plate(w,h,fn,grain=true){", start):part.index("  let back,base,tips;", start)]
lily = (here/'lily.js').read_text(encoding='utf-8-sig')
lily += (here/'vesper.js').read_text(encoding='utf8')
part = part[:start] + "\n  let seed=719;const roll=()=>noise(seed++);\n" + plate + lily + part[end:]
patch("return {paint,handsAt,plate}", "return {paint,plate,vigil}")
# Preserve the old balance view and its two-step transaction for comparison.
start = part.index("  const med=", part.index("const Temple=(()=>{"))
end = part.index("  function star(", start)
part = part[:start] + (here/'balance.js').read_text(encoding='utf8') + part[end:]
for first, following in [("sealBowl(s,t,h)", "blessing(s,t,p)"), ("votive(t)", "press(s,key,kbd)")]:
    start = part.index("  function " + first + "{", part.index("const Temple=(()=>{"))
    end = part.index("  function " + following + "{", start)
    part = part[:start] + part[end:]
patch("['bonus','temple'].includes(state.screen)?'heart'", "state.screen==='temple'?'bottle':state.screen==='bonus'?'heart'")
temple_end = "  return {paint,buttons,press,gemHeart,heart}"
litany = (here/'litany.js').read_text(encoding='utf8')
etch = (here/'etch.js').read_text(encoding='utf8')
etch = etch.replace('      // INSERT INCANTATION', (here/'incantation.js').read_text(encoding='utf8'))
litany = litany.replace('    // INSERT ETCH', etch)
patch(temple_end, litany + temple_end)
# Commit a pending transfer at the original replacement boundary, after consecration.
patch("const ok=plan.keep?run.improve(s.axis):run.replace(s.axis,plan.n);",
      "const ok=plan.keep?run.improve(s.axis):Temple.replace?Temple.replace(s,run):run.replace(s.axis,plan.n);")
css = '\n'.join((here/file).read_text(encoding='utf8') for file in ['balance.css', 'litany.css'])
part = part.replace('</style>', css + '</style>', 1)
html = part
target = here / "play.html"
output = html.encode()
target.write_bytes(output)
print(target, hashlib.sha256(output).hexdigest())

# Isolated review shortcut. No fixture or shortcut is injected into play.html.
preview = """
<script>
window.addEventListener('load',()=>{
  document.querySelector('#enter').click();
  function visit(){
    if(Front.active||anim)return requestAnimationFrame(visit);
    const r=Voyage.run;
    r.hero.hp=31;
    r.open=['3C'];
    Voyage.sync(state);
    Journey.pass(state,'3C');
    cross(false)
  }
  requestAnimationFrame(visit)
});
</script>
"""
body, end = html.rsplit('</body>', 1)
for name, node in [('court','3C'), ('tide','5C'), ('temple','4A'), ('workshop','5A')]:
    shortcut = preview.replace('3C', node)
    if name=='workshop':
        shortcut = shortcut.replace('r.hero.hp=31;', 'r.hero.hp=31;r.gold=48;')
    (here/(name+'.html')).write_bytes((body+shortcut+'</body>'+end).encode())
