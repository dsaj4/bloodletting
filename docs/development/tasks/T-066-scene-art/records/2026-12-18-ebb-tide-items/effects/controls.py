"""Input during overlapping effects, settlement lock, atlas from the in-game meshes."""
from stage import *
import base64
def atlas(s):
 s.p.goto((src/'demo.html').as_uri()+'?shelf=1&seed=24')
 s.advance(350)
 buttons=s.p.locator('#ebbList.combos [data-id]')
 assert buttons.count()==15,buttons.count()
 for kit in ('watch','bow','peal','deep','echo'):
  sel=s.p.locator('#ebbList [data-id="'+kit+'"]')
  sel.scroll_into_view_if_needed()
  sel.click(force=True)
  assert s.p.locator('#toBoss').get_attribute('href').endswith('kit='+kit+'&trial=1')
  assert s.p.locator('#toBag').get_attribute('href').endswith('kit='+kit)
 s.shot(scratch/'drawer-fx.png')
 csv=s.ev("""()=>{
  const a=document.createElement('canvas'),cell=112;a.width=cell*8;a.height=cell*7;
  const ctx=a.getContext('2d');ctx.imageSmoothingEnabled=false;
  EbbItems.list.forEach((v,i)=>{
    const x=cell*(i%8+.5),y=cell*(Math.floor(i/8)+.5);
    const view=Voyage.forms.render(v.n,64,.067,false,.21,0),img=view.paint(.75);
    const w=img.width*98/64/Math.max(v.w,v.h);
    ctx.save();ctx.beginPath();ctx.rect(x-56,y-56,112,112);ctx.clip();
    ctx.drawImage(img,x-w/2,y-w/2,w,w);ctx.restore()
  });
  return a.toDataURL().split(',')[1]
 }""")
 (out/'icons.png').write_bytes(base64.b64decode(csv))
def overlap(s):
 s.begin('nest')
 s.at(11.13)
 s.hit(5)
 s.at(11.23)
 s.hit(3)
 s.p.mouse.move(*s.point(1))
 s.p.mouse.down(button='right')
 s.at(11.34)
 text=s.f.locator('.focusStrip').text_content()
 assert '母鹈鹕' in text,text
 if s.width==960:s.shot(out/'overlap-960.png')
 s.p.mouse.up(button='right')
 s.at(11.47)
 s.hit(1)
 s.at(11.82)
 shots=s.ev("Voyage.run.game.events.filter(e=>e.type==='fire'&&!e.side)")
 assert [e['hit'] for e in shots]==[7,13,4]
 assert shots[1]['lights'][0]['second']
 assert s.ev("Voyage.run.game.inputs.length===3")
 if s.width==960:s.shot(scratch/'three.png')
 return {'press':s.clicks,'strip':text,'hits':[e['hit'] for e in shots]}
def final(s):
 s.begin('last')
 s.at(13.16);s.hit(1)
 s.at(13.45)
 if s.quiet:
  assert s.ev("!Voyage.fighting")
 else:
  def mark():
   return s.ev("""()=>{const f=Voyage.run.game;return [f.t,f.me.hp,f.foe.hp,f.events.length,f.inputs.length,Voyage.run.stage,Voyage.run.battles.length]}""")
  start=mark()
  assert start[-3:]==[1,'report',1]
  s.p.mouse.click(*s.point(2))
  s.p.mouse.click(*s.point(1))
  s.at(14.12)
  assert start==mark()
 s.until("!Voyage.fighting&&!anim&&state.screen==='loot'",90,110)
 assert s.ev('Voyage.run.battles.length===1&&Voyage.run.report.inputs.length===1')
 s.p.locator('[data-key="pick0"]').click(force=True)
 s.until("document.querySelector('[data-key=claim]')!=null",110)
 return s.ev('Voyage.run.report.reason')
def statechange(s):
 s.begin('deep');s.at(10.29)
 dry=s.ev('Voyage.run.game.me.byId[2].sub')
 s.at(11.34);sub=s.ev('Voyage.run.game.me.byId[2].sub')
 s.at(13.66);wet=s.ev('Voyage.run.game.me.byId[2].drawn')
 assert not dry and sub and wet
 s.hit(2)
 s.at(13.99)
 assert s.ev("Voyage.run.game.events.some(e=>e.type==='fire'&&!e.side&&e.hit===3&&e.wet&&BL.tideFacts(e).drawn)")
 return [dry,sub,wet]
def run():
 reports=[]
 with sync_playwright() as pw:
  for channel,width,quiet in [('chrome',960,False),('chrome',1440,True),('msedge',1280,False)]:
   b=pw.chromium.launch(channel=channel)
   s=Desk(b,'new',width,quiet)
   try:
    if width==960:atlas(s)
    row=dict(browser=channel,version=b.version,width=width,reduce=quiet,overlap=overlap(s),state=statechange(s),settle=final(s))
    reports.append(row);print(row,flush=True)
   except Exception:
    print(s.errors,flush=True)
    s.p.screenshot(path=scratch/'controls-error.png')
    raise
   finally:s.close();b.close()
 (out/'controls.json').write_text(json.dumps(reports,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
if __name__=='__main__':run()
