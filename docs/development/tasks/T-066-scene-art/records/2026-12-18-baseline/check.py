"""Offline checks for the local book. --capture replaces only guide.png."""
from pathlib import Path
import os
import re
import sys
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
os.environ.update(TEMP=str(here), TMP=str(here), NODE_DISABLE_COMPILE_CACHE='1')
uri = (here / 'index.html').as_uri()
plates = re.findall(r'!\[(.*?)\]\((.*?)\)', (here / 'README.md').read_text(encoding='utf-8'))


def validate_book(p, capture):
    p.goto(uri)
    p.wait_for_selector('#mainImage')
    if capture:
        p.evaluate('()=>document.querySelector("#mainImage").decode()')
        p.screenshot(path=here / 'guide.png')
    labels = []
    assert p.locator('#nav a').count() == 8
    for i, tab in enumerate(p.locator('#nav a').all(), 1):
        tab.click()
        p.wait_for_selector(f'#nav a:nth-child({i})[aria-current]')
        assert p.locator('#points p').count() == 3
        for j, thumb in enumerate(p.locator('#thumbs button').all(), 1):
            thumb.click()
            p.wait_for_url(uri + f'#{i:02d}-{j}')
            p.evaluate('()=>document.querySelector("#mainImage").decode()')
            assert p.locator('#mainImage').evaluate('img=>img.naturalWidth>0 && img.src.startsWith("data:image/")')
            assert p.locator('#label').inner_text() == thumb.get_attribute('title')
            assert p.locator('#caption').inner_text()
            labels.append(thumb.get_attribute('title'))
    assert labels == [label for label, file in plates]
    p.reload()
    assert p.locator('#label').inner_text() == labels[-1]
    p.keyboard.press('ArrowLeft')
    assert p.locator('#label').inner_text() == labels[-2]
    p.keyboard.press('ArrowRight')
    assert p.locator('#label').inner_text() == labels[-1]
    p.keyboard.press('1')
    p.wait_for_selector('#nav a:first-child[aria-current]')
    p.click('#how')
    assert p.locator('#help p').count() >= 4
    p.keyboard.press('Escape')
    p.click('#gray')
    assert p.locator('#mainImage').evaluate('x=>getComputedStyle(x).filter==="grayscale(1)"')
    p.keyboard.press('s')
    assert p.locator('#frame').evaluate('x=>x.firstElementChild.offsetWidth < x.offsetWidth/2')
    p.click('#small')
    with p.expect_file_chooser() as choose:
        p.click('#compare')
    choose.value.set_files(here / plates[1][1])
    p.wait_for_selector('#remove:visible')
    assert p.locator('#mainImage').get_attribute('src').startswith('blob:')
    p.keyboard.press('Space')
    assert p.locator('#label').inner_text() == labels[0]
    p.click('#frame')
    p.click('#native')
    assert p.locator('#large').evaluate('x=>x.naturalWidth===x.clientWidth')
    p.click('#flip')
    assert p.locator('#large').get_attribute('src').startswith('blob:')
    p.keyboard.press('Escape')
    p.click('#remove')
    assert p.locator('#label').inner_text() == labels[0]
    p.keyboard.press('g')
    for w, h in [(1440,900), (1366,768), (1280,720), (1024,768), (840,800), (390,844), (320,700)]:
        p.set_viewport_size(dict(width=w, height=h))
        for n in (1, 5, 7):
            p.keyboard.press(str(n))
            p.wait_for_selector(f'#nav a:nth-child({n})[aria-current]')
            assert p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth'), (w, n)
            if w >= 1280:
                assert p.locator('#thumbs').evaluate('x=>x.getBoundingClientRect().bottom<=innerHeight'), (w,n)
    p.click('#next')
    p.click('#frame')
    assert p.locator('#full').is_visible()
    p.locator('#full .exit').click()
    print(len(labels), 'plates, captions, deep link, shortcuts, draft comparison, 7 widths OK', flush=True)


def try_demo(p):
    p.set_viewport_size(dict(width=1280,height=720))
    with p.expect_popup() as target:
        p.click('#demo')
    demo = target.value
    demo.wait_for_load_state()
    assert demo.url == (here.parent / '2026-12-18-pack/demo.html').as_uri()
    demo.click('#enter')
    demo.wait_for_function('!Front.active&&!anim')
    demo.keyboard.press('b')
    demo.wait_for_function('state.screen==="arrange"&&!anim&&!Bench.flow.active')
    demo.click('[data-key="flow"]')
    demo.wait_for_function('Bench.flow.me.t>.2')
    demo.keyboard.press('p')
    demo.keyboard.press('b')
    demo.wait_for_function('!anim && state.screen==="map"')
    demo.click('[data-key="1A"]')
    demo.wait_for_selector('#duel')
    demo.wait_for_function('Voyage.run.game.t>=2.05')
    assert demo.evaluate('Voyage.run.stage==="fight"&&!Voyage.run.game.inputs.length')
    demo.close()
    print('Book -> demo -> pack -> preview -> map -> combat OK', flush=True)


with sync_playwright() as api:
    for channel in ('chrome', 'msedge'):
        browser = api.chromium.launch(channel=channel)
        ctx = browser.new_context(viewport=dict(width=1440, height=900), offline=True)
        ctx.set_default_timeout(12000)
        errors = []
        ctx.on('page', lambda page: page.on('pageerror', lambda e: errors.append(str(e))))
        ctx.on('request', lambda r: errors.append(r.url[:125]) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        page = ctx.new_page()
        validate_book(page, channel=="chrome" and "--capture" in sys.argv)
        try_demo(page)
        assert not errors, errors
        print(channel, browser.version, 'offline OK', flush=True)
        browser.close()
