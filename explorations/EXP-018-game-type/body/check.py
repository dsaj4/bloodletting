import reading
from reading import OUT, build
from playwright.sync_api import sync_playwright
from fontTools.ttLib import TTFont
import verify, json, hashlib, re

play=OUT/'play.html'
assert play.read_bytes()==build.build(reading.transform)
proof=OUT/'proof'
proof.mkdir(exist_ok=True)
old=json.loads((verify.PROOF/'report.json').read_bytes())
chars=set(re.findall(r'[\u3400-\u9fff]',build.SOURCE.read_text('utf8')))
for font in reading.FONTS:
    with TTFont(font) as f:
        assert set(map(ord,chars))<=f.getBestCmap().keys()
report=dict(sha256=hashlib.sha256(play.read_bytes()).hexdigest(),han=len(chars))
names=dict(h='EbbPixel',i='EbbGrid',j='Lamp12',k='EbbBold',g='Microsoft YaHei')


def check(page,frame):
    for doc in [page,frame]:
        assert doc.evaluate("""['EbbBold','EbbGrid','Lamp12','Finial16','Jacquard24','EbbPixel'].every(k=>
          [...document.fonts].some(f=>f.family===k && f.status==='loaded'))""")
    families=[frame.locator(sel).first.evaluate('e=>getComputedStyle(e).fontFamily')
              for sel in ('.ebbFocus b','.rowline','.ebbFocus small','.ebbFocus small i')]
    assert families[0].startswith('Finial16') and 'Jacquard24' in families[0]
    assert families[1].startswith('EbbPixel')
    assert all(names[key] in family for family in families[2:]),families
    return families


with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome')
    report['chrome']=browser.version
    for key in 'hijk':
        for width in (1024,1280):
            row=verify.run(browser,width,True,play=play,proof=proof,check=check,variant=key,query='&copy='+key)
            print(key,width,row['loot'],row['shelf'],row['bagRoundTrip'],row['bagRestored'],flush=True)
            assert row['bagOriginalTrace']==old[str(width)+'-a']['bagTrace']
            assert row['hot']==old[str(width)+'-a']['hot']
            report[str(width)+key]=row
    live=browser.new_page(offline=True,viewport=dict(width=1280,height=720))
    errors=[]
    live.on('pageerror',lambda e:errors.append(str(e)))
    live.goto(play.as_uri()+'?seed=8')
    live.wait_for_function('window.Voyage?.packArt')
    live.click('#ebbOpen')
    live.click('#ebbShelf [data-type=V]')
    live.click('#ebbList [data-id=VSL-0015]')
    for key in 'hijkg':
        assert live.title().startswith(key.upper()+' ·'),live.title()
        assert names[key] in live.locator('.shelfText').evaluate('e=>getComputedStyle(e).fontFamily')
        live.keyboard.press('F3')
    live.click('#ebbClose')
    live.click('#enter')
    live.wait_for_function('!Front.active&&!anim')
    live.click('[data-key="1A"]')
    live.wait_for_function('Voyage.run.game?.t>0')
    t=live.evaluate('Voyage.run.game.t')
    live.keyboard.press('F3')
    live.wait_for_function('t=>Voyage.run.game.t>t+.5',arg=t)
    assert live.title().startswith('I ·') and not errors,errors
    browser.close()
report['live']='H I J K G H, fight H I >0.5s'
(proof/'report.json').write_bytes((json.dumps(report,ensure_ascii=False,indent=2)+'\n').encode())
