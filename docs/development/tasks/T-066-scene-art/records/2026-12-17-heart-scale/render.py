"""Chrome, offline. Test the heart projection on the live table and output the review frames."""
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
    page=browser.new_page(offline=True,viewport={'width':1600,'height':1100})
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
        page.wait_for_function("""()=>{
          const scene=$('desk').contentDocument.getElementById('scene');
          return Math.abs(scene.getBoundingClientRect().width-$('desk').getBoundingClientRect().width)<2
        }""")
    def shot(name,sel='#desk'):
        if not args.check:
            page.mouse.move(3,3)
            # The outer nav is laid out in fractional CSS pixels. Align the
            # captured viewport with physical pixels to avoid a strip of nav.
            rect={key:round(v) for key,v in page.locator(sel).bounding_box().items()}
            page.screenshot(clip=rect,path=here/(name+'.png'))
    def full():
        return battle.locator('#scene').evaluate("c=>c.toDataURL()")
    def silhouettes():
        # Read the two separately rendered jars and hearts before mixing in
        # the shadow, jets or shields. Measure in 1600 x 900 screen units.
        return battle.locator('#scene').evaluate("""()=>{
          const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage,items=[];
          ctx.drawImage=function(c,x,y,w,h){
            const jar=w===224&&x===-112,heart=Math.abs(w-88)<1;
            if(arguments.length===5&&(jar||heart)&&this.canvas.width===1024){
              const m=this.getTransform(),pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
              let l=c.width,r=0,t=c.height,b=0;
              for(let i=0;i<c.width;i++)for(let j=0;j<c.height;j++){
                if(pixels[(i+j*c.width)*4+3]<128)continue;
                // Pick up the central arterial arch without the hanging chains.
                if(jar||Math.abs(i/c.width-.5)<.149)t=Math.min(t,j);
                b=Math.max(b,j);
                if(jar||(j>c.height*.31&&j<c.height*.72)){
                  l=Math.min(l,i);r=Math.max(r,i)
                }
              }
              items.push([Math.round((r-l+1)*w/c.width*Math.abs(m.a)*1600/1024),
                          Math.round((b-t+1)*h/c.height*m.d*1600/1024)])
            }
            return draw.apply(this,arguments)
          };
          try{parent.document.querySelector('[data-p][aria-pressed=true]').click()}
          finally{ctx.drawImage=draw}
          return items
        }""")
    def mouse(x,y):
        area=desk.bounding_box()
        page.mouse.move(area['x']+area['width']*x/1600,area['y']+area['height']*y/900)

    load(here.parent/'2026-12-17-heart-forms')
    page.select_option('#choice','3')
    control={}
    for t in (2.5,4.45,11.1,11.64,11.85):
        js("t=>game.seek(t)",t)
        control[t]=full()
    load(here)
    assert js("percent===140&&frame.t===11.1")
    click('all')
    shot('comparison','#plate')
    click('gray')
    assert js("getComputedStyle($('room')).filter==='grayscale(1)'")
    click('gray')
    page.locator('#plate button').nth(2).click()
    assert js("!four&&percent===140")
    page.mouse.move(1,1)
    page.keyboard.down('Space')
    assert js('peek&&Voyage.view.percent===100')
    assert full()==control[11.1]
    page.keyboard.up('Space')
    assert js('!peek&&Voyage.view.percent===140')
    page.keyboard.press('a')
    assert js('percent===120')
    page.keyboard.press('c')
    assert js('percent===160')
    page.locator('#size').press('ArrowLeft')
    assert js('percent===159&&Voyage.view.percent===159')
    page.locator('[data-p="140"]').click()
    page.locator('[data-t="4.45"]').click()
    shot('duel')
    page.locator('[data-t="11.64"]').click()
    assert js("frame.events.some(e=>e.type==='fire'&&e.blocked>0)")
    shot('impact')
    page.select_option('#record','4')
    assert js('Voyage.glass&&frame.me.heart===1')
    shot('glass')
    page.select_option('#record','0')
    for t,img in control.items():
        js("t=>{show(100);game.seek(t)}",t)
        assert full()==img,('original',t)
    print('Original projection matches the previous heart review at',len(control),'times',flush=True)
    for i in [0,3,4]:
        page.select_option('#record',str(i))
        js('game.seek(4.45)')
        for n in ([100,120,140,160] if i==0 else [140]):
            js('n=>show(n)',n)
            jar,other,left,right=silhouettes()
            assert jar==other and abs(left[1]/jar[1]-.28*n/100)<.015
            print('4.45s',i,n,'jar',jar,'hearts',left,right,flush=True)
    # Compare each tile (including its separate UI pass) against a re-rendered
    # single view. Check that two jets remain visible at the neck in both casts.
    count=0
    for scene,marks in [(0,[2.5,4.45,4.7,11.10,11.64,11.85,13.48]),
                        (1,[4.15]),(2,[9.4]),(3,[.3,2.5,4.35,4.7,6.1,9.75]),
                        (4,[.3,2.5,4.35,4.7,6.1,9.75]),(5,[4.45])]:
        page.select_option('#record',str(scene))
        for t in marks:
            count+=js("""t=>{
              show(0);game.seek(t);
              const doc=$('desk').contentDocument;
              const grid=panels.map(c=>{
                if(frame.me.heart===1){
                  const v=c.view,y=Math.round((62+v.dy)*v.zoom*2);
                  const mid=Math.round((256-(256-138)*v.zoom)*2);
                  const data=c.ctx.getImageData(mid-58,y,116,1).data,xs=[];
                  for(let i=0;i<116;i++){
                    if(data[4*i]>58&&data[4*i]>2*data[4*i+1])xs.push(i-58)
                  }
                  const tip=v.zoom*v.factor*13.3*2;
                  for(const s of [-1,1])if(!xs.some(x=>Math.abs(x-s*tip)<6))
                    throw Error('missing stream '+t+' '+v.percent+' '+xs);
                  if(xs.some(x=>Math.abs(x)<12))throw Error('merged streams');
                }
                return [c.ctx.canvas.toDataURL(),c.overlay.innerHTML]
              });
              sizes.forEach((n,i)=>{
                show(n);
                if(grid[i][0]!==doc.querySelector('#scene').toDataURL()||
                   grid[i][1]!==doc.querySelector('#ink').innerHTML)
                  throw Error('mismatch '+[i,n,t]);
              });
              return grid.length
            }""",t)
    print(count,'individual canvases and HUDs match grid. 48 twin outlets OK',flush=True)
    page.select_option('#record','0')
    click('play')
    page.wait_for_function("frame.t>11.4")
    click('play')
    assert js('!playing')
    refs=[('bell',2),('steady',0),('elite',2),None,None,None]
    for w in [1600,1280,960]:
        size(w,w*9//16)
        click('all')
        assert js("""()=>{
          const r=$('plate').getBoundingClientRect(),p=$('room').getBoundingClientRect();
          return four&&r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=p.top-1&&r.bottom<=p.bottom+1
        }"""),w
        click('all')
        chrome=js("document.querySelector('nav').offsetHeight+document.querySelector('footer').offsetHeight")
        size(w,w*9//16+chrome)
        page.wait_for_function('w=>Math.abs($("desk").getBoundingClientRect().width-w)<1',arg=w)
        for i,ref in enumerate(refs):
            page.select_option('#record',str(i))
            first=None
            for n in (100,120,140,160):
                page.locator(f'[data-p="{n}"]').click()
                page.locator('#seek').press('Home')
                assert js("frame.t===0")
                page.locator('#seek').press('End')
                data=js("""()=>{
                  const {inputs,t,win,events,done,reason,me}=frame;
                  return {done,inputs,t,win,reason,left:me.hp,events}
                }""")
                assert data.pop('done')
                if first is not None:
                    assert data==first
                first=data
                if ref:
                    name,k=ref
                    log=json.loads((proof/(name+'.json')).read_text(encoding='utf8'))['battles'][k]
                    assert all(log[key]==v for key,v in data.items()),(name,k)
        print(w,'4 projections, 6 loadouts, 3 replay logs matched',flush=True)
    page.select_option('#record','0')
    page.locator('[data-p="140"]').click()
    click('try')
    page.wait_for_function('manual&&frame.t>7.6')
    x,y=js("()=>[800+(431.25-800)*Voyage.view.zoom,335*Voyage.view.zoom+Voyage.view.offset]")
    mouse(x,y)
    page.mouse.down(button='right')
    page.wait_for_function('frame.t>8.1')
    assert '碎铃' in battle.locator('.focusStrip').inner_text() and battle.locator('.danger').is_visible()
    page.mouse.up(button='right')
    mouse(x,y)
    page.mouse.down();page.mouse.up()
    assert js("frame.inputs.length===1&&frame.events.some(e=>e.type==='quake'&&e.cancel)")
    assert battle.locator('.interrupt').is_visible()
    click('try')
    assert js("!manual&&frame.t===11.1")
    assert not errors,errors
    print('Chrome',browser.version,'offline manual inspect, release, interruption OK')
    browser.close()
