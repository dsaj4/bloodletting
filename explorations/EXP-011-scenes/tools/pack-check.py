"""Functional test against the offline review; --capture also writes the plates."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'pack'/'proofs'/'frames'
capture='--capture' in sys.argv
if capture:OUT.mkdir(parents=True,exist_ok=True)
shots,states,errors=[],[],[]
def expect(label,expr):
    assert p.evaluate(expr),(label,expr,p.evaluate('state'))
    states.append(dict(case=label,**p.evaluate("""()=>({...Journey.view(state),
        picked:state.picked,back:state.back?.screen,items:state.units?.map(m=>[m.id,m.x,m.y,m.r,m.slot])})""")))
    print(label,flush=True)

def shot(key):
    if not capture:return
    p.screenshot(path=OUT/(key+'.png'),clip=dict(x=0,y=0,width=1600,height=900))
    shots.append(key)
def key(k):
    return p.locator('[data-key="'+k+'"]')
def wait(ms=48):
    p.mouse.move(7,770)
    p.clock.run_for(ms)
def click(*keys):
    for k in keys:
        key(k).click(force=True);wait()
def press(k):
    p.keyboard.press(k);wait()
def cell(i,j):
    return p.evaluate('([i,j])=>Refit.frame(state).cell(i,j)',[i,j])
def pocket(i):
    return p.evaluate('i=>Refit.frame(state).slots[i].slice(0,2)',i)
def lift(k,x,y):
    a=key(k).bounding_box()
    p.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2)
    p.mouse.down();p.mouse.move(x,y,steps=8);p.clock.run_for(55)
    assert p.evaluate('drag?.moving')
def down():
    p.mouse.up();wait(475)
def jump(id):
    p.locator('#'+id).click(force=True);wait(560)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    p=browser.new_page(viewport=dict(width=1600,height=950),offline=True)
    p.set_default_timeout(3800)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    p.clock.install(time=1700000000);p.clock.pause_at(1700000002)
    p.goto((ROOT/'pack'/'index.html').as_uri(),wait_until='commit')
    p.wait_for_url('**/index.html#pack')
    wait(1730)
    expect('shop-preset',"state.screen==='arrange' && state.back.screen==='map' && state.gold===4 && state.heartL===44.33 && state.units.length===6")
    assert not any(ch.isalpha() for ch in p.locator('#stage').inner_text())
    shot('pack');press('g');shot('pack-gray');press('g')
    click('VSL-0003');shot('pick')
    press('i');expect('inspect',"state.details && state.picked==='VSL-0003'")
    shot('inspect')
    click('details')
    lift('VSL-0003',*cell(3,4))
    expect('hover-only',"""!state.units[3].x && !state.history.length &&
       Refit.projection(state,Refit.frame(state),hover,drag).layout.byId['VSL-0003'].cap===12""")
    shot('merge')
    p.keyboard.press('q');p.clock.run_for(50);shot('flip')
    down()
    expect('commit-left',"state.units[3].r===1 && state.units[3].y===4 && Rite.flow(state)[1].col===1")
    press('r')
    expect('right',"state.units[3].r===0 && Rite.flow(state)[1].col===4 && state.history.length===2")
    press('u');expect('undo',"state.units[3].r===1 && state.history.length===1 && state.future.length===1")
    press('y');expect('redo',"state.units[3].r===0 && !state.future.length")
    lift('VSL-0008',*cell(3,4));shot('collision');down()
    expect('overlap-rejected',"!state.units[5].x && state.history.length===2")
    lift('VSL-0008',*cell(3,2))
    p.keyboard.press('Escape');p.mouse.up();wait()
    expect('escape-drag',"!drag && !state.units[5].x && state.history.length===2")
    click('cell-3-2');wait(62);shot('flight');wait(456)
    expect('four-connected',"Bloodlines.preview(state).byId['VSL-0005'].members.size===4 && Bloodlines.preview(state).byId['VSL-0005'].cap===20")
    shot('linked');press('g');shot('linked-gray');press('g')
    click('dock');wait(531)
    lift('VSL-0004',*pocket(3));down()
    expect('pocket-free',"state.units[4].slot===3 && state.stash.length===2")
    lift('VSL-0004',*pocket(0));down()
    expect('pocket-swap',"state.units[4].slot===0 && state.units[5].slot===3")
    click('pocket-1');wait(486)
    expect('pocket-click',"state.units[4].slot===1 && state.units[5].slot===3")
    press('b');wait(720)
    expect('return',"state.screen==='map' && state.gold===4 && state.heartL===44.33 && Estuary.scroll===226")
    press('b');wait(307)
    expect('reopen',"state.units[4].slot===1 && state.units[5].slot===3 && state.units[3].y===4 && !state.history.length")
    click('core');shot('core')
    click('shell');shot('glass')
    press('m')
    press('Escape')
    jump('reset')
    click('pack','VSL-0003','cell-4-5','ready','2B','gift','pack')
    expect('trial-locked',"Refit.fixed(state)&&state.armed&&!document.querySelector('.unit')")
    click('VSL-0003');press('q');press('u')
    expect('locked-no-move',"state.units[3].r===0 && state.units[3].x===4 && !state.history.length")
    shot('locked')
    press('Escape');expect('trial-held',"state.screen==='blade' && state.armed")
    click('seal','3C','hone','VSL-0002','pack','VSL-0009','cell-1-5','ready')
    expect('garden-held',"state.screen==='rest' && state.target==='VSL-0002' && state.picked==='hone'")
    click('tend','4B','bottle','offer2','pack','ready')
    expect('temple-held',"state.screen==='temple' && state.axis===1 && state.picked===2 && Rite.plan(state,2).retreat.length===2")
    click('accept')
    expect('retreat',"state.stash.length===2 && state.units[4].y===5 && Journey.items(state)[2].value===8")
    shot('narrow');press('g');shot('narrow-gray');press('g')
    click('VSL-0002','cell-2-5','VSL-0005','rotate')
    expect('post-refit',"state.units[1].r===1 && state.units[2].y===5")
    shot('narrow-set')
    click('dock','VSL-0002','dock','VSL-0009','dock','VSL-0001','dock','ready')
    expect('over-locked',"state.screen==='arrange' && state.stash.length===5 && state.gold===20")
    shot('excess')
    click('VSL-0009','melt');shot('melt')
    press('Escape');expect('cancel-melt',"!state.recycle && state.gold===20 && state.units.length===5")
    click('melt','burn');press('u')
    expect('burn-final',"state.gold===26 && state.units.length===4 && !state.history.length && !state.future.length")
    click('ready');expect('forced-return',"state.screen==='map' && state.at==='4B' && state.bottle===2")
    jump('reset')
    click('2A','forge','pack','VSL-0003','melt','burn','ready')
    expect('melted-no-forge',"state.screen==='shop' && state.picked===null && !Journey.smith(state) && state.gold===16")
    assert key('forge').count()==0 and key('pay').count()==0
    key('pick0').dblclick(force=True);click('pack');shot('twins')
    click('VSL-0005~2','cell-2-5','rotate')
    expect('two-hammers',"state.units[1].y===3 && state.units[3].y===5 && !state.units[3].r")
    click('cell-4-4')
    click('rotate')
    expect('independent-rotation',"!state.units[1].r && state.units[3].r===1")
    shot('pair')
    jump('reset')
    click('2A','pick3','pack','VSL-0001','dock','melt','burn','ready')
    expect('shop-held',"state.screen==='shop' && state.picked===3 && state.gold===16")
    key('pick3').dblclick(force=True);click('pack','RLC-0003','cell-4-3')
    expect('relic',"state.gold===0 && Bloodlines.preview(state).relics[0].targets.size===2")
    shot('rays');click('details');shot('rays-info')
    jump('reset')
    click('pack','VSL-0003')
    key('VSL-0003').click(button='right',force=True)
    expect('right-click',"state.units[3].r===1")
    press('u');press('Shift+u');expect('shift-u',"state.units[3].r===1")
    jump('reset')
    for k in ['2B','leave','3C','pack','VSL-0003','cell-2-4','ready','grow','tend','4B','heart','offer1','accept']:
        key(k).focus();press('Enter')
    expect('keyboard-only',"state.heart===1 && state.units[3].x===2 && state.heartL===46 && state.maxL===60")
    shot('split')
    jump('luggage')
    click('VSL-0001','dock','VSL-0002','dock','VSL-0005','dock')
    expect('expanded-width',"state.stash.length===6 && Refit.frame(state).slots.length===6")
    shot('six')
    lift('VSL-0003',*cell(3,4));down()
    lift('VSL-0005',*cell(2.5,3));down()
    expect('fold-back',"state.stash.length===4 && state.units[3].y===4 && state.units[1].x===2")
    jump('temple');click('bottle','offer1','accept')
    expect('wide',"state.screen==='arrange' && state.bottle===1")
    shot('wide')
    # Compare the actual mesh draw commands, including orientation and scale.
    # Secondary appearances in the rotating inspection lens are excluded.
    measured=p.evaluate("""()=>{
      const drawMesh=vessel,out=[];
      try{
        const s={...state,units:[],stash:[],picked:null,details:false,history:[],future:[]};
        for(const bottle of [0,1,2])for(const [id,v] of Object.entries(packSample)){
          s.bottle=bottle;
          for(const r of (v.spout||v.wide?[0,1]:[0])){
            let sample=null;
            const frames=[];
            for(const equipped of [true,false]){
              const m={id,wide:v.wide,spout:v.spout||0,r,slot:0,x:equipped?1:0,y:equipped?2:0};
              s.units=[m];s.stash=equipped?[]:[id];sample=null;
              const b=Refit.frame(s),[u,w]=b.where(m);
              vessel=(...args)=>{
                const tr=c.getTransform();
                if(args[0]===id && Math.abs(tr.e/.75-u)<2 && Math.abs(tr.f/.75-w)<18)
                  sample=[...args.slice(3,6),tr.a,tr.b,tr.c,tr.d]
              };
              Refit.paint(s,0,'',null,null);
              frames.push(sample)
            }
            out.push({id,bottle,r,main:frames[0],pocket:frames[1]})
          }
        }
      }finally{vessel=drawMesh;draw()}
      return out
    }""")
    assert len(measured)==54 and all(m['main'] and m['main']==m['pocket'] for m in measured),measured
    print('Matched projection, turn and scale for',len(measured),'placements')
    for w,h in [(1280,720),(1024,768),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h));p.evaluate('fit()')
        jump('luggage')
        for k in ['VSL-0004','cell-1-4','ready','pack']:
            key(k).click(force=True);wait()
        expect('viewport-'+str(w),"state.units[4].x===1 && state.units[4].y===4 && state.screen==='arrange'")
        assert p.evaluate("frame.getBoundingClientRect().right<=innerWidth+.1")
    touch=browser.new_page(viewport=dict(width=844,height=390),offline=True,has_touch=True,reduced_motion='reduce')
    touch.on('pageerror',lambda e:errors.append(str(e)))
    touch.goto((ROOT/'index.html').as_uri()+'#refit')
    for k in ['VSL-0002','cell-2-5','VSL-0005','rotate','ready','pack','details']:
        touch.locator('[data-key="'+k+'"]').tap()
    assert touch.evaluate("state.details && state.units[1].r===1 && state.units[2].y===5 && state.gold===20")
    assert not errors,errors
    print('Edge',browser.version,len(states),'states, touch OK, frames',len(shots))
    if capture:
        (OUT/'checks.json').write_text(json.dumps(dict(states=states,models=measured,frames=shots,engine=browser.version,touch=True,offline=True,errors=errors),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    browser.close()
