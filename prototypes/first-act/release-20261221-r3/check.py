"""Offline visual routing tests. Route and loot fixtures live only in disposable pages."""
from pathlib import Path
import hashlib
import json
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent

AUDIT = """() => {
  const cards = BL.cards.slice(1), forms = Voyage.forms;
  let views = 0, relics = 0;
  const fingerprints = new Set();
  for (const v of cards) {
    if (!forms.has(v.n) || forms.legacy(v.n) === !!v.tide) throw Error(v.id);
    if (v.relic) relics++;
    if (!(Loot.pad(v.n)>0 && Loot.pad(v.n)<=.5)) throw Error('foot '+v.id);
    const art = Voyage.cast(v.id, .21);
    if (art !== forms.render(v.n, v.w===3?54:v.wide?68:108, 3/15).paint(0)) throw Error('cast '+v.id);
    fingerprints.add(art.toDataURL());
    for (const turn of v.wide ? [false,true] : [false]) {
      const plate = forms.render(v.n,54,.05,turn);
      const sample = (q,wet=false) => plate.paint(q,wet).toDataURL();
      const dry = sample(0), half = sample(.5), full = sample(1);
      const count = new Set([dry,half,full]).size;
      if (!plate.ink || full === sample(1,true) || dry !== sample(0)
          || count !== (v.relic ? 1 : 3)) throw Error('rack '+v.id);
      views++;
    }
  }
  for (let i=-9; i<=9; i++) {
    const angle = Math.asin(i/9);
    if (Voyage.cast('filled',angle).toDataURL() === Voyage.cast('VSL-0009',angle).toDataURL())
      throw Error('paid '+i);
  }
  return [cards.length,views,relics,fingerprints.size];
}"""

TRACE = """() => {
  const forms = Voyage.forms, render = forms.render, cast = Voyage.engraved;
  window.seen = new Set();
  forms.render = function(n,...args) {
    const result = render.call(this,n,...args);
    if (!result.ink) throw Error('unconverted '+n);
    seen.add(n);
    return result;
  };
  Voyage.engraved = function(id,...args) {
    const image = cast.call(this,id,...args);
    if (image) seen.add(id);
    return image;
  };
}"""


def sample(browser, page):
    p = browser.new_page(offline=True)
    p.goto(page.resolve().as_uri())
    p.wait_for_function('EbbItems.list.every(v=>Voyage.forms.render(v.n,54).ink && Voyage.forms.render(v.n,88,.2).ink)')
    data = p.evaluate('''async () => {
      const images = [];
      for(const v of EbbItems.list) {
        for(const turn of v.wide ? [false,true] : [false]) {
          const art=Voyage.forms.render(v.n,54,.05,turn);
          for(const level of [0,.5,1])images.push(art.paint(level).toDataURL());
          images.push(art.paint(.5,true).toDataURL());
        }
        for(let frame=-9;frame<=9;frame++)
          images.push(Voyage.forms.render(v.n,88,Math.asin(frame/9)).paint(0).toDataURL());
      }
      return Promise.all(images.map(async image =>
        Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(image))))));
    }''')
    p.context.close()
    return data


def exercise(browser, url, out, node, width, classic=False):
    p = browser.new_page(offline=True, viewport=dict(width=width, height=width*9//16),
                         reduced_motion='reduce', has_touch=width == 1024)
    p.set_default_timeout(8000)
    errors = []
    p.on('pageerror', lambda err: errors.append(str(err)))
    p.on('requestfailed', lambda req: errors.append(req.url[:90]))
    p.on('console', lambda msg: errors.append(msg.text[:120]) if msg.type == 'error' else None)
    ev, wait = p.evaluate, p.wait_for_function
    p.goto(url + '?seed=24' + ('&classic=1' if classic else ''))
    wait('BL.cards.slice(1).every(v=>Voyage.forms.render(v.n,54).ink && Voyage.forms.render(v.n,88,.2).ink)')
    if node == '1A':
        counts = ev(AUDIT)
        assert counts == [73,92,18,73], counts
        print('cards / orientations / relics / unique', counts)
        for path in sys.argv[4:]:
            total = ev('''log => {
              let count=0;
              for(const b of log.battles) {
                const game=BL.fight(b.spec,BL.enemy(BL.nodes[b.node].type));
                for(const hit of b.inputs) {
                  game.advance(hit.t);
                  if(!game.click(hit.uid)) throw Error('click '+b.node);
                }
                game.advance(80);
                if(JSON.stringify(game.events)!==JSON.stringify(b.events)) throw Error('events '+b.node);
                count+=game.events.length;
              }
              return count;
            }''', json.loads(Path(path).read_bytes()))
            assert total == 153, (path,total)
            print('Replayed', path, total)
    ev(TRACE)
    hit = p.tap if width == 1024 else p.click
    key = lambda k: hit('[data-key="'+k+'"]')
    snap = lambda k: p.screenshot(path=out / f'{width}-{node}-{k}.png')
    hit('#enter')
    wait('!Front.active && !anim')
    if classic:
        ev("Voyage.run.open=['2A']; Journey.pass(state,'2A'); cross(false)")
        key('pick0')
        assert ev('Voyage.run.shelf.every(n=>seen.has(BL.cards[n].id))')
        snap('shop')
        p.keyboard.press('Escape')
        key('leave')
        ev("""() => {
          const r=Voyage.run;
          r.stage='loot'; r.loot=[9,12,17]; r.node=BL.nodes['1A'];
          Voyage.sync(state);
          state.victory={elite:false,cash:12,restore:0,left:60,pass:5,gifts:r.loot.map(n=>BL.cards[n].id)};
          seen.clear(); cross(false);
        }""")
        key('pick0')
        assert ev('[9,12,17].every(n=>seen.has(BL.cards[n].id))')
        snap('loot')
        key('claim')
        assert ev('Voyage.run.stash.at(-1).n===9')
    elif node == '1A' or node == '3B':
        for dest, items, price in [('2B',[9],6), ('5C',[12,17],7)]:
            hp = ev('Voyage.run.hero.hp')
            ev("id=>{seen.clear(); Voyage.run.open=[id]; Journey.pass(state,id); cross(false)}", dest)
            assert ev('ns=>ns.every(n=>seen.has(BL.cards[n].id))', items)
            snap(dest)
            key('gift' if dest == '2B' else 'claw')
            assert ev('state.armed')
            snap(dest+'-armed')
            if dest == '2B':
                ev("Oath.paint(state,1,'',{kind:'oath',p:.55,lead:0})")
                assert ev("seen.has('filled')")
                snap('paid')
            key('seal')
            assert ev('Voyage.run.hero.hp') == hp-price
            assert ev('Voyage.run.stash.map(p=>p.n)')[-len(items):] == items
        ev('seen.clear()')
        key('pack')
        assert ev('[5,9,12,17].every(n=>seen.has(n))')
        for item, cell in [('VSL-0009~4','3-3'),('VSL-0012~5','2-2'),('RLC-0003~6','1-1')]:
            key(item)
            key('cell-'+cell)
        snap('pack')
        key('ready')
        assert ev('!Voyage.run.stash.length')
    ev("id=>{seen.clear(); Voyage.run.open=[id]; Journey.pass(state,id)}",node)
    wait('Voyage.run.game.t>.45')
    expected = ev('Voyage.run.hero.items.concat(Voyage.run.opponent.items).filter(p=>p.x).map(p=>p.n)')
    assert ev('ns=>ns.every(n=>seen.has(n))', expected), (node, expected, ev('[...seen]'))
    snap('battle')
    assert not errors, errors
    print(node, width, expected, 'OK')
    p.context.close()


if __name__ == '__main__':
    page, out = map(Path, sys.argv[1:3])
    out.mkdir(parents=True, exist_ok=True)
    lock = HERE / 'sha256.json'
    if lock.exists():
        assert hashlib.sha256(page.read_bytes()).hexdigest() == json.loads(lock.read_bytes())['public/index.html']
    with sync_playwright() as api:
        browser = api.chromium.launch(channel='chrome')
        if len(sys.argv) > 3:
            before = sample(browser, Path(sys.argv[3]))
            assert len(before) == 1344 and before == sample(browser, page)
            print('Original plates unchanged', len(before))
        for node, width in [('1A',1280), ('3B',1024), ('8A',1280), ('5B',1024), ('1B',1280)]:
            exercise(browser, page.resolve().as_uri(), out, node, width, node=='1B')
        browser.close()
