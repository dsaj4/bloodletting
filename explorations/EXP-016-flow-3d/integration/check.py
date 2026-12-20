"""Compare two offline builds assembled from the same scene, with and without T-078."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

SCENE = 'docs/development/tasks/T-066-scene-art/records/2026-12-18-'
AUDIO = 'workspaces/audiovisual-interaction/ui/audio/'
PAGES = [SCENE+'pack/demo.html', SCENE+'ebb-tide-items/demo.html',
         AUDIO+'demo.html', AUDIO+'ebb-tide.html']
TICKS = (0, 15, 21, 239, 240, 324, 400, 438, 451, 463, 720, 780,
         847, 959, 960, 993, 1010, 1026, 1199, 1200, 1223, 1240, 1248, 1440, 1560)

# Stop just the wall-clock driver. Preserve the production page's event
# pump, render calls, HUD, equipment effects and game clock on both sides.
FRAME = """async tick=>{
  const f=Game.run.game;
  f.advance(tick/120);
  if(tick===960&&!f.click(1))throw Error('expected a full first vessel');
  document.querySelector('#stage').dispatchEvent(new Event('pointerleave'));
  const c=document.querySelector('#scene').getContext('2d');
  const hash=async area=>Array.from(new Uint8Array(await crypto.subtle.digest(
    'SHA-256',c.getImageData(...area).data)));
  return {t:f.t, sides:[f.me,f.foe].map(s=>[s.hp,s.shield,s.pool,s.flow.q,s.flow.floor,
      s.flow.visible,s.groups.map(g=>[g.id,g.v,g.sub]),s.ledger]),
    events:f.events, inputs:f.inputs, hud:document.querySelector('#ink').innerHTML,
    rim:await hash([255,194,565,6]), frame:await hash([0,0,1024,576])}
}"""


def play(context, path, capture=None):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(error.stack))
    page.on('request', lambda req: errors.append(req.url[:200]) if
            not req.url.startswith(('file:', 'data:', 'blob:')) else None)
    page.set_default_timeout(20000)
    page.goto(path.resolve().as_uri()+'?seed=24')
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
    result = {}
    for tick in TICKS:
        sample = table.evaluate(FRAME, tick)
        assert not errors, errors
        assert abs(sample['t']-tick/120) < 1e-6
        result[tick] = sample
        if capture and tick in (324, 780, 993, 1026, 1248):
            page.screenshot(path=capture / f'{tick}.png')
    page.close()
    return result


def preview(context, path):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(error.stack))
    page.goto(path.resolve().as_uri()+'?seed=24')
    page.wait_for_function('!!Voyage.packArt')
    if page.evaluate('Front.active'):
        page.keyboard.press('Enter')
        page.wait_for_function('!Front.active')
    page.keyboard.press('b')
    page.wait_for_function("state.screen==='arrange'")
    before = page.evaluate('JSON.stringify([Voyage.run,state])')
    page.keyboard.press('p')
    page.wait_for_function('Bench.flow.running')
    page.keyboard.press('Space')
    for t in (2.7, 6.5, 12, 2.7):
        page.evaluate("""t=>{
          const input=document.querySelector('#flow-time');
          input.value=t;input.dispatchEvent(new Event('input',{bubbles:true}));draw()
        }""", t)
        ok = page.evaluate("""t=>{
          const s=Bench.flow.me;
          const ref=BL.fight({...Voyage.run.hero,items:state.units},BL.enemy('left'));
          ref.advance(s.t);
          const key=m=>JSON.stringify([m.flow.visible,m.pool.toFixed(6),m.groups.map(g=>g.v.toFixed(6))]);
          return Math.abs(s.t-t)<1e-6&&!Bench.flow.running&&key(s)===key(ref.me)
        }""", t)
        assert ok and not errors, (path, t, errors)
    page.keyboard.press('p')
    assert not page.evaluate('Bench.flow.active')
    assert before == page.evaluate('JSON.stringify([Voyage.run,state])')
    assert not errors, errors
    page.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('before', type=Path, help='rebuilt latest scene without blood changes')
    parser.add_argument('after', type=Path, help='root containing the four integrated pages')
    parser.add_argument('--channel', choices=['chrome', 'msedge'], default='chrome')
    parser.add_argument('--capture', type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel)
        print(args.channel, browser.version)
        ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, offline=True)
        for name in PAGES:
            target = args.after / name
            preview(ctx, target)
            left = play(ctx, args.before / name)
            right = play(ctx, target, args.capture if name == PAGES[-1] else None)
            for tick in TICKS:
                a, b = left[tick], right[tick]
                same = a.pop('frame') == b.pop('frame')
                if tick:
                    assert not same, (name, tick)
                assert a == b, (name, tick, [k for k in a if a[k] != b[k]])
            print(name, 'preview +', len(TICKS), 'paired frames passed')
        ctx.close()
        browser.close()


if __name__ == '__main__':
    main()
