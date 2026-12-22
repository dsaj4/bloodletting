"""Offline comparison of the two special nodes with the pinned r1 game."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

here = Path(__file__).resolve().parent
out = here.parents[1]/'.tmp/rites'
out.mkdir(parents=True,exist_ok=True)


def check(browser, file, touch, updated, balance=False):
    width = 1024 if touch else 1280
    page = browser.new_page(offline=True, has_touch=touch, reduced_motion='reduce',
                            viewport=dict(width=width,height=width*9//16))
    errors, trace = [], []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    page.goto(file.resolve().as_uri()+'?seed=24'+('&temple=balance' if balance else ''))
    click = page.tap if touch else page.click
    click('#enter')
    wait, ev = page.wait_for_function, page.evaluate
    wait("!Front.active&&!anim")
    def record():
        if updated and ev("state.screen==='temple'"):
            assert ev("""()=>[...ui.querySelectorAll('.oracle,.oracle>*,.answer,.answer>*,.question,.returnValue,.verse,.verse>*')]
                .every(e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1)""")
        sample=ev("""()=>[state.screen,state.heartL,state.gold,state.maxL,state.extra,
            state.heart,state.bottle,state.marks,state.armed,state.axis,state.picked,Voyage.run.stash.map(m=>m.n),
            Array.from(document.querySelectorAll('[data-key]'),e=>[e.dataset.key,e.style.cssText,e.getAttribute('aria-disabled')])]""")
        # The old balance reversed the two actions within r1 rectangles.
        # The litany has new, vertically arranged rectangles. Compare state, focus
        # order of the two replies and availability separately from the geometry.
        if updated and sample[0]=='temple' and ev('state.axis===null'):
            entry=[b for b in sample[-1] if b[0] in ('heart','bottle')]
            assert [b[0] for b in entry]==['bottle','heart']
            assert '身体' in page.locator('[data-key=bottle]').inner_text()
            assert '灵魂' in page.locator('[data-key=heart]').inner_text()
            if balance:
                entry[0][0],entry[1][0]='heart','bottle'
        if not balance and sample[0]=='temple':
            if updated:
                assert ev("""()=>{
                    const nodes=[...ui.querySelectorAll('.verse.hit')];
                    const rect=e=>e.getBoundingClientRect();
                    const bounds=rect(stage);
                    const options=nodes.filter(e=>e.matches('.reply,.keep'));
                    return options.length===(state.axis===null?2:3) &&
                        options.every((el,i)=>!i||rect(el).top>=rect(options[i-1]).bottom) &&
                        nodes.every((el,i)=>{
                            const r=rect(el);
                            const mid=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
                            return mid?.closest('[data-key]')===el && r.left>=bounds.left+bounds.width*.53 &&
                              r.right<=bounds.right && r.top>=bounds.top && r.bottom<=bounds.bottom &&
                              nodes.slice(i+1).every(other=>{
                                  const b=rect(other);
                                  return r.bottom<=b.top||b.bottom<=r.top||r.left>=b.right||r.right<=b.left
                              })
                        })
                }""")
            sample[-1]=sorted([key, None if key in ('bottle','heart','offer0','offer1','offer2',
                'accept','back','transfer','leave') else style, disabled] for key,style,disabled in sample[-1])
        trace.append(sample)
    def visit(node, hp=31):
        # Reset between branches. Only the approach path and starting hp are shortened.
        ev("""([node,hp])=>{
          state=Journey.reset();
          const r=Voyage.run;
          r.hero.hp=hp;r.open=[node];Voyage.sync(state);
          if(!Journey.pass(state,node))throw Error(node);
          cross(false)
        }""",[node,hp])
        record()
    def press(*keys):
        for key in keys:
            click('[data-key="'+key+'"]')
            wait('!anim')
            record()
    def shot(name):
        if not touch and not balance:
            page.mouse.move(1,1)
            page.wait_for_timeout(250)
            dest=out/(name+('-new' if updated else '-old')+'.png')
            frame = page.screenshot(path=dest)
            if name in ('tide','temple'):
                assert frame == page.screenshot()
    def flower():
        # Sample the hollow and the lower petals at rest in reduced motion.
        return ev('''()=>{
            const canvas=document.getElementById('paint'), ctx=canvas.getContext('2d');
            const k=canvas.width/1600;
            function average(x,y,w,h,channel){
                const data=ctx.getImageData(x*k,y*k,w*k,h*k).data;
                let total=0;
                for(let i=channel;i<data.length;i+=4)total+=data[i];
                return Math.round(total*4/data.length)
            }
            return [average(335,494,198,92,0),average(412,352,44,114,2)]
        }''')
    visit('5C',7)
    assert page.locator('[data-key=seal]').is_disabled()
    press('leave')
    assert ev('state.heartL===7 && state.screen==="map"')
    visit('5C')
    shot('tide')
    press('gift','claw')
    assert ev('!state.armed && state.heartL===31')
    press('claw')
    shot('raised')
    press('seal')
    assert ev('state.heartL===24 && Voyage.run.stash.length===2')
    visit('4A')
    shot('temple')
    litany=updated and not balance
    if litany:
        page.mouse.move(1,1)
        idle=flower()
        if not touch:
            for key,channel in [('bottle',0),('heart',1)]:
                page.hover('[data-key='+key+']')
                assert flower()[channel]>idle[channel]
                page.screenshot(path=out/('focus-'+key+'.png'))
    press('heart')
    assert ev('state.axis===0')
    shot('hearts')
    if litany:
        spirit=flower()
    press('back','bottle')
    assert ev('state.axis===1')
    shot('bottles')
    if litany:
        body=flower()
        print('lower red / central blue',idle,body,spirit,flush=True)
        assert body[0]>idle[0] and spirit[1]>idle[1]
        assert body[0]>spirit[0] and spirit[1]>body[1]
    press('offer2')
    if updated:
        assert '退仓' in page.locator('.returnValue').inner_text()
        shot('litany-selected')
    press('offer2')
    press('back','leave')
    assert ev('state.heartL===31 && state.screen==="map"')
    visit('4A',5)
    press('bottle')
    assert page.locator('[data-key=transfer]').is_disabled()
    press('back','leave')
    for axis in ('heart','bottle'):
        visit('4A')
        press(axis,'transfer')
        if updated:
            assert '心血' in page.locator('.detail' if not balance else '.oracle').inner_text()
        press('accept')
        assert ev('state.heartL===26')
        press('offer0','accept')
        assert ev('state.screen==="map"')
        visit('4A')
        press(axis,'offer1','accept')
        assert ev('state.screen==="arrange" && state.gold===8')
        press('ready')
        assert ev('state.screen==="map"')
    assert not errors,errors
    page.close()
    print(file.name,width,len(trace),flush=True)
    return trace


with sync_playwright() as api:
    b=api.chromium.launch(channel='chrome')
    for touch in (False,True):
        balance='--balance' in sys.argv
        reference=check(b,Path(sys.argv[1])/'public/index.html',touch,False,balance)
        assert reference==check(b,here/'play.html',touch,True,balance)
    b.close()
