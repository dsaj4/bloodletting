"""Thirty frames per virtual second. All input and page images come from the
single-file scene build. The cursor is a recording aid. See mix.py for the
isolated new game sounds. No captured reference material is used in the film."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from subprocess import run, Popen, PIPE
import math, json, sys, wave
import shots as s, mix

fps=30
ff=['ffmpeg','-hide_banner','-loglevel','error','-y']
tmp=s.tmp
def begin(label,p,x=None,y=None):
    global pen,process,name,count
    count=0;name=label
    pen=None
    if x!=None:
        pen=[x,y,False]
        p.evaluate("""()=>{
          const hand=document.createElement('div');hand.id='recordingPointer';
          hand.style.cssText='position:fixed;top:0;left:0;pointer-events:none;z-index:9999;filter:drop-shadow(1px 2px 1px #080405)';
          hand.innerHTML='<svg viewBox="0 0 26 31" width="20" height="24"><path d="M1 1L24 17L14 18L10 29Z" fill="#f2d8aa" stroke="#160c0b" stroke-width="2"/><path d="M5 6L12 17L10 23Z" fill="#ac7954"/></svg>';
          document.body.append(hand)
        }""")
    process=Popen(ff+['-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','pipe:0',
        '-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','veryfast','-crf','15',
        '-g','30',str(tmp/(label+'.mp4'))],stdin=PIPE)

def finish(close=True):
    process.stdin.close();assert process.wait()==0
    ev=mix.log(s.p)
    print(name,count/fps,'s',[(e['name'],round(e['t'],3)) for e in ev],flush=True)
    (tmp/(name+'.json')).write_text(json.dumps(dict(seconds=count/fps,events=ev),indent=2),encoding='utf-8')
    mix.render(s.p,count/fps,tmp/(name+'.wav'))
    assert not s.errors,s.errors
    if close:s.p.close()
    return ev

def frame():
    global count
    p=s.p
    if pen:
        p.evaluate("""([x,y,d])=>{
          const ptr=document.querySelector('#recordingPointer');
          ptr.style.transform='translate('+x+'px,'+y+'px) scale('+(d?.83:1)+')';
          ptr.style.transformOrigin='0 0';
          ptr.style.visibility=x<0?'hidden':'visible';
          ptr.querySelector('path').setAttribute('fill',d?'#e78252':'#fae1bc')
        }""",pen)
    process.stdin.write(p.screenshot())
    p.clock.fast_forward(round(1000*(count+1)/fps)-round(1000*count/fps))
    count+=1
    assert not s.errors,s.errors

def hold(n):
    for _ in range(n):frame()

def slide(dest,n=16,curve=0,turn=None):
    a,b=pen[:2];X,Y=s.at(dest) if isinstance(dest,str) else dest
    for i in range(n):
        u=(i+1)/n;k=u*u*(3-2*u)
        x,y=a+(X-a)*k,b+(Y-b)*k-curve*math.sin(math.pi*u)
        pen[:2]=[x,y];s.p.mouse.move(x,y)
        if i==turn:s.p.keyboard.press('r')
        frame()
def press(active=True):
    if active:s.p.mouse.down()
    else:s.p.mouse.up()
    pen[2]=active
def tap(name,n=13):
    slide(name,n);press();hold(3);press(False);hold(3)
def cell(x,y):
    return [q*s.w/1600 for q in s.p.evaluate('([x,y])=>Refit.frame(state).cell(x,y)',[x,y])]

def pack():
    p=s.scene(sound=True)
    p.keyboard.press('b');s.wait(466)
    start='VSL-0001~1';hammer='VSL-0005~2'
    mix.wire(p);begin('organize',p,388,155)
    hold(7)
    slide(start,9);press();hold(3)
    slide(cell(1,1),20,37);hold(6);press(False);hold(18)
    s.check('state.units[0].x===1&&state.units[0].y===1')
    slide(start,2);press()
    slide(cell(2,3),11,26);hold(9);press(False);hold(17)
    s.check('state.units[0].x===1&&state.units[0].y===1')
    slide(hammer,8);press();hold(3)
    slide(cell(5,3.5),23,59,12);hold(6);press(False);hold(24)
    s.check("state.units[1].r===1&&state.units[1].x===5")
    slide(start,14);press()
    target=p.evaluate("()=>Refit.frame(state).slots[0].slice(0,2)")
    slide([v*s.w/1600 for v in target],26,77);press(False)
    hold(20);s.check('state.units[0].x===0')
    ev=finish()
    assert [q['name'] for q in ev]==['take','brush','seat','take','brush','miss','take','brush','turn','seat','take','brush','pad']

def elite():
    p=s.scene(sound=True);mix.wire(p)
    f=s.arena('3B')
    begin('salute',p);hold(253)
    assert f.evaluate("Game.run.stage==='fight'&&!Game.run.editable&&!Art.arriving")
    ev=finish()
    assert [q['name'] for q in ev]==['mail','touch','mail','heel','heel','hook','hook']

def table():
    p=s.scene(sound=True)
    f=s.arena('1A')
    p.clock.fast_forward(6400)
    x,y=f.evaluate('()=>{const a=Art.layout(Game.run.game.me,0);return [a.X(3),a.Y(5)]}')
    mix.wire(p)
    for _ in range(196):
        p.clock.fast_forward(180)
        if p.evaluate("Voyage.run.stage!=='fight'"):break
        if p.evaluate('BL.full(Voyage.run.game.me.byId[1])'):
            p.mouse.click(x*s.w/1600,y*s.w/1600)
            if p.evaluate("Voyage.run.stage!=='fight'"):break
    s.check("Voyage.run.report.win")
    # The finishing blow can resolve on a simulation tick between clicks.
    # Trim the playhead and all recorded cues by the same amount.
    p.evaluate("""()=>{
      const t=tape.events[0].t;
      tape.at+=t*1000;
      for(const e of [...tape.events,...tape.sources])e.t-=t
    }""")
    assert p.evaluate('Math.abs(performance.now()-tape.at)<34')
    begin('corner',p,-30,510)
    hold(238)
    s.check("state.screen==='loot'&&!anim")
    pen[:2]=[450,654]
    tap('pick0',17)
    slide((461,562),8)
    hold(35)
    s.check("!!document.querySelector('.itemText.award')")
    tap('claim');hold(80)
    s.check("state.screen==='map'&&!anim")
    ev=finish(False)
    assert [q['name'] for q in ev]==['chip','shatter','ring','ring']
    p.evaluate("document.getElementById('recordingPointer').remove()")
    s.hit('2A');s.wait(1670)
    s.check("state.screen==='shop'")
    mix.reset(p);begin('read',p,750,411)
    tap('pick2',12);slide((688,519),7);hold(41)
    tap('forge',11);tap('part2',13);tap('mod-hit',13);slide((706,474),7);hold(37)
    s.check("!!document.querySelector('.itemText.smith')")
    finish()
def assemble():
    clips=['organize','salute','corner','read']
    (tmp/'clips.txt').write_text(''.join("file '"+q+".mp4'\n" for q in clips),encoding='utf-8')
    with wave.open(str(tmp/'main.wav'),'wb') as w:
        w.setparams((2,2,48000,0,'NONE','NONE'))
        for q in clips:
            with wave.open(str(tmp/(q+'.wav')),'rb') as piece:w.writeframes(piece.readframes(piece.getnframes()))
    dest=s.here if '--capture' in sys.argv else tmp
    run(ff+['-f','concat','-safe','0','-i',str(tmp/'clips.txt'),'-i',str(tmp/'main.wav'),
        '-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',str(dest/'handling.mp4')],check=True)

if __name__=='__main__':
    stages={'pack':pack,'elite':elite,'table':table,'assemble':assemble}
    parts=set(sys.argv[1:])&set(stages) or set(stages)
    with sync_playwright() as pw:
        s.b=pw.chromium.launch(channel='chrome')
        try:
            for k,v in stages.items():
                if k in parts:v()
        finally:
            if 'process' in globals() and process.poll() is None:
                process.stdin.close();process.wait()
            s.b.close()
