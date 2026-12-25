"""Normal-motion sanctuary checks. Build temple.html first with build.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright


def check(page, axis):
    def click(key):
        page.click('[data-key="'+key+'"]')
    click(axis)
    page.wait_for_function("!anim")
    page.mouse.move(1, 1)
    before = page.evaluate("JSON.stringify(Voyage.run)")
    # Sample on and off at the same game time. Ignore the change in typography,
    # the new mark under the tray and the pulse of the blood-price control.
    samples = page.evaluate("""()=>{
        const startTime=time;
        const top=state.marks[state.axis]===2;
        const x=top?953:995, y=top?190:404;
        const offsets=state.axis?[.45,.85,1.14,1.29,1.61,2.32]:[.45,1.12,2.1];
        function crop(u,v,w,h){
            const scale=c.canvas.width/1600;
            return c.getImageData(u*scale,v*scale,w*scale,h*scale).data
        }
        function capture(){
            draw();
            return [crop(301,235,260,320),crop(x-55,y-42,110,84),crop(0,0,175,100),
                    crop(801,129,56,390)]
        }
        function changed(a,b){
            let count=0;
            for(let i=0;i<a.length;i+=4){
                if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>70)count++
            }
            return count
        }
        const samples=[];
        for(const offset of offsets){
            time=startTime;
            choose('transfer');
            time+=offset;
            const on=capture();
            choose('transfer');
            const off=capture();
            samples.push(on.map((v,i)=>changed(v,off[i])))
        }
        time=startTime;
        draw();
        return samples
    }""")
    print(axis, 'flower / item / hp meter / gap', samples, flush=True)
    assert samples[0][0] > 500 and samples[0][1] < 100
    if axis == 'bottle':
        # Between the moving petals and glass, only the short pull should
        # cross the gap. The burn reaches the glass and leaves a faint trace.
        assert samples[1][0] > 500
        assert max(samples[0][3], samples[1][3], samples[4][3], samples[5][3]) < 15
        assert min(samples[2][3], samples[3][3]) > 40
        assert samples[4][1] > 250 and samples[5][1] > 80
        assert samples[5][0] == 0
    else:
        assert samples[1][1] > 250 and samples[2][1] > 80
    assert all(s[2] == 0 for s in samples)
    assert page.evaluate("JSON.stringify(Voyage.run)") == before
    click('transfer')
    click('transfer')
    assert page.get_by_role('switch').get_attribute('aria-checked') == 'false'
    click('transfer')
    click('back')
    assert page.evaluate("JSON.stringify(Voyage.run)") == before


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(offline=True, reduced_motion="no-preference",
                            viewport=dict(width=1280, height=720))
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(12000)
    page.goto(Path(__file__).with_name('temple.html').resolve().as_uri()+'?seed=25')
    page.wait_for_function("state.screen==='temple'&&!anim")
    assert page.evaluate("state.marks.join(',')==='1,2'")
    for key in ('bottle','heart'):
        check(page, key)
    # A fast confirmation must still pay only once at the normal boundary.
    for key in ('bottle','offer1','transfer','accept'):
        page.click('[data-key="'+key+'"]')
    assert page.evaluate("anim.kind==='consecrate' && Voyage.run.hero.hp===31")
    page.evaluate("choose('accept')")
    page.wait_for_function("state.screen==='arrange'&&!anim")
    assert page.evaluate("state.heartL===26 && state.bottle===1 && state.extra===1 && state.gold===8")
    page.goto(Path(__file__).with_name('temple.html').resolve().as_uri()+'?seed=24')
    page.wait_for_function("state.screen==='temple'&&!anim")
    assert page.evaluate("state.marks[1]===1")
    check(page, 'bottle')
    assert not errors, errors
    browser.close()
