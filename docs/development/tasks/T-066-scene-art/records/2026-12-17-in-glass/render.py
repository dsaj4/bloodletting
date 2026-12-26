"""Offline browser plates and live input checks. --check won't replace pictures."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
proofs = here.parents[5]/'explorations/EXP-011-scenes/demo/proofs'
opt = argparse.ArgumentParser()
opt.add_argument('--check', action='store_true')
opt.add_argument('--channel',default='chrome')
args = opt.parse_args()
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
errors,requests=[],[]

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=args.channel)
    p=browser.new_page(offline=True,viewport={'width':1600,'height':996})
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('request',lambda r:requests.append(r.url))
    p.set_default_timeout(10000)
    def click(id_):
        p.locator('#'+id_).click()
    def select(i):
        p.select_option('#record',str(i))
    def moment(i):
        p.locator('#marks button').nth(i).click()
    def see(name,what='#compare'):
        if not args.check:
            p.locator(what).screenshot(path=here/(name+'.png'))
    def size(w,h):
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(95)
    def fingerprint():
        return p.frame_locator('#desk').locator('#scene').evaluate("""c=>{
            const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
            let k=1;for(let i=0;i<a.length;i++)k=Math.imul(k^a[i],16777619);
            return k
        }""")
    def move(x,y):
        r=p.locator('#desk').bounding_box()
        p.mouse.move(r['x']+x*r['width']/1600,r['y']+y*r['height']/900)
    p.goto((here.parent/'2026-12-17-vessels/index.html').as_uri())
    p.wait_for_function("document.querySelector('#museum').ariaPressed==='true'")
    click('combat')
    original=fingerprint()

    size(1600,995)
    p.goto((here/'index.html').as_uri())
    p.wait_for_function("document.body.dataset.ready==='ok'")
    assert p.evaluate("mode==='table'&&pick===1&&Voyage.finish===1&&record.at===11.1")
    assert p.locator('#look1').get_attribute('aria-pressed')=='true'
    p.mouse.move(2,1)
    approved=fingerprint()
    assert approved!=original
    see('woodcut','#desk')
    p.evaluate("""()=>{const fn=Voyage.update;Voyage.update=(f,...args)=>{window.seen=f;fn(f,...args)}}""")
    click('four')
    select(0)
    size(1280,1515)
    p.mouse.move(10,1505)
    see('bottles')
    select(1)
    moment(5)
    see('flood')
    size(1600,995)
    p.evaluate((here/'detail.js').read_text(encoding='utf8'))
    see('detail','#detail')
    p.evaluate("document.getElementById('detail').remove()")
    moment(2)
    # Synchronized loupe follows the pointer across any one bottle.
    p.locator('.slice').nth(2).hover(position={'x':140,'y':315})
    assert p.evaluate("""wide&&new Set(tiles.map(t=>t.lens.inner.style.transform)).size===1&&lens[0]!==0""")
    click('side')
    assert p.evaluate('side===1&&tiles.every(t=>t.view.layer.querySelector(".danger"))')
    click('side')
    click('gray')
    assert p.locator('main').evaluate("m=>getComputedStyle(m).filter==='grayscale(1)'")
    click('gray')
    click('pair')
    p.select_option('#left','0')
    p.select_option('#right','4')
    assert p.evaluate('sheets().join()==="0,4"')
    p.locator('.slice').nth(1).click()
    assert p.evaluate("mode==='table'&&pick===4")
    p.mouse.move(3,1)
    alt=fingerprint()
    p.keyboard.down('Space')
    assert fingerprint()==original and alt!=original,'reference frame'
    p.keyboard.up('Space')
    assert fingerprint()==alt
    p.keyboard.press('b')
    assert p.evaluate("pick===2&&seen.t===11.1")
    see('duel','#desk')
    p.keyboard.press('a')
    assert fingerprint()==approved
    click('four')
    # Read the live stamp, including all ten orientations and every hinge pose.
    p.evaluate("""()=>{
        const hash=c=>{
          const buf=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          let k=11;for(let i=0;i<buf.length;i++)k=Math.imul(k^buf[i],16777619);return k
        };
        for(const n of Forms.order)for(const turn of BL.cards[n].wide?[false,true]:[false]){
          const ids=new Set();
          for(let look=1;look<=4;look++){
            const poses=new Set(),count=[4,12].includes(n)?30:1;
            for(let step=0;step<count;step++){
              const o=Forms.render(n,54,.05,turn,.21,step/30,look);
              const [x,y,r,b]=o.box,dx=turn?31:4,dy=BL.cards[n].wide&&!turn?31:4;
              if(Math.min(x-dx,o.w-r-1-dx,y-dy,o.w-b-1-dy)<1||o.n<1)throw Error('bounds '+[look,n,turn,step]);
              poses.add(hash(o.paint(.5)));
              if(step===0){
                ids.add(hash(o.paint(.5)));
                if(new Set([0,.5,1].map(k=>hash(o.paint(k)))).size!==3)throw Error('fill');
                const a=hash(o.paint(.55)),wet=hash(o.paint(.55,true));
                if(a===wet||a!==hash(o.paint(.55)))throw Error('wet layer')
              }
            }
            if(count>1&&poses.size<4)throw Error('hinge')
          }
          if(ids.size!==4)throw Error('identical casting')
        }
    }""")
    print('8 items, 10 orientations per finish, dry/wet, empty/half/full, 30 hinge poses OK',flush=True)
    # Compare the whole 410 x 576 projected bottle, at the backing resolution.
    # Only the presentation layer is instrumented. Each full pass reads the same state.
    samples=p.evaluate("""()=>{
      const good=Voyage.exhibit,rect=()=>tiles.map(t=>t.view.ctx.getImageData(side?543:71,0,410,576).data);
      let samples=0;
      for(const [index,r] of Duels.entries()){
        controller.select(r);
        for(const [,t] of r.marks){
          controller.seek(t);
          for(side=0;side<2;side++){
            redraw();const before=rect();
            Voyage.exhibit=(c,i,paint)=>good(c,i,()=>{Voyage.slice=null;Voyage.reuse=false;paint()});
            redraw();const after=rect();Voyage.exhibit=good;
            for(let k=0;k<4;k++){
              const a=before[k],b=after[k];
              for(let j=0;j<a.length;j++)if(a[j]!==b[j])throw Error('crop mismatch '+[index,t,side,k,j]);
              samples++
            }
          }
          side=0
        }
      }
      frameSet();return samples
    }""")
    print(samples,'in-bottle crops match full desk paint',flush=True)
    assert samples==168
    refs=[None,('bell',2),('steady',0),('elite',2)]
    click('table')
    desk=p.locator('#desk')
    battle=p.frame_locator('#desk')
    for w in [1600,1280,960]:
        size(w,w*9//16+95)
        for r,pair in enumerate(refs):
            select(r)
            assert abs(desk.bounding_box()['width']-w)<1
            p.mouse.move(2,2)
            first=None
            for i in range(5):
                click('look'+str(i) if i else 'original')
                p.locator('#seek').press('Home')
                assert p.evaluate('seen.t===0')
                moment(1)
                p.locator('#seek').press('End')
                data=p.evaluate("""()=>{
                   const {inputs,t,win,events,done,reason,me}=seen;
                   return {done,inputs,t,win,reason,left:me.hp,events}
                }""")
                assert data.pop('done')
                if first is not None:
                    assert data==first
                first=data
                if pair:
                    name,k=pair
                    ref=json.loads((proofs/(name+'.json')).read_text(encoding='utf8'))['battles'][k]
                    for field,value in data.items():
                        assert ref[field]==value,(name,field)
        print(w,'all 5 looks matched the same three battles and one test layout',flush=True)
    select(1)
    click('four')
    click('play')
    p.wait_for_function('seen.t>11.34')
    click('play')
    assert p.evaluate('seen.t>11.34')
    click('try')
    p.wait_for_function('seen.t>7.6',timeout=12000)
    move(431,335)
    p.mouse.down(button='right')
    p.wait_for_function('seen.t>8.1')
    assert '碎铃' in battle.locator('.focusStrip').inner_text() and battle.locator('.danger').is_visible()
    p.mouse.up(button='right')
    p.mouse.click(431*desk.bounding_box()['width']/1600+desk.bounding_box()['x'],
                  335*desk.bounding_box()['height']/900+desk.bounding_box()['y'])
    assert p.evaluate("seen.inputs.length===1&&seen.events.some(e=>e.type==='quake'&&e.cancel)")
    assert battle.locator('.interrupt').is_visible()
    click('back')
    assert not errors,errors
    assert all(url.startswith(('file:','data:','blob:')) for url in requests),requests
    print(browser.version,'offline OK, manually triggered a bell interruption')
    browser.close()
