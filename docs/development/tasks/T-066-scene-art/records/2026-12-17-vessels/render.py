"""Capture the native offline study, validate raster bounds and compare game events."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
proofs = here.parents[5] / 'explorations/EXP-011-scenes/demo/proofs'
opt = argparse.ArgumentParser()
opt.add_argument('--check', action='store_true', help='verify without replacing evidence')
opt.add_argument('--channel', default='chrome')
args = opt.parse_args()
os.environ.update(TEMP=str(here), TMP=str(here), NODE_DISABLE_COMPILE_CACHE='1')

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=args.channel)
    p = browser.new_page(offline=True, viewport={'width':1600,'height':996})
    errors, requests = [], []
    p.on('pageerror', lambda e:errors.append(e.stack))
    p.on('request', lambda r:requests.append(r.url))
    p.set_default_timeout(10000)
    p.goto((here/'index.html').as_uri())
    p.wait_for_function('document.querySelector("#museum").ariaPressed==="true"')
    sheet, desk = p.locator('#sheet'), p.locator('#desk')
    battle = p.frame_locator('#desk')

    def snap(name, target=sheet):
        p.mouse.move(2,2)
        if not args.check:
            target.screenshot(path=here/(name+'.png'))

    def move(target,x,y):
        r=target.bounding_box()
        p.mouse.move(r['x']+x*r['width']/1600,r['y']+y*r['height']/900)

    def signature(target):
        return target.evaluate("""c=>{
          const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          let h=7;for(let i=0;i<a.length;i+=8)h=Math.imul(h^a[i],16777619);return h
        }""")

    def down(id_):
        return p.locator('#'+id_).get_attribute('aria-pressed')=='true'

    # Inspect the actual z-buffer of each cell, including every articulated pose.
    results=p.evaluate("""()=>{
      const hash=pic=>{
        const data=pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data;
        let h=7;for(let k=0;k<data.length;k+=4)h=Math.imul(h^data[k],16777619);return h
      };
      return Forms.order.flatMap(n=>(BL.cards[n].wide?[false,true]:[false]).map(turn=>{
        const span=BL.cards[n].wide,count=(n===4||n===12)?30:1;
        const marginX=span&&turn?31:4,marginY=span&&!turn?31:4;
        let room=999,pigment=9999,poses=new Set();
        for(let j=0;j<count;j++){
          const t=Forms.render(n,54,.05,turn,.21,j/30),[x,y,u,v]=t.box;
          room=Math.min(room,x-marginX,y-marginY,t.w-1-u-marginX,t.w-1-v-marginY);
          poses.add(hash(t.paint(.5)));pigment=Math.min(pigment,t.n)
        }
        const a=Forms.render(n,54,.05,turn);
        const states=new Set([0,.5,1].map(q=>hash(a.paint(q))));
        return {n,turn,room,pigment,states:states.size,poses:poses.size}
      }))
    }""")
    assert len(results)==10
    for item in results:
        assert item['room']>=1 and item['pigment']>0 and item['states']==3, item
        if item['n'] in (4,12):
            assert item['poses']>3,item
    print('8 meshes, 10 orientations, empty/half/full, bell and claw poses in bounds',flush=True)

    snap('display')
    base=signature(sheet)
    p.keyboard.down('Space')
    assert down('original') and signature(sheet)!=base
    p.keyboard.up('Space')
    assert down('remade') and signature(sheet)==base
    p.click('#compare')
    snap('matching')
    p.click('#inked')
    snap('shadow')
    assert p.locator('#fill').is_disabled()
    p.click('#museum')
    p.click('#mono')
    assert down('mono')
    p.click('#mono')
    move(sheet,605,240)
    p.mouse.click(606,240)
    assert down('zoom') and p.input_value('#which')=='4'
    for n in [3,4,8,12,1,2,5,7]:
        p.select_option('#which',str(n))
        start=signature(sheet)
        move(sheet,346,410)
        p.mouse.down()
        move(sheet,445,410)
        p.mouse.up()
        assert signature(sheet)!=start
        if n in (3,5,7):
            p.click('#swap')
            assert p.locator('#swap').inner_text()=='复位'
        if n in (4,12):
            fixed=signature(sheet)
            p.click('#motion')
            p.wait_for_timeout(102)
            assert signature(sheet)!=fixed
    p.click('#fillTest')
    p.wait_for_function("document.querySelector('#fill').value==='100'")
    p.click('#museum')

    # Observe, without changing, the information that the game sends to the player.
    p.evaluate("""()=>{
      const fn=Voyage.update;
      Voyage.update=(f,...args)=>{window.seen=f;fn(f,...args)}
    }""")
    p.click('#combat')
    assert p.input_value('#record')=='0' and down('new')
    snap('duel',desk)
    canvas=battle.locator('#scene')
    first=signature(canvas)
    p.keyboard.down('Space')
    assert down('old') and signature(canvas)!=first and battle.locator('#ink .danger').inner_text()=='0.5'
    p.keyboard.up('Space')
    assert signature(canvas)==first
    p.select_option('#record','3')
    snap('tray',desk)
    for width in (1600,1280,960):
        p.set_viewport_size({'width':width,'height':width*9//16+96})
        p.click('#return')
        assert abs(sheet.bounding_box()['width']-width)<1
        p.click('#combat')
        assert abs(desk.bounding_box()['width']-width)<1
        for i,pair in enumerate([('bell',2),('steady',0),('elite',2),None]):
            p.select_option('#record',str(i))
            before=None
            for style in ['old','new']:
                p.click('#'+style)
                p.locator('#seek').press('Home')
                assert p.evaluate('seen.t===0')
                for j in range(p.locator('#marks button').count()):
                    p.locator('#marks button').nth(j).click()
                p.locator('#seek').press('End')
                after=p.evaluate("""()=>{
                  const {inputs,t,win,events,done,reason,me}=seen;
                  return {done,inputs,t,win,reason,left:me.hp,events}
                }""")
                assert after.pop('done')
                if before is not None:
                    assert before==after
                before=after
                if pair:
                    route,battle_index=pair
                    ref=json.loads((proofs/(route+'.json')).read_text(encoding='utf8'))['battles'][battle_index]
                    for key,v in after.items():
                        assert v==ref[key],(route,key)
        print(width,'matched 3 full records and the layout test on both layers',flush=True)
    p.select_option('#record','0')
    p.click('#try')
    p.wait_for_function('seen.t>7.6',timeout=11000)
    move(desk,431,335)
    p.mouse.down(button='right')
    p.wait_for_function('seen.t>8.10')
    assert '碎铃' in battle.locator('.focusStrip').inner_text() and battle.locator('.danger').is_visible()
    p.mouse.up(button='right')
    p.mouse.down()
    p.mouse.up()
    assert p.evaluate("seen.inputs.length===1&&seen.events.some(e=>e.type==='quake'&&e.cancel)")
    assert battle.locator('.interrupt').is_visible()
    p.click('#back')
    assert not errors,errors
    assert all(url.startswith(('file:','data:','blob:')) for url in requests),requests
    print(browser.version,'manual bell interruption, no page errors, offline OK')
    browser.close()
