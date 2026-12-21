"""Compare the standalone game with the accepted H captures offline."""
import hashlib
import json
import re
from PIL import Image, ImageChops
from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright

from assemble import OUT, HERE, FONTS, build, patch
import verify

play = OUT / 'play.html'
data = play.read_bytes()
assert data == build(patcher=patch)
assert data.count(b'@font-face') == 3
assert not any(k in data for k in (b'stepCopyStudy', b'data-type-b', b'EbbGrid', b'Lamp12', b'TileBook'))
proof = verify.ROOT / '.tmp/standard'
proof.mkdir(exist_ok=True)
ref = HERE / 'body/proof'
old = json.loads((ref / 'report.json').read_bytes())
chars = set(re.findall(r'[\u3400-\u9fff]', verify.SOURCE.read_text('utf8')))
with TTFont(FONTS['EbbPixel']) as font:
    missing = sorted(chars - set(map(chr, font.getBestCmap())))
    assert not missing, missing
report = dict(sha256=hashlib.sha256(data).hexdigest(), bytes=len(data), han=len(chars),
              fontBytes={f:p.stat().st_size for f,p in FONTS.items()})


def check(page, frame):
    for doc in (page, frame):
        loaded = doc.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)")
        assert set(FONTS) <= set(loaded), loaded
    families = [frame.locator(sel).first.evaluate('e=>getComputedStyle(e).fontFamily')
                for sel in ('.ebbFocus b', '.rowline', '.ebbFocus small', '.ebbFocus small i')]
    assert families[0].startswith('Finial16, Jacquard24')
    assert all(f.startswith('EbbPixel') for f in families[1:])
    return families


with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    report['chrome'] = browser.version
    for w in (1024, 1280):
        row = verify.run(browser, w, True, play=play, proof=proof, check=check, variant='h', switchable=False)
        for field in ('hot', 'events', 'shelf', 'digits', 'fight', 'loot'):
            assert row[field] == old[str(w)+'h'][field], (field, row[field])
        diffs = {}
        for path in sorted(ref.glob(f'{w}-h-*.png')):
            actual = Image.open(proof / path.name).convert('RGB')
            expected = Image.open(path).convert('RGB')
            assert actual.size == expected.size
            diffs[path.stem.split('-')[-1]] = ImageChops.difference(actual, expected).getbbox()
        print(w, diffs, flush=True)
        assert len(diffs) == 8
        row['differenceBoundsVsH'] = diffs
        report[str(w)] = row
    live = browser.new_page(offline=True, viewport=dict(width=1280, height=720))
    errors = []
    live.on('pageerror', lambda e:errors.append(str(e)))
    live.goto(play.as_uri()+'?seed=8&copy=i')
    live.wait_for_function('window.Voyage?.packArt')
    live.click('#ebbOpen')
    live.click('#ebbShelf [data-type=V]')
    live.click('#ebbList [data-id=VSL-0015]')
    for key in ('F2','F3'):
        live.keyboard.press(key)
        assert live.locator('.shelfText').evaluate("e=>getComputedStyle(e).fontFamily.startsWith('EbbPixel')")
    live.click('#ebbClose')
    live.click('#enter')
    live.wait_for_function('!Front.active&&!anim')
    live.click('[data-key="1A"]')
    live.wait_for_function('Voyage.run.game?.t>0')
    live.wait_for_function('t=>Voyage.run.game.t>t+.5', arg=live.evaluate('Voyage.run.game.t'))
    assert not errors, errors
    report['live'] = 'fixed H, fight >0.5s'
    browser.close()
(OUT / 'report.json').write_bytes((json.dumps(report, ensure_ascii=False, indent=2)+'\n').encode())
