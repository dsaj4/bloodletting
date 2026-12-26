"""Open every module and read each design in the actual offline catalogue."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
states={
    'demo':'Front.active && Voyage.run.stage==="map"',
    'title':'Front.active && $("codex").hidden',
    'manual':'Front.active && !$("codex").hidden',
    'map':'state.screen==="map" && state.at==="1A"',
    'workshop':'state.screen==="shop" && !state.picked',
    'forge':'state.screen==="shop" && state.picked==="forge"',
    'blade':'state.screen==="blade"',
    'court':'state.screen==="rest"',
    'temple':'state.screen==="temple"',
    'pack':'state.screen==="arrange"',
    'tide':'state.screen==="tide"',
    'loot':'state.screen==="loot" && BottleLens.enabled',
    'bonus':'state.screen==="bonus"',
    'recharge':'state.screen==="map" && $("place").textContent.includes("+33 L")',
    'victory':'Ending.active && $("ending").classList.contains("won")',
    'defeat':'Ending.active && !$("ending").classList.contains("won")',
    'ledger':'Ending.active && !$("chronicle").hidden && $("battles").children.length>0'
}
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge")
    page=browser.new_page(offline=True,viewport={"width":1280,"height":760},reduced_motion="reduce")
    page.set_default_timeout(6500)
    page.on("pageerror",lambda e:errors.append(str(e.stack)[:350]))
    page.on("request",lambda r:errors.append(r.url) if not r.url.startswith(("file:","blob:","data:")) else None)
    page.goto((ROOT/"review.html").as_uri(),wait_until="commit")
    page.wait_for_selector("#drawer[open] .shelf")
    page.wait_for_function("Array.from(document.images).every(i=>i.complete && i.naturalWidth)")
    entries=page.evaluate("editions.map(p=>p.id)")
    assert set(entries)==set(states)|{'prepare','combat'}
    for n,module in enumerate(entries):
        page.locator(f'[data-spec="{n}"]').click()
        page.wait_for_selector('#pageSpec img')
        assert page.locator('#pageSpec p').count()==5
        assert page.locator('#pageSpec h2').inner_text()==page.evaluate('editions['+str(n)+'].title')
        page.locator('#pageSpec button').click()
    for module in entries:
        page.goto((ROOT/module/'index.html').as_uri(),wait_until='commit')
        page.wait_for_function("typeof state==='object'")
        if module in ('prepare','combat'):
            page.locator('#enter').click()
            page.locator('[data-key="1A"]').click()
            go=page.frame_locator('#duel').locator('[data-do=start]')
            go.wait_for()
            assert page.evaluate('Voyage.run.stage==="prep"')
            if module=='combat':
                go.click()
                assert page.evaluate('Voyage.run.stage==="fight"')
        else:
            assert page.evaluate(states[module]),module
        assert not errors,(module,errors)
    print(len(entries),'designs and entries, including live prep and combat, OK')
    browser.close()
