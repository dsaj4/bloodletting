"""Capture the live study and compare it with the full desk. Use --check for validation only."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
os.environ.update(TEMP=str(here), TMP=str(here), NODE_DISABLE_COMPILE_CACHE='1')
opt = argparse.ArgumentParser()
opt.add_argument('--check', action='store_true')
args = opt.parse_args()
issues = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width':1440,'height':960})
    page.on('pageerror', lambda e: issues.append(e.stack))
    page.on('request', lambda r: issues.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    def load(folder):
        page.goto((folder/'index.html').as_uri())
        page.wait_for_function("document.body.dataset.ready==='ok'", timeout=10000)
    def snap(name):
        if not args.check:
            page.locator('#folio').screenshot(path=here/(name+'.png'))
    def marker(t):
        page.locator(f'[data-t="{t}"]').click()
    def values():
        return page.evaluate("cases.map(c=>parseFloat(c.rate.textContent))")
    # Compare all RGB and alpha bytes of each cropped frame with the earlier full desk.
    times = [0,2.5,4.25,4.5,4.8,5.45,6,6.7,9.75]
    load(here)
    snap('hearts')
    page.click('#bell')
    assert values()==[1.6,2.8,1.6]
    snap('pulse')
    assert page.evaluate("""()=>{
      const same=(x,y,w,h)=>{
        const [a,b,c]=cases.map(o=>o.ctx.getImageData(x,y,w,h).data);
        return a.every((v,i)=>b[i]===v&&c[i]===v)
      };
      return same(60,2,120,111)&&!same(107,119,25,30)
    }""")
    page.click('#bell')
    assert values()==[2,2.4,2.8]
    for t in [2.5,4.25,4.8,6,9.75]:
        marker(t)
        assert values()==[2,2.4,2.8 if t==4.8 else 1.6]
    assert page.evaluate("frame.events.some(e=>e.type==='fire'&&e.side===1&&e.damage>0&&e.t===9.5)")
    page.click('#blind')
    page.click('#gray')
    assert page.evaluate("""getComputedStyle(cases[0].rate).visibility==='hidden'
      &&getComputedStyle($('folio')).filter==='grayscale(1)'""")
    for w,h in [(960,540),(1280,720),(1600,900)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate("""()=>{
          const rect=$('folio').getBoundingClientRect();
          return rect.x>=-0.1&&rect.right<=innerWidth+.1&&rect.y>=0&&
            document.querySelector('footer').getBoundingClientRect().bottom<=innerHeight+1
        }"""), (w,h)
    for el in ['#gray','#blind']:
        page.click(el)
    marker(4.25)
    page.click('#play')
    page.wait_for_function('at>=4.6',timeout=5000)
    page.click('#play')
    assert page.evaluate("!playing&&at>4.25")
    page.locator('#seek').press('Home')
    assert page.evaluate('at===0')
    page.locator('#seek').press('End')
    assert page.evaluate('at===10.8')
    specs = page.evaluate("cases.map(c=>c.spec)")
    study = page.evaluate("""ts=>ts.flatMap(t=>{
      show(t);
      return cases.map(c=>c.ctx.canvas.toDataURL())
    })""", times)
    load(here.parent/'2026-12-17-in-glass')
    reference = page.evaluate("""([ts,specs])=>{
      const out=document.createElement('canvas');out.width=240;out.height=158;
      const scene=$('desk').contentDocument.getElementById('scene');
      return ts.flatMap(at=>specs.map(spec=>{
        controller.select({spec,node:'8A',inputs:[],at});
        out.getContext('2d').putImageData(scene.getContext('2d').getImageData(156,0,240,158),0,0);
        return out.toDataURL()
      }))
    }""", [times,specs])
    assert study==reference and len(study)==27
    assert not issues, issues
    print('Chrome', browser.version, 'offline / 27 full desk matches / same contraction, different flow / 3 viewports / controls passed')
    browser.close()
