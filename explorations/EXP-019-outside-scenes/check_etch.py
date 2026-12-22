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
        const x=state.axis?953:995, y=state.axis?190:404;
        function crop(u,v,w,h){
            const scale=c.canvas.width/1600;
            return c.getImageData(u*scale,v*scale,w*scale,h*scale).data
        }
        function capture(){
            draw();
            return [crop(301,235,260,320),crop(x-55,y-42,110,84),crop(0,0,175,100)]
        }
        function changed(a,b){
            let count=0;
            for(let i=0;i<a.length;i+=4){
                if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>70)count++
            }
            return count
        }
        const samples=[];
        for(const offset of [.45,1.12,2.1]){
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
    print(axis, 'flower / item / hp meter', samples, flush=True)
    assert samples[0][0] > 500 and samples[0][1] < 100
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
    assert not errors, errors
    browser.close()
