"""Collect actual game crops at both review sizes, offline."""
import hashlib
import json
import re

from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright
import build
from pixel import FONT, OUT, transform
import verify


def loaded(page, frame):
    faces=[]
    for doc, sel in [(page,'#place'), (frame,'.ebbFocus b'), (frame,'.rowline'), (frame,'.ebbFocus small')]:
        name=doc.locator(sel).first.evaluate("""e=>{
          if(![...document.fonts].some(f=>f.family==='EbbPixel' && f.status==='loaded'))throw Error('font');
          return getComputedStyle(e).fontFamily
        }""")
        faces.append(name)
    assert all(f.startswith('EbbPixel') for f in faces[:3]),faces
    return faces


if __name__=='__main__':
    play=OUT/'play.html'
    assert play.read_bytes()==build.build(transform)
    chars=set(re.findall(r'[\u3400-\u9fff]',build.SOURCE.read_text('utf8')))
    with TTFont(FONT) as font:
        covered=set(map(chr,font.getBestCmap()))
    assert chars<=covered
    proof=OUT/'proof'
    proof.mkdir(exist_ok=True)
    data=dict(sha256=hashlib.sha256(play.read_bytes()).hexdigest(),han=len(chars))
    old=json.loads((verify.PROOF/'report.json').read_bytes())
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome')
        for variant in ("c","d"):
          for w in (1024,1280):
            row=verify.run(browser,w,True,play=play,proof=proof,check=loaded,variant=variant,query="&full" if variant=="d" else "")
            data[str(w)+"-"+variant]=row
            changes=[k for k,v in row['hot'].items() if v!=old[f'{w}-a']['hot'][k]]
            print(w,row['shelf'],row['loot'],row['digits'],changes,row['bagRestored'],row['bagRoundTrip'],flush=True)
            assert row['font'][-1].startswith('EbbPixel') == (variant=='d')
            assert row['bagRoundTrip'] and row['bagRestored'] and not changes and not row['loot']['overflow']
        # Exercise the live role switch through both documents, without parking frames.
        live=browser.new_page(offline=True,viewport=dict(width=1280,height=720))
        failures=[]
        live.on('pageerror',lambda e:failures.append(str(e)))
        live.goto(play.as_uri()+'?seed=8')
        live.wait_for_function("window.Voyage?.packArt")
        for key, expected in [('F3','D'),('F2','A'),('F2','D'),('F3','C')]:
            live.keyboard.press(key)
            assert live.title().startswith(expected+' ·'),live.title()
        live.click('#enter')
        live.wait_for_function('!Front.active&&!anim')
        live.click('[data-key="1A"]')
        live.wait_for_function('Voyage.run.game?.t>0')
        t=live.evaluate('Voyage.run.game.t')
        frame=live.locator('#duel').element_handle().content_frame()
        live.keyboard.press('F3')
        assert frame.evaluate("document.documentElement.hasAttribute('data-full-pixel')")
        live.wait_for_function('t=>Voyage.run.game.t>t+.5',arg=t)
        assert live.title().startswith('D ·') and not failures,failures
        data['live']='C → D → A → D → C, live fight C → D, clock advanced >0.5s'
        browser.close()
    (proof/'report.json').write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
