"""Chrome, offline. Prove that the live shelf and desk show the same three hearts."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
proof=here.parents[5]/'explorations/EXP-011-scenes/demo/proofs'
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
parser=argparse.ArgumentParser()
parser.add_argument('--check',action='store_true')
args=parser.parse_args()
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(offline=True,viewport={'width':1536,'height':1112})
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    page.set_default_timeout(12000)
    desk=page.locator('#desk')
    battle=page.frame_locator('#desk')
    js=page.evaluate
    def load(folder):
        page.goto((folder/'index.html').as_uri())
        page.wait_for_function("document.body.dataset.ready==='ok'")
    def click(id_):
        page.locator('#'+id_).click()
    def size(w,h):
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(120)
    def shot(name,sel='#folio'):
        if not args.check:
            page.mouse.move(3,3)
            # The outer nav is laid out in fractional CSS pixels. Align the
            # captured viewport with physical pixels to avoid a strip of nav.
            rect={key:round(v) for key,v in page.locator(sel).bounding_box().items()}
            page.screenshot(clip=rect,path=here/(name+'.png'))
    def inspect():
        js("""()=>{
          const original=Voyage.update;
          Voyage.update=(f,...args)=>{window.seen=f;original(f,...args)};
        }""")
    def full():
        return battle.locator('#scene').evaluate("c=>c.toDataURL()")
    def mouse(x,y):
        area=desk.bounding_box()
        page.mouse.move(area['x']+area['width']*x/1600,area['y']+area['height']*y/900)

    load(here.parent/'2026-12-17-in-glass')
    old=full()
    load(here)
    inspect()
    assert js("t===4.35&&Voyage.recut&&!Voyage.glass&&tiles.length===3")
    shot('hearts')
    # Drag the upper models, change the material, and check the near edge
    # of the actual bottle under the same light.
    r=page.locator('.bust').nth(1).bounding_box()
    x,y=r['x']+r['width']*.5,r['y']+r['height']*.5
    front=js("tiles.map(c=>c.upper.canvas.toDataURL())")
    lower=js("tiles.map(c=>c.lower.canvas.toDataURL())")
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+98,y,steps=4);page.mouse.up()
    assert all(old!=new for old,new in zip(front,js("tiles.map(c=>c.upper.canvas.toDataURL())")))
    assert lower==js("tiles.map(c=>c.lower.canvas.toDataURL())")
    click('reset')
    assert front==js("tiles.map(c=>c.upper.canvas.toDataURL())")
    click('glass')
    assert js("Voyage.glass&&+$('choice').value===1")
    assert [old!=new for old,new in zip(lower,js("tiles.map(c=>c.lower.canvas.toDataURL())"))]==[False,True,False]
    click('glass')
    assert lower==js("tiles.map(c=>c.lower.canvas.toDataURL())")
    for name in ('pulse','glass'):
        js((here/'plates.js').read_text(encoding='utf8'),name)
        shot(name,'#print')
        js("document.getElementById('print').remove()")
    js('Voyage.glass=false;angle=0;refresh()')
    click('gray');click('blind')
    assert js("getComputedStyle($('room')).filter==='grayscale(1)'&&getComputedStyle(tiles[0].label).visibility==='hidden'")
    for w in [1600,1280,960]:
        size(w,w*9//16)
        assert js("""()=>{
          const r=$('folio').getBoundingClientRect(),p=$('room').getBoundingClientRect();
          return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=p.top-1&&r.bottom<=p.bottom+1
        }"""),w
    click('gray');click('blind')
    page.locator('[data-t="0"]').click()
    assert js("t===0")
    for tm,rate in [(2.5,1.6),(4.35,1.6),(4.76,2.8),(6.08,1.6)]:
        page.locator(f'[data-t="{tm}"]').click()
        assert js("tiles.map(c=>+c.label.dataset.rate)")==[2,2.4,rate]
    click('play')
    page.wait_for_function("t>6.51")
    click('play')
    assert js('!playing')
    page.locator('.neck').nth(1).click()
    assert js("live&&seen.me.heart===1")
    click('gallery')
    size(1600,1100)
    page.select_option('#choice','3')
    chrome=js("document.querySelector('nav').offsetHeight+document.querySelector('footer').offsetHeight")
    size(1600,900+chrome)
    assert abs(desk.bounding_box()['width']-1600)<1
    shot('duel','#desk')
    new=full()
    click('old')
    assert full()==old and new!=old
    click('old')
    assert full()==new
    page.locator('[data-t="9.75"]').click()
    assert js("seen.t===9.75")
    js('seek(11.85)')
    assert js("seen.events.some(e=>e.type==='fire'&&e.blocked>0)")
    shot('impact','#desk')
    click('gallery')
    # Inspect identical pixels, not just dimensions or a few selected colours.
    count=js("""()=>{
      let count=0;
      for(const [old,glass] of [[true,false],[false,false],[false,true]]){
        Voyage.recut=!old;Voyage.glass=glass;
        for(const at of [0,.12,2.5,4.25,4.35,4.5,4.8,5.45,6,6.7,9.5,9.75,9.96,10.3]){
          live=false;compare(at);
          for(const i of glass?[1]:[0,1,2]){
            const a=tiles[i].lower.getImageData(0,0,216,162).data;
            enter(i,false,at);
            const b=$('desk').contentDocument.getElementById('scene').getContext('2d').getImageData(168,0,216,162).data;
            if(!a.every((v,k)=>v===b[k]))throw Error('inconsistent crop '+[old,glass,i,at]);
            if(at>=.12&&i===1&&!old){
              // At y=62 table pixels the two streams must be separate.
              const ranges=[];
              for(let j=0;j<216;j++){
                const p=(124*216+j)*4;
                if(a[p]>58&&a[p]>2*a[p+1])ranges.push(j-108)
              }
              if(!ranges.some(d=>d<-19)||!ranges.some(d=>d>19)||ranges.some(d=>Math.abs(d)<12))
                throw Error('twin mouths '+at+' '+ranges.join())
            }
            count++
          }
        }
      }
      Voyage.glass=false;refresh();return count
    }""")
    assert count==98
    print(count,'matching crops, separate flows, old full table preserved, controls OK',flush=True)
    refs=[None,None,None,('bell',2),('steady',0),('elite',2)]
    for w in (1600,1280,960):
        size(w,w*9//16+chrome)
        size(w,w*9//16+js("document.querySelector('nav').offsetHeight+document.querySelector('footer').offsetHeight"))
        assert abs(desk.bounding_box()['width']-w)<1
        for i,ref in enumerate(refs):
            page.select_option('#choice',str(i))
            first=None
            for mode in (['old','new','glass'] if i==1 else ['old','new']):
                js("m=>{Voyage.glass=m==='glass';Voyage.recut=m!=='old';refresh()}",mode)
                page.locator('#seek').press('Home')
                assert js("seen.t===0")
                page.locator('#seek').press('End')
                data=js("""()=>{
                  const {inputs,t,win,events,done,reason,me}=seen;
                  return {done,inputs,t,win,reason,left:me.hp,events}
                }""")
                assert data.pop('done')
                if first is not None:
                    assert data==first
                first=data
                if ref:
                    name,k=ref
                    log=json.loads((proof/(name+'.json')).read_text(encoding='utf8'))['battles'][k]
                    assert all(log[key]==val for key,val in data.items()),(name,k)
        print(w,'3 comparison fights, glass and original, 3 real logs and all events matched',flush=True)
    page.select_option('#choice','3')
    click('try')
    page.wait_for_function('seen.t>7.6')
    mouse(431,335)
    page.mouse.down(button='right')
    page.wait_for_function('seen.t>8.1')
    assert '碎铃' in battle.locator('.focusStrip').inner_text() and battle.locator('.danger').is_visible()
    page.mouse.up(button='right')
    mouse(431,335)
    page.mouse.down();page.mouse.up()
    assert js("seen.inputs.length===1&&seen.events.some(e=>e.type==='quake'&&e.cancel)")
    assert battle.locator('.interrupt').is_visible()
    click('back')
    assert not errors,errors
    print('Chrome',browser.version,'offline manual inspect, release, interruption OK')
    browser.close()
