"""在离线浏览器里从现有战斗记录复演到 2A，只在此目录输出 UI 试画。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, sys
base = Path(__file__).resolve().parent
game = base.parents[5] / 'explorations/EXP-011-scenes'
os.environ.update(TEMP=str(base), TMP=str(base), NODE_DISABLE_COMPILE_CACHE='1')
check_only = '--check' in sys.argv
log = json.loads((game/'demo/proofs/elite.json').read_text(encoding='utf8'))
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome",headless=True)
    p=b.new_page(offline=True,reduced_motion="reduce",viewport={"width":1600,"height":900})
    p.set_default_timeout(6500)
    err=[]
    p.on('pageerror',lambda e:err.append(str(e)))
    p.goto((game/"demo.html").as_uri()+"?seed="+str(log["seed"]))
    p.locator("#enter").click()
    p.wait_for_function("!Front.active&&!anim&&state.screen==='map'")
    p.evaluate("""r=>{
        const g=Voyage.run;
        g.enter(r.node);
        for (const item of r.spec.items)if (!g.move(item))throw Error('move');
        g.start();
        for (const i of r.inputs)g.game.advance(i.t).click(i.uid);
        g.game.advance(Math.ceil(r.t)+1);
        if(!g.settle()||g.report.left!==r.left||!g.report.win)throw Error('replay');
        g.after();
        if(!g.reward(0))throw Error('claim');
        Voyage.sync(state);
        update();
    }""",log["battles"][0])
    p.locator('[data-key="2A"]').click()
    p.mouse.move(750,820)
    p.wait_for_function('state.screen==="shop"&&!anim')
    p.evaluate("document.getElementById('place').textContent=''")
    assert not err,err
    p.add_script_tag(content=(base/'study.js').read_text(encoding="utf8"))
    p.evaluate('source=>window.installGlyphStudy(source)',(game/'workshop/atelier.js').read_text(encoding='utf8'))
    def show(mode):
        p.evaluate('v=>window.glyphMode(v)',mode)
        p.evaluate('document.fonts.ready')
        assert not err,err

    def capture(group):
        for variant in [False, True]:
            show(variant)
            filename=group if variant else ('current' if group=='browse' else 'original-'+group)
            if not check_only:
                p.screenshot(path=base/(filename+'.png'))

    def key(name):
        return p.locator('[data-key="'+name+'"]')

    def pick(i):
        key('pick'+str(i)).click()
        p.mouse.move(750,820)
        assert p.evaluate('state.picked') == i

    def valid():
        return p.evaluate("""()=>{
            const box=document.getElementById('frame').getBoundingClientRect();
            const lines=Array.from(document.querySelectorAll('#glyphs .cluster'),e=>e.getBoundingClientRect());
            const touches=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
            return lines.length>10&&lines.every((a,i)=>a.width>0&&a.left>=box.left&&a.right<=box.right&&
                a.top>=box.top&&a.bottom<=box.bottom&&!lines.slice(i+1).some(b=>touches(a,b)));
        }""")

    assert p.evaluate('state.gold===17&&state.heartL===51.33&&state.stash.length===0')
    assert p.evaluate('specimen.shop.shelf[1].id==="VSL-0005"&&specimen.shop.shelf[4].id==="VSL-0010"')
    def bounds(group):
        for w in [1600,1280,1024]:
            p.set_viewport_size({"width":w,"height":w*9//16})
            assert valid(),(group,w)
        p.set_viewport_size({"width":1600,"height":900})

    capture('browse')
    bounds('browse')
    for i,group,price in [(1,'gold','17 3'),(4,'blood','51.33 44.33')]:
        pick(i)
        capture(group)
        assert p.locator('#glyphs .cluster').last.inner_text().split()==price.split()
        bounds(group)
        print(group, key('pick'+str(i)).get_attribute('aria-label'))
    # Only this disposable in-memory replay is affected.
    key('pick4').dblclick()
    assert p.evaluate('state.heartL===44.33&&state.gold===17&&state.stash.length===1')
    assert not err,err
    print('2A workshop study OK',b.version)
    b.close()
