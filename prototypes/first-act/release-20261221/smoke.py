"""Chrome / Playwright smoke check on the two release files. Optional battle logs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import sys
import hashlib

here = Path(__file__).resolve().parent
root = Path(sys.argv[1])
logs = [json.loads(Path(p).read_bytes()) for p in sys.argv[2:]]
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    for file, expected in json.loads((here / 'sha256.json').read_bytes()).items():
        path = root / file
        assert hashlib.sha256(path.read_bytes()).hexdigest() == expected
        page = browser.new_page(offline=True, viewport={'width':1024,'height':576})
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('requestfailed', lambda req: errors.append(req.url[:100]))
        page.on('request', lambda req: errors.append(req.url[:100]) if req.url.startswith(('http:', 'https:')) else None)
        page.goto(path.resolve().as_uri())
        page.wait_for_function('EbbItems.list.every(v => Voyage.forms.render(v.n,54).ink && Voyage.forms.render(v.n,88,1).ink)')
        assert page.locator('#enter').inner_text() == '开始游戏'
        assert not page.locator('.five, #salvage, #folio').count()
        result = page.evaluate("""logs => {
          let views=0, relics=0;
          for (const v of EbbItems.list) {
            if(v.relic) relics++;
            for(const turn of v.wide ? [false,true] : [false]) {
              const art=Voyage.forms.render(v.n,54,.05,turn);
              const shot=(f,w=false)=>art.paint(f,w).toDataURL();
              const base=shot(0), half=shot(.5), full=shot(1);
              if(!art.ink || full===shot(1,true) || base!==shot(0) ||
                 (v.relic ? (base!==full || half!==base) : (base===half || half===full || full===base))) throw Error(v.name);
              views++;
            }
          }
          const totals=logs.map(log => {
            let count=0;
            for(const b of log.battles){
              const match=BL.fight(b.spec,BL.enemy(BL.nodes[b.node].type));
              for(const input of b.inputs){match.advance(input.t); if(!match.click(input.uid)) throw Error(b.node)}
              match.advance(80);
              if(JSON.stringify(match.events)!==JSON.stringify(b.events)) throw Error('Replay '+b.node);
              count+=match.events.length;
            }
            return count;
          });
          return [EbbItems.list.length,views,relics,totals];
        }""", logs)
        assert result[:3] == [56,70,15], result
        if file.startswith('public'):
            page.click('#bell')
            page.click('#bell')
            assert page.evaluate('!ActAudio.failed')
        page.click('#ebbOpen')
        page.wait_for_selector('#ebbShelf[open]')
        page.click('#ebbClose')
        page.click('#enter')
        page.wait_for_function('!Front.active && !anim && state.screen==="map"')
        assert not errors, errors
        print(file, result, browser.version)
        page.context.close()
    browser.close()
