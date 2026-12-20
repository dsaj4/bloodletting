"""Probe simulated fights in a temporary copy of the assembled item page."""
import argparse
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

CASES = """()=>{
  const cases={};
  for(const [k,[,,rows]] of Object.entries(EbbItems.kits))
    cases['kit-'+k]=BL.loadout(0,0,rows.map(([n,...p])=>[n<0?-n:EbbItems.n(n),...p]));
  for(const v of BL.cards.filter(v=>v&&!v.relic&&v.cap)){
    for(const r of [0,1]){
      if(r&&!v.wide&&!v.spout)continue;
      const [w,h]=BL.dimensions(BL.piece(1,v.n,1,1,r));
      cases[v.id+'-'+r]=BL.loadout(0,0,[[v.n,w===3?2:3,6-h,r]]);
    }
  }
  for(let h=0;h<3;h++)for(let b=0;b<3;b++){
    const {w,h:rows}=BL.bottles[b],mid=(w+1)/2;
    cases['empty-'+h+b]=BL.loadout(h,b,[]);
    cases['rack-'+h+b]=BL.loadout(h,b,[[1,mid,rows],[2,mid-1,rows-1],[4,mid+1,rows-1]]);
  }
  cases.merged=BL.loadout(0,0,[[1,3,5],[2,4,5],[3,3,4],[5,2,2],[8,5,3]]);
  return cases
}"""

PROBE = """([hero,index])=>{
  const game=BL.fight(hero,BL.enemy(['left','right','rush','elite','boss'][index%5]));
  parent.Voyage.run.game=game;
  let branches=0,catches=0;
  function render(){
    const fx=game.events.filter(e=>game.t-e.t<1.65&&
      ['fire','ready','knock','quake','resist'].includes(e.type)).map(e=>{
        const s=e.side?game.foe:game.me, l=Art.layout(s,s.side,true),obj=s.byId[e.uid];
        const p=obj?.parts?.[0]||obj?.p;
        return {...e,start:e.t,maxV:s.maxV,x:p?l.X(p.x):l.x,y:p?l.Y(p.y):l.top}
      });
    Art.render(game.t);
    Art.duel([game.me,game.foe],false,{fx,hover:null,ended:false});
    for(const s of [game.me,game.foe]){
      const a=probe.audit[s.side];
      if(a.level<0||a.level>s.pool+1e-7||!Number.isFinite(a.level+a.crest))throw Error('pool');
      if(a.jets.length!==s.flow.visible.length)throw Error('missing route');
      for(const j of a.jets.filter(j=>j.from)){
        if(![...j.edge,...j.land,...j.launch,j.phase].every(Number.isFinite))throw Error('jet');
        branches++;
        if(!j.end)continue;
        catches++;
        if((j.land[0]-j.launch[0])*(j.col-j.from)<=0)throw Error('reverse '+JSON.stringify(j))
      }
    }
  }
  for(const t of [3.9,7.41,10.85]){
    game.advance(t);render();if(game.done)break;
  }
  if(!game.done){
    for(const g of game.me.groups.filter(BL.full))game.click(g.id);
    game.advance(game.t+.3);render()
  }
  return [branches,catches]
}"""


def run(source, scratch, pw):
    html = source.read_text(encoding='utf-8')
    edits = [
        ('const streams=createLiquid', 'const streams=window.probe=createLiquid'),
        ('function offer(i,z,u,v,w) {', 'function offer(i,z,u,v,w) {'
         "if(!Number.isFinite(i+z+u+v+w)||i<0||i>=W*H)throw Error('fragment');")
    ]
    for token, replace in edits:
        assert html.count(token) == 1
        html = html.replace(token, replace)
    scratch.write_text(html, encoding='utf-8')
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, viewport={'width': 1200, 'height': 760})
    errors = []
    page.on('pageerror', lambda error: errors.append(error.stack))
    page.goto(scratch.as_uri()+'?seed=24')
    page.wait_for_function('!!Voyage.packArt')
    table = page.frames[1]
    table.evaluate("""()=>{
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>cb.name==='tick'?0:raf(cb)
    }""")
    page.evaluate("reset();choose('1A')")
    page.wait_for_function('Voyage.fighting')
    table.evaluate('Art.skip()')
    table.wait_for_function("document.querySelector('#stage').dataset.place==='fight'")
    specs = page.evaluate(CASES)
    total = received = 0
    for i, (key, spec) in enumerate(specs.items()):
        try:
            count, catches = table.evaluate(PROBE, [spec, i])
            total += count
            received += catches
            assert not errors, errors
        except Exception as exc:
            raise AssertionError(key) from exc
    assert received and total > received
    print(len(specs), 'layouts,', total, 'branches,', received, 'catches, no reverse jumps')
    browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('items', type=Path, help='path to the assembled item demo.html')
    args = parser.parse_args()
    with TemporaryDirectory() as tmp, sync_playwright() as api:
        run(args.items, Path(tmp)/'probe.html', api)
