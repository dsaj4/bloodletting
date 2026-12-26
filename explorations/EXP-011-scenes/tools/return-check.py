"""Check the single map receipt after the final reward, offline in Edge."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'recharge'/'proofs'
OUT.mkdir(exist_ok=True)
report=dict(paths=[],boundary=[],errors=[])

def press(*keys):
    for key in keys:
        page.locator('[data-key="'+key+'"]').click(force=True)

def entry(elite):
    page.locator('#'+('elite' if elite else 'loot')).click(force=True)
    assert page.evaluate("quiet && state.screen==='loot' && !state.picked")
    assert no_notice()

def no_notice():
    return page.evaluate("!$('place').querySelector('b') && !$('place').textContent.includes('回充')")

def receipt(amount,hp):
    info=page.evaluate("""()=>({
      title:$('place').textContent,spoken:$('speak').textContent,
      screen:state.screen,heartL:state.heartL,maxL:state.maxL,gold:state.gold,
      count:state.stash.length,extra:state.extra,at:state.at,
      visible:getComputedStyle($('place')).opacity,
      passThrough:getComputedStyle($('place')).pointerEvents==='none',
      next:[...state.next]
    })""")
    assert info['title']==f'心血回充+{amount} L' and info['screen']=='map',info
    assert info['heartL']==hp and f'心血回充 {amount} L，现有 {hp:.2f} L' in info['spoken'],info
    assert info['visible']=='1' and info['passThrough']
    return info

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    page=browser.new_page(offline=True,viewport=dict(width=1280,height=770),reduced_motion='reduce')
    page.on('pageerror',lambda exc:report['errors'].append(str(exc)))
    page.on('request',lambda req:report['errors'].append(req.url) if not req.url.startswith(ROOT.as_uri()+'/') else None)
    page.set_default_timeout(5000)
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000002)
    page.goto((ROOT/'index.html').as_uri())
    assert no_notice() and page.locator('#place').inner_text()=='赤潮圣堂'
    for elite in [False,True]:
        for reward in ['pick0','pick1','pick2','coins']:
            for bonus in (['heart','bottle','leave'] if elite else [None]):
                entry(elite)
                hp=45.33 if elite else 51.33
                press(reward,'claim')
                if elite:
                    assert no_notice() and page.evaluate("state.screen==='bonus' && state.heartL===45.33")
                    if bonus=='leave':press('leave')
                    else:press(bonus,'claim')
                info=receipt(33,hp)
                assert info['maxL']==(66 if bonus=='heart' else 60)
                assert info['extra']==int(bonus=='bottle')
                assert info['gold']==(26 if elite else 12)+5*(reward=='coins')
                report['paths'].append(dict(reward=reward,bonus=bonus,**info))
                if reward=='pick0' and bonus in (None,'leave'):
                    page.clock.run_for(2050)
                    receipt(33,hp)
                    page.clock.run_for(250)
                    assert no_notice() and page.evaluate("state.heartL")==hp
                page.keyboard.press('b')
                assert no_notice() and page.evaluate("state.screen==='arrange'")
                page.keyboard.press('b')
                assert no_notice() and page.evaluate("state.screen==='map'")
                press('4A' if elite else '2A','leave')
                assert no_notice() and page.evaluate("state.screen==='map' && !anim")
    # Test display of a capped recharge and a full heart. No sample file changes.
    for actual in [8.67,0]:
        entry(False)
        page.evaluate("""v=>{state.victory={...state.victory,left:60-v,restore:v};state.heartL=60}""",actual)
        press('coins','claim')
        if actual:receipt(actual,60)
        else:assert no_notice() and page.evaluate('state.screen==="map" && state.heartL===60')
        report['boundary'].append(dict(synthetic=True,restored=actual,title=page.locator('#place').text_content()))
    # Real-time controls stay active, including before a notice can fade.
    entry(False)
    page.keyboard.press('m')
    page.keyboard.press('3')
    page.keyboard.press('Enter')
    page.clock.run_for(2810)
    receipt(33,51.33)
    assert page.evaluate("document.activeElement.dataset.key==='2A'")
    page.keyboard.press('g')
    page.screenshot(path=OUT/'gray.png',clip=dict(x=0,y=0,width=1280,height=720))
    page.keyboard.press('g')
    page.keyboard.press('ArrowUp')
    assert page.evaluate('Estuary.dest>0')
    page.keyboard.press('End')
    page.keyboard.press('Enter')
    assert no_notice() and page.evaluate("anim.kind==='sail'")
    page.clock.run_for(1370)
    assert page.evaluate("state.screen==='shop' && state.heartL===51.33")
    page.keyboard.press('m')
    press('leave')
    assert no_notice()
    entry(True)
    press('pick2','claim','leave')
    receipt(33,45.33)
    page.keyboard.press('r')
    assert no_notice() and page.evaluate("state.at==='1A' && !state.victory")
    # A narrow viewport and an immediate tap through to the next stop.
    touch=browser.new_page(offline=True,has_touch=True,reduced_motion='reduce',viewport=dict(width=844,height=390))
    touch.goto((ROOT/'index.html').as_uri()+'?bottle=3d#elite')
    for name in ('pick1','claim','bottle','claim'):
        touch.locator('[data-key="'+name+'"]').tap()
    assert touch.evaluate("state.heartL===45.33 && $('place').textContent==='心血回充+33 L'")
    touch.screenshot(path=OUT/'touch.png')
    touch.locator('[data-key="4B"]').tap()
    assert touch.evaluate("state.screen==='temple' && !$('place').querySelector('b')")
    report.update(touch=True,pack=True,repeat=False,skipAndSelect=True,keyboard=True,engine=browser.version)
    browser.close()
assert not report['errors'],report['errors']
(OUT/'checks.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print(len(report['paths']),'award paths, 2 display boundaries, expiry, early navigation, no repeat, keyboard and touch OK.')
