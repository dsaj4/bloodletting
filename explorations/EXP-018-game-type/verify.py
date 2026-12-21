"""Run from the tree root with Python, Playwright, fontTools and Windows Chrome."""
import hashlib
import json
from pathlib import Path

from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright
from build import HERE, ROOT, SOURCE, build

PLAY = HERE / 'play.html'
PROOF = HERE / 'proof'
LOG = json.loads(next((ROOT / 'docs/development/tasks').glob(
    'T-076-*/records/2026-12-21-act1-battle.json')).read_bytes())


def glyphs(page):
    chars = page.evaluate("""() => EbbItems.list.map(v=>
        [v.id,v.name,v.desc,v.port,v.note,EbbWords.hint(v),
         ...EbbWords.glossary(v).flatMap(t=>[t.key,t.full,t.short])].join('')).join('')""")
    chars = set(chars + '赤潮圣堂开始游戏声音0123456789% L/s ×↔←→−◇') - set('\n\t\r ')
    fonts = ['arial.ttf', 'msyh.ttc', 'simkai.ttf', 'simsun.ttc']
    coverage = {}
    for name in fonts:
        with TTFont(Path('C:/Windows/Fonts') / name, fontNumber=0) as font:
            coverage[name] = set(map(chr, font.getBestCmap()))
    missing = chars.difference(*coverage.values())
    assert not missing, missing
    return dict(unique=len(chars), missing=sorted(missing),
                copyFallback=sorted(chars.difference(coverage['arial.ttf'], coverage['msyh.ttc'])))


def replay(page):
    return page.evaluate("""log => log.battles.map(b=>{
      const match=BL.fight(b.spec,BL.enemy(BL.nodes[b.node].type));
      for(const e of b.inputs){match.advance(e.t);if(!match.click(e.uid))throw Error(b.node)}
      match.advance(80);
      if(JSON.stringify(match.events)!==JSON.stringify(b.events))throw Error(b.node);
      return match.events.length;
    })""", LOG)


def run(browser, width, candidate, *, play=PLAY, proof=PROOF, check=None, query="", variant="b", switchable=True):
    height = width * 9 // 16
    page = browser.new_page(offline=True, viewport=dict(width=width, height=height),
                            reduced_motion='reduce', device_scale_factor=1)
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url[:80]))
    page.on('request', lambda r: errors.append(r.url[:80]) if r.url.startswith(('http:', 'https:')) else None)
    base = (play if candidate else SOURCE).as_uri()
    page.goto(base + '?seed=8'+query)
    tag = str(width) + ('-'+variant if candidate else '-a')
    result = {'hot': {}, 'events': replay(page), 'glyphs': glyphs(page)}
    assert sum(result['events']) == 153
    assert page.evaluate('EbbItems.list.length') == 56

    def shot(name, x, y, w, h):
        page.screenshot(path=proof / f'{tag}-{name}.png', clip=dict(x=x,y=y,width=w,height=h))

    def hot(selector):
        el = page.locator(selector)
        result['hot'][selector] = el.evaluate("""e=>{
          const {x,y,width:w,height:h}=e.getBoundingClientRect();
          if(!e.contains(document.elementFromPoint(x+w/2,y+h/2)))throw Error(e.outerHTML.slice(0,80));
          return [x,y,w,h].map(v=>+v.toFixed(2))
        }""")
        el.click()

    page.wait_for_function('Voyage.packArt && EbbItems.list.every(v=>Voyage.forms.render(v.n,54).ink)')
    shot('enter', round(width*.33),round(height*.69),round(width*.34),round(height*.20))
    hot('#ebbOpen')
    page.click('#ebbShelf [data-type=V]')
    page.click('#ebbList [data-id=VSL-0015]')
    shot('shelf', round(width*.60), round(height*.16), round(width*.38), round(height*.70))
    page.locator('.shelfText .term').first.click()
    result['shelf'] = page.evaluate("""()=>{
      let longest='',max=0,wide=[],scroll=[];
      const box=document.querySelector('#ebbShelf aside');
      for(const type of ['V','R']){
        document.querySelector('#ebbShelf [data-type='+type+']').click();
        for(const b of document.querySelectorAll('#ebbList [data-id]')){
          b.click();
          const s=box.querySelector('.shelfText');
          if(s.scrollWidth>s.clientWidth+1||box.scrollWidth>box.clientWidth+1)wide.push(b.dataset.id);
          if(box.scrollHeight>box.clientHeight+1)scroll.push(b.dataset.id);
          if(s.offsetHeight>max){max=s.offsetHeight;longest=b.dataset.id}
        }
      }
      return {longest,max,wide,scroll}
    }""")
    assert not result['shelf']['wide']
    page.click('#ebbList [data-id=RLC-0017]')
    shot('long', round(width*.60), round(height*.16), round(width*.38), round(height*.70))
    hot('#ebbClose')
    hot('#enter')
    page.wait_for_function('!Front.active&&!anim&&state.screen==="map"')
    page.keyboard.press('v')
    page.wait_for_selector('#act-mix:not([hidden])')
    page.keyboard.press('Escape')
    page.wait_for_selector('#act-mix',state='hidden')
    shot('map', 0, 0, width, height//6)
    result['digits'] = page.evaluate("""()=>{
      const el=document.querySelector('.meter.hp'), r=document.createRange(), saved=el.innerHTML;
      const widths=['11.11','88.88','60.00','09.99','9.99'].map(n=>{
        el.textContent=n;r.selectNodeContents(el);return +r.getBoundingClientRect().width.toFixed(3)
      });
      el.innerHTML=saved;return widths
    }""")
    if candidate:
        assert max(result['digits'][:4])-min(result['digits'][:4]) < .1
    duel = page.locator('#reserve').element_handle().content_frame()
    duel.wait_for_function('window.spare')
    # Only the test page parks the next combat frame at t=0.
    duel.evaluate("""()=>{
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.resumeTest=()=>raf(fn),1):raf(fn)
    }""")
    hot('[data-key="1A"]')
    duel.wait_for_selector('#stage[data-place=fight]')
    assert duel.evaluate('Game.run.game.t') == 0
    x,y = duel.evaluate("""()=>{
      const l=Art.layout(Game.run.game.me,0), b=document.querySelector('#stage').getBoundingClientRect();
      return [b.left+(l.left+2.5*l.tile)*b.width/1600,b.top+(l.bottom-4.5*l.tileY)*b.height/900]
    }""")
    frame = page.locator('#duel').bounding_box()
    page.mouse.move(x+frame['x'], y+frame['y'])
    page.mouse.down(button='right')
    assert '引航灯' in duel.locator('.ebbFocus').inner_text()
    if check:
        result['font'] = check(page, duel)
    shot('fight',0,height-height//7,width,height//7)
    shot('life',0,0,width,height//4)
    result['fight'] = duel.locator('.ebbFocus').evaluate("""el=>{
      const b=el.getBoundingClientRect();
      return [...el.children].map(c=>{
        const r=c.getBoundingClientRect();
        if(r.top<b.top-1||r.bottom>b.bottom+1||r.left<0||r.right>b.right+1)throw Error('strip');
        return [c.innerText, +r.height.toFixed(2)]
      })
    }""")
    if candidate and switchable:
        for active in (False,True):
            page.keyboard.press('F2')
            assert duel.evaluate("document.documentElement.hasAttribute('data-type-b')") == active
            assert duel.evaluate('Game.run.game.t') == 0
    page.mouse.up(button='right')
    duel.evaluate("""inputs=>{
      const g=Game.run.game;
      for(const e of inputs){g.advance(e.t);if(!g.click(e.uid))throw Error(e.uid)}
      g.advance(80);resumeTest()
    }""", LOG['battles'][0]['inputs'])
    page.wait_for_selector('[data-key=pick1]')
    hot('[data-key=pick1]')
    hot('[data-key=lens]')
    assert '引航灯' in page.locator('.ebbText').inner_text()
    shot('loot',round(width*.30), round(height*.47), round(width*.39), round(height*.35))
    # Insert each real inscription into a temporary copy with the same inherited styles.
    result['loot'] = page.evaluate("""()=>{
      const t=document.querySelector('.ebbText').cloneNode(false);
      document.querySelector('.ebbText').after(t);
      const scale=t.getBoundingClientRect().width/t.offsetWidth;
      const rows=EbbItems.list.map(v=>{
        t.innerHTML='<b>'+v.name+' · '+v.id+'</b>'+EbbWords.plaque(v);
        const rect=t.getBoundingClientRect(),kids=[...t.children].map(c=>c.getBoundingClientRect());
        const used=(kids.at(-1).bottom-kids[0].top)/scale;
        return {id:v.id,used:+used.toFixed(1),overflow:kids[0].top<rect.top-.5||
          kids.at(-1).bottom>rect.bottom+.5||t.scrollWidth>t.clientWidth+1}
      }).sort((a,b)=>b.used-a.used);
      const box=[t.clientWidth,t.clientHeight];t.remove();
      return {box,max:rows[0],overflow:rows.filter(r=>r.overflow)}
    }""")
    page.locator('.ebbText .term').first.click()
    page.wait_for_selector('#ebbHelp[open]')
    assert '引航灯' in page.locator('#ebbHelp h2').inner_text()
    page.keyboard.press('Escape')
    page.goto(base+'?seed=24&desk=1&item=VSL-0019'+query)
    page.wait_for_function('state.screen==="arrange" && state.details')
    # A direct bag URL may open before embedded faces finish loading.
    page.evaluate('document.fonts.ready')
    page.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))')
    page.mouse.move(1,1)
    page.wait_for_function('!anim && !hover')
    # Compare glyph calls, independently of any changes in surrounding canvas art.
    def inscription():
        return page.evaluate('''()=>{
          const proto=CanvasRenderingContext2D.prototype,paint=proto.fillText,rows=[];
          proto.fillText=function(text,x,y,...etc){
            if(x>1150 && y>540 && y<830)rows.push([text,x,y,this.font]);
            return paint.call(this,text,x,y,...etc)
          };
          try {draw()} finally {proto.fillText=paint}
          if(!rows.some(r=>r[0]==='割影灯'))throw Error('missing inscription');
          return rows
        }''')
    before=inscription()
    result['bagTrace']=hashlib.sha256(json.dumps(before).encode()).hexdigest()
    clip=dict(x=round(width*.74),y=round(height*.58),width=round(width*.25),height=round(height*.33))
    start=page.screenshot(clip=clip)
    (proof/f'{tag}-bag.png').write_bytes(start)
    if candidate and switchable:
        page.keyboard.press('F2')
        result['bagOriginalTrace']=hashlib.sha256(json.dumps(inscription()).encode()).hexdigest()
        restored=page.screenshot(clip=clip)
        result['bagRestored'] = restored == (PROOF/f'{width}-a-bag.png').read_bytes()
        page.keyboard.press('F2')
        assert inscription()==before
        result['bagRoundTrip'] = start == page.screenshot(clip=clip)
    assert not errors, errors
    page.context.close()
    return result


if __name__ == '__main__':
    PROOF.mkdir(exist_ok=True)
    assert PLAY.read_bytes() == build()
    report = {'sha256':hashlib.sha256(PLAY.read_bytes()).hexdigest()}
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome')
        report['chrome']=browser.version
        for w in (1024,1280):
            for mode in (False,True):
                row=run(browser,w,mode)
                print(w,mode,row['shelf'],row['loot'],row['digits'],row.get('bagRestored'),row.get('bagRoundTrip'),flush=True)
                if mode:
                    assert row['hot']==report[f'{w}-a']['hot']
                    assert row['bagOriginalTrace']==report[f'{w}-a']['bagTrace']
                    assert not row['loot']['overflow']
                    assert row['bagRoundTrip'] and row['bagRestored']
                report[f'{w}-'+('b' if mode else 'a')]=row
        # Also run the uninstrumented real clock and normal transition.
        live=browser.new_page(offline=True,viewport=dict(width=1280,height=720))
        failures=[]
        live.on('pageerror',lambda e:failures.append(str(e)))
        live.goto(PLAY.as_uri()+'?seed=8&type=a')
        live.click('#enter')
        live.wait_for_function('!Front.active&&!anim')
        live.click('[data-key="1A"]')
        live.wait_for_function('Voyage.run.game?.t>0')
        t=live.evaluate('Voyage.run.game.t')
        live.keyboard.press('F2')
        live.wait_for_function('t=>Voyage.run.game.t>t+.5',arg=t)
        assert live.title().startswith('B ·') and not failures,failures
        report['normalClock']='A to B, advanced > 0.5 s'
        browser.close()
    (PROOF/'report.json').write_bytes((json.dumps(report,indent=2,ensure_ascii=False)+'\n').encode())
