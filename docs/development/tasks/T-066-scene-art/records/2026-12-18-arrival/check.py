"""Offline entry checks with real input. --capture keeps the current 1A evidence."""
from pathlib import Path
from hashlib import sha256
import json, os, sys, base64, io
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
pack=here.parent/'2026-12-18-pack'
original=here.parent/'2026-12-17-demo-edition'
capture='--capture' in sys.argv
errors=[]
samples=(0,1110,1760,3020,3790,4080,4540,5490,6200)
photos={1110:'lower',4080:'hang',6200:'still',6400:'start',8450:'ready'}
report={}
contact_frames={}
contact_times=(0,1110,1760)

def expect(page,js):
    assert page.evaluate(js),(js,errors)
    assert not errors,errors

def open_map(browser,width=1280,quiet=False,touch=False,old=False):
    page=browser.new_page(offline=True,viewport=dict(width=width,height=round(width*9/16)),
                          reduced_motion='reduce' if quiet else 'no-preference',has_touch=touch)
    page.set_default_timeout(9000)
    page.on('pageerror',lambda e:errors.append(str(e.stack)))
    page.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000002)
    page.goto(((original if old else pack)/'demo.html').as_uri()+'?seed=24')
    page.locator('#enter').click(force=True)
    if not quiet:page.clock.run_for(3200)
    expect(page,'!Front.active&&!anim&&state.at==="0A"&&!Voyage.fighting&&!Voyage.run.game')
    assert page.evaluate('quiet')==quiet
    return page

def enter(p,node='1A',method='click',old=False):
    target=p.locator('[data-key="'+node+'"]')
    if method=='key':
        target.focus()
        p.keyboard.press('Enter')
    elif method=='tap':target.tap(force=True)
    else:target.click(force=True)
    if old:p.clock.run_for(1120)
    p.wait_for_selector('#duel')
    f=p.frames[-1]
    f.wait_for_load_state()
    if old:
        # The previous release scheduled its first painted frame after the sail.
        p.clock.fast_forward(32)
        expect(f,'Art.arriving&&Game.run.stage==="prep"&&!Game.run.game')
    else:
        expect(f,"""Game.run===parent.Voyage.run&&Game.run.stage==='fight'&&!Game.run.editable&&
            parent.Voyage.fighting&&Game.run.game.t===0&&!Game.run.game.inputs.length&&
            !document.querySelector('#rig,[data-do=start],[data-id=go]')""")
        assert p.evaluate('Voyage.run.path.join()')==node
    return f

def frozen(f):
    expect(f,"""Art.arriving&&document.querySelector('#stage').dataset.place==='arrival'&&
        !document.querySelector('#passage').hidden&&!!document.querySelector('#passage').offsetWidth&&
        ['tools','ink','page'].every(id=>!document.getElementById(id).offsetWidth)&&
        !Game.run.editable&&Game.run.game.t===0&&Game.run.game.inputs.length===0&&
        [Game.run.game.me,Game.run.game.foe].every(s=>s.pool===0&&s.groups.every(g=>g.v===0))""")

def started(f):
    expect(f,"""!Art.arriving&&Game.run.stage==='fight'&&!Game.run.editable&&
        document.querySelector('#stage').dataset.place==='fight'&&
        document.querySelector('#passage').hidden&&document.querySelector('#ink').offsetWidth>0&&
        !document.querySelector('#rig,[data-do=start],[data-id=go]')&&
        !Game.run.game.inputs.length&&Game.run.game.t===0""")

def sample(browser,old):
    p=open_map(browser,old=old)
    f=enter(p,old=old)
    p.mouse.move(4,6)
    hashes={}
    last=0
    for t in (samples if old else (*samples,6380,6400,6800,8450)):
        if t>last:p.clock.fast_forward(t-last)
        last=t
        if t in samples:
            pixels=f.evaluate("document.getElementById('scene').toDataURL()")
            hashes[t]=sha256(pixels.encode('ascii')).hexdigest()
            if t in contact_times:
                rgba=base64.b64decode(pixels.split(',')[1])
                image=Image.open(io.BytesIO(rgba)).convert('RGB')
                if old:
                    contact_frames[t]=image
                else:
                    # Only the old contact shadows may differ. Nothing above
                    # the table, including the incoming bodies, may change.
                    bounds=ImageChops.difference(image,contact_frames[t]).getbbox()
                    print('changed contact pixels at',t,bounds,flush=True)
                    assert bounds and bounds[1]>=430 and bounds[3]<=558,(t,bounds)
                    if t==1760:assert bounds[0]>=510,(t,bounds)
        if old:continue
        if t<6400:
            frozen(f)
            expect(f,'Game.run.game.me.hp===60&&Game.run.game.foe.hp===54')
        elif t==6400:started(f)
        elif t==6800:
            expect(f,"Math.abs(Game.run.game.t-.4)<.01&&Math.abs(Game.run.game.me.byId[1].v-.8)<.01")
        else:
            expect(f,"""BL.full(Game.run.game.me.byId[1])&&!Game.run.game.inputs.length&&
                  Game.run.game.events.some(e=>e.type==='ready'&&e.side===0&&e.t===2)""")
        if capture and t in photos:p.screenshot(path=here/(photos[t]+'.png'))
    if not old:
        x,y=f.evaluate("()=>{const l=Art.layout(Game.run.game.me,0);return [l.X(3)*.8,l.Y(5)*.8]}")
        p.mouse.click(x,y)
        expect(f,"Game.run.game.inputs.length===1&&Game.run.game.events.some(e=>e.type==='fire'&&!e.side)")
    p.close()
    return hashes

def skip_case(browser,kind,width,node):
    touch=kind=='tap'
    p=open_map(browser,width,kind=='reduce',touch)
    f=enter(p,node,'tap' if touch else 'key' if kind=='Enter' else 'click')
    if kind!='reduce':
        frozen(f)
        hp=f.evaluate('[Game.run.game.me.hp,Game.run.game.foe.hp]')
        p.clock.fast_forward(1190)
        # Pressing in the bottle during the entrance cannot edit or release a piece.
        before=p.evaluate('JSON.stringify(Voyage.run.hero.items)')
        p.mouse.move(width*.28,width*.24)
        p.mouse.down()
        p.mouse.move(width*.4,width*.35,steps=4)
        p.mouse.up()
        p.mouse.click(width*.28,width*.24,button='right')
        p.keyboard.press('b')
        p.clock.fast_forward(1150)
        frozen(f)
        assert before==p.evaluate('JSON.stringify(Voyage.run.hero.items)')
        if kind in ('tap','click'):
            button=f.locator('#passage')
            if touch:button.tap(force=True)
            else:button.click(force=True)
        else:p.keyboard.press(kind)
        p.clock.fast_forward(32)
        assert hp==f.evaluate('[Game.run.game.me.hp,Game.run.game.foe.hp]')
    started(f)
    p.clock.fast_forward(250)
    expect(f,"Math.abs(Game.run.game.t-.25)<.01&&!Game.run.game.inputs.length")
    p.close()
    print(kind,width,node,'automatic handoff OK',flush=True)

def main():
    with sync_playwright() as api:
        for channel in ['chrome','msedge']:
            browser=api.chromium.launch(channel=channel)
            print(channel,browser.version,flush=True)
            if channel=='chrome':
                reference=sample(browser,True)
                current=sample(browser,False)
                assert len(set(reference.values()))==len(samples)
                assert tuple(t for t in samples if current[t]!=reference[t])==contact_times
                report=dict(seed=24,node="1A",width=1280,height=720,browser=browser.version,
                            sha256_canvas_data_url_by_ms=current)
                print(len(current)-len(contact_times),'exact canvases, 3 contact regions, 6.4 s, first ready and cast OK',flush=True)
                cases=[('Space',1440,'1A'),('Enter',1280,'1B'),('click',960,'1A')]
            else:
                cases=[('Escape',1024,'1B'),('tap',844,'1A'),('reduce',960,'1B')]
            for args in cases:skip_case(browser,*args)
            browser.close()
    assert not errors,errors
    if capture:(here/'frames.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')

if __name__=='__main__':main()
