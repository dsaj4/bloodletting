import study
from study import OUT,build
from playwright.sync_api import sync_playwright
from fontTools.ttLib import TTFont
import verify
import json
import hashlib
import re


def check(page,frame):
    for doc in [page,frame]:
        assert doc.evaluate("""['Chapel','Jacquard24','EbbPixel'].every(k=>
          [...document.fonts].some(f=>f.family===k && f.status==='loaded'))""")
    families = [doc.locator(sel).first.evaluate('e=>getComputedStyle(e).fontFamily')
                for doc,sel in [(page,'#place'),(frame,'.ebbFocus b'),(frame,'.rowline'),(frame,'.ebbFocus small')]]
    assert 'Jacquard24' in families[1]
    assert all(k.startswith('Chapel') for k in families[:2])
    assert families[2].startswith('EbbPixel') and 'Chapel' not in families[3]
    return families


play=OUT/'play.html'
assert play.read_bytes()==build.build(study.transform)
proof=OUT/'proof'
proof.mkdir(exist_ok=True)
old=json.loads((verify.PROOF/'report.json').read_bytes())
with TTFont(OUT/'fonts/Chapel.woff2') as font:
    chars=set(re.findall(r'[\u3400-\u9fff]',build.SOURCE.read_text('utf8')))
    assert set(map(ord,chars))==font.getBestCmap().keys()
report=dict(sha256=hashlib.sha256(play.read_bytes()).hexdigest(),han=len(chars))
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome')
    report['chrome']=browser.version
    for width in (1024,1280):
        row=verify.run(browser,width,True,play=play,proof=proof,check=check,variant='e')
        print(width,row['loot'],row['shelf'],flush=True)
        assert row['hot']==old[str(width)+'-a']['hot']
        assert not row['loot']['overflow'] and row['bagRoundTrip'] and row['bagRestored']
        report[width]=row
    live=browser.new_page(offline=True,viewport=dict(width=1280,height=720))
    errors=[]
    live.on('pageerror',lambda e:errors.append(str(e)))
    live.goto(play.as_uri()+'?seed=8')
    live.wait_for_function('window.Voyage?.packArt')
    for key,letter in [('F3','C'),('F2','A'),('F2','C'),('F3','E')]:
        live.keyboard.press(key)
        assert live.title().startswith(letter+' ·'),live.title()
    live.click('#enter')
    live.wait_for_function('!Front.active&&!anim')
    live.click('[data-key="1A"]')
    live.wait_for_function('Voyage.run.game?.t>0')
    t=live.evaluate('Voyage.run.game.t')
    live.keyboard.press('F3')
    live.wait_for_function('t=>Voyage.run.game.t>t+.5',arg=t)
    assert live.title().startswith('C ·') and not errors,errors
    browser.close()
report['live']='E C A C E, fight E C >0.5s'
(proof/'report.json').write_bytes((json.dumps(report,ensure_ascii=False,indent=2)+'\n').encode())
