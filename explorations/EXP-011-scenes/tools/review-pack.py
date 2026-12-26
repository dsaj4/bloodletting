"""Portable browser-only review edition. Validate it in a fresh offline file origin."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Ship only the live modules, their sources and published proof media.
# A review package is generated on demand, never checked in as a second baseline.
target=ROOT/'review.zip'
modules=[folder for folder in ROOT.iterdir() if (folder/'README.md').is_file()]
assert len(modules)==19
files=[ROOT/name for name in ['README.md','index.html','demo.html','review.html']]
for folder in [ROOT/'src',*modules]:
    files.extend(p for p in folder.iterdir() if p.is_file() and p.suffix in {'.css','.js','.html','.md'})
    files.extend(p for p in (folder/'proofs').glob('*') if p.is_file() and p.suffix in {'.png','.webp','.mp4','.json'})
files=sorted(files)
with ZipFile(target, 'w', ZIP_DEFLATED, compresslevel=3) as z:
    for path in files:
        assert path.is_file() and path.resolve().is_relative_to(ROOT)
        z.write(path, path.relative_to(ROOT).as_posix())
# Keep temporary modules out of the sibling page list, even during a catalogue check.
with TemporaryDirectory(dir=ROOT/'tools', prefix='.review-check-') as folder:
    unpacked = Path(folder).resolve()
    assert unpacked.parent==ROOT/'tools' and unpacked.name.startswith('.review-check-')
    with ZipFile(target) as z:
        assert z.testzip() is None
        z.extractall(unpacked)
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge')
        page=b.new_page(viewport={"width":1280,"height":720},offline=True,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        def failed(r):
            # Edge cancels a partial file read when seeking or replacing the source.
            # Each clip is checked for playback, duration and errors below.
            videos=tuple('/'+p.relative_to(ROOT).as_posix() for p in files if p.suffix=='.mp4')
            if r.resource_type=='media' and r.url.endswith(videos) and r.failure=='net::ERR_ABORTED':
                return
            errors.append((r.url,r.failure))
        page.on('requestfailed',failed)
        page.on('request',lambda r: errors.append(r.url) if not r.url.startswith(unpacked.as_uri()+'/') else None)
        page.set_default_timeout(6000)
        page.goto((unpacked/'index.html').as_uri())
        for branch,keys in [('2A',['pick2','pick2','leave']),('2B',['gift','seal'])]:
            page.locator('#reset').click()
            for key in [branch,*keys]:
                page.locator('[data-key="'+key+'"]').click()
            assert page.evaluate("state.at==='2A' ? state.gold===4 : state.heartL===45.33")
            assert page.evaluate('state.at')==branch and page.evaluate('state.screen')=='map'
        # A real-time forge in the extracted package, with animation enabled.
        page.locator('#reset').click()
        page.locator('[data-key="2A"]').click()
        page.locator('[data-key="forge"]').click()
        page.keyboard.press("m")
        assert not page.evaluate("quiet")
        page.locator('[data-key="forge"]').dblclick()
        page.wait_for_function("anim?.kind==='forge' && anim.p<.36 && Maw.pose(Keeper.motion(anim,anim.origin),time).open>.6")
        page.wait_for_function("anim?.kind==='forge' && anim.p<.60 && Inscriptions.count>350")
        page.wait_for_function("anim?.kind==='forge' && anim.p>.64 && Keeper.motion(anim,anim.origin).draw")
        page.wait_for_function("!anim && state.counter==='forge' && state.gold===6 && state.plus===1")
        page.keyboard.press("m")
        page.locator('[data-key="leave"]').click()
        assert page.evaluate("state.screen==='map' && state.log.length===1")
        print('Live swallow, inscription, return and exit OK.')
        page.locator('#reset').click()
        page.locator('[data-key="2B"]').click()
        page.keyboard.press("m")
        page.locator('[data-key="gift"]').click()
        page.wait_for_function("Umbra.pose(state,time,anim).light>.98")
        page.wait_for_function("Umbra.pose(state,time,anim).clock>2")
        page.keyboard.press("Escape")
        page.wait_for_function("!state.armed && Umbra.pose(state,time,anim).light===0")
        assert page.evaluate("state.heartL===51.33 && state.stash.length===1")
        page.locator('[data-key="gift"]').click()
        page.locator('[data-key="seal"]').click()
        page.wait_for_function("state.screen==='map' && state.heartL===45.33 && state.stash.length===2")
        page.keyboard.press("m")
        print('Live eclipse, withdrawal, quick seal and payment OK.')
        page.locator('[data-key="3C"]').click()
        assert page.evaluate("state.screen==='rest' && state.heartL===45.33")
        page.locator('[data-key="hone"]').click()
        page.locator('[data-key="VSL-0002"]').click()
        page.keyboard.press("m")
        page.locator('[data-key="tend"]').click()
        page.wait_for_function("anim?.kind==='tend' && anim.p>.25")
        page.wait_for_function("state.screen==='map' && state.temper==='VSL-0002' && state.gold===12 && !anim")
        page.keyboard.press("m")
        print('Live 2B to 3C, free temper and return OK.')
        page.goto((unpacked/'court'/'index.html').as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#court')
        assert page.evaluate("state.screen==='rest' && state.heartL===45.33")
        page.locator('[data-key="heal"]').click()
        page.locator('[data-key="tend"]').click()
        page.wait_for_function("state.screen==='map' && state.heartL===60")
        page.locator('#garden').click()
        page.locator('[data-key="grow"]').click()
        page.locator('[data-key="tend"]').click()
        page.wait_for_function("state.screen==='map' && state.heartL===45.33 && state.maxL===66")
        print('Direct entry, rest and extension OK.')
        page.locator('[data-key="4B"]').click()
        page.locator('[data-key="heart"]').click()
        page.locator('[data-key="offer1"]').click()
        page.locator('[data-key="accept"]').click()
        assert page.evaluate("state.screen==='arrange' && state.heartL===41 && state.gold===20")
        page.locator('[data-key="ready"]').click()
        page.goto((unpacked/'temple'/'index.html').as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#temple')
        assert page.evaluate("state.screen==='temple' && state.heartL===45.33")
        page.locator('[data-key="bottle"]').click()
        page.locator('[data-key="offer2"]').click()
        page.keyboard.press("m")
        page.locator('[data-key="accept"]').click()
        page.wait_for_function("anim?.kind==='consecrate' && anim.p>.26")
        page.wait_for_function("state.screen==='arrange' && !anim && state.bottle===2 && state.stash.length===3")
        page.locator('[data-key="VSL-0002"]').click()
        page.locator('[data-key="cell-2-5"]').click()
        page.locator('[data-key="ready"]').click()
        page.wait_for_function("state.at==='4B' && state.screen==='map' && state.stash.length===2 && state.units[2].y===5 && !anim")
        page.locator('[data-key="pack"]').click()
        assert '每行 7' in page.locator('[data-key=shell]').get_attribute('aria-label')
        page.keyboard.press('Escape')
        page.wait_for_function("!anim && state.screen==='map'")
        print('4B from garden, direct shortcut, new heart and narrow bottle refit OK.')
        page.goto((unpacked/'pack'/'index.html').as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#pack')
        assert page.evaluate('quiet && state.stash.length===3')
        for k in ['VSL-0003','cell-3-4','rotate','undo','redo','details']:
            page.locator('[data-key="'+k+'"]').click()
        assert page.evaluate("state.details && state.units[3].r===1 && Bloodlines.preview(state).byId['VSL-0003'].cap===12")
        page.keyboard.press('b')
        assert page.evaluate("state.screen==='map' && state.gold===4 && state.heartL===44.33")
        print('Bench, merge, rotate, undo, redo, inspect and return OK.')
        page.goto((unpacked/'tide'/'index.html').as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#tide')
        assert page.evaluate("quiet && state.heartL===45.33 && state.screen==='tide'")
        page.locator('[data-key=leave]').click()
        assert page.evaluate("state.at==='5C' && state.heartL===45.33 && state.stash.length===2")
        page.locator('#temple').click()
        for k in ['leave','5C','claw']:
            page.locator('[data-key="'+k+'"]').click()
        page.keyboard.press('m')
        page.locator('[data-key=seal]').click()
        page.wait_for_function("anim?.kind==='flood' && anim.p>.35 && state.heartL===45.33")
        page.wait_for_function("state.at==='5C' && state.screen==='map' && state.heartL===38.33 && !anim")
        assert page.evaluate("state.stash.slice(-2).join()==='VSL-0012,RLC-0003'")
        page.keyboard.press('m')
        print('Tide direct, decline, route, double gift, live payment and exit OK.')
        page.goto((unpacked/'loot'/'index.html').as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#loot')
        assert page.evaluate("quiet && !anim && state.screen==='loot' && state.picked===null")
        page.keyboard.press('m')
        page.locator('#loot').click()
        page.wait_for_function("anim?.kind==='pour' && anim.p<.28")
        page.wait_for_function("anim?.kind==='pour' && anim.p>.52 && getComputedStyle(ui).visibility==='hidden'", timeout=13000)
        page.wait_for_function("!anim && state.screen==='loot' && state.stash.length===0 && state.gold===12", timeout=13000)
        page.keyboard.press('m')
        for k in ['pick2','lens','claim','pack','VSL-0006','ready','2A']:
            page.locator('[data-key="'+k+'"]').click()
            if k=='claim':
                assert page.evaluate("quiet && state.heartL===51.33 && $('place').textContent==='心血回充+33 L'")
        assert page.evaluate("state.screen==='shop' && state.stash[0]==='VSL-0006'")
        page.goto((unpacked/'loot'/'elite.html').as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#elite')
        page.keyboard.press('m')
        assert not page.evaluate("quiet")
        page.locator('#elite').click()
        page.wait_for_function("anim?.kind==='pour' && state.victory.elite")
        page.keyboard.press("Space")
        assert page.evaluate("!anim && state.picked===null && state.gold===26 && state.stash.length===2")
        for k in ['coins','claim']:
            page.locator('[data-key="'+k+'"]').click()
        page.wait_for_function("anim?.kind==='claim' && state.gold===26")
        page.wait_for_function("state.screen==='bonus' && !anim && state.gold===31")
        assert page.evaluate("!$('place').classList.contains('recharge')")
        for k in ['bottle','claim']:
            page.locator('[data-key="'+k+'"]').click()
        page.wait_for_function("anim?.kind==='bless' && state.extra===0")
        page.wait_for_function("state.screen==='map' && !anim && state.extra===1 && state.gold===31")
        assert page.evaluate("state.heartL===45.33 && $('place').textContent==='心血回充+33 L'")
        page.wait_for_function("!$('place').textContent")
        page.keyboard.press('m')
        page.locator('[data-key="4A"]').click()
        assert page.evaluate("state.screen==='temple' && state.extra===1")
        print('Live duel to spill, skip, loot, elite, live claims, +5, second reward, pack and continuation OK.')
        page.locator('#book').click()
        page.wait_for_function("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)")
        assert page.locator('#sheets img').count()==len(modules)
        assert page.evaluate("""() => Array.from(document.querySelectorAll('#sheets article')).every(el=>el.querySelector('strong')&&el.querySelector('a.print'))""")
        clips=page.locator('#sheets a[href$=".mp4"]').evaluate_all("links=>links.map(l=>l.getAttribute('href'))")
        assert len(clips)>=6
        for path in clips:
            assert (unpacked/path).is_file()
            page.locator('video').evaluate("""async(v,path)=>{
              v.pause();v.src=path;v.currentTime=2;await v.play()
            }""",path)
            page.wait_for_function("document.querySelector('video').currentTime>=2.22")
            assert page.locator('video').evaluate("v=>v.readyState>=2 && !v.error && v.duration>2.22")
        page.locator('#drawer .close').click()
        for key in ['loot','elite']:
            page.goto((unpacked/'loot'/('elite.html' if key=='elite' else 'index.html')).as_uri(),wait_until='commit')
            page.wait_for_url((unpacked/'index.html').as_uri()+'#'+key)
            assert page.evaluate("BottleLens.enabled && quiet && !anim && state.screen==='loot'")
            page.keyboard.press('m')
            page.locator('#'+key).click()
            page.wait_for_function("anim?.kind==='pour' && anim.p>.44",timeout=12000)
            page.keyboard.press('Space')
            assert page.evaluate("!anim && state.picked===null")
            page.keyboard.press('m')
            for k in (['pick1','claim','bottle','claim'] if key=='elite' else ['pick2','claim']):
                page.locator('[data-key="'+k+'"]').click()
            assert page.evaluate("state.screen==='map' && (state.at==='1A' ? state.stash[0]==='VSL-0006' : state.at==='3B' && state.extra===1 && state.stash[2]==='VSL-0014')")
            assert page.evaluate("$('place').textContent==='心血回充+33 L'")
        print('Reward return notice and recap video OK.')
        print('Offline combat model in both shots, skip, reduced motion, claims and continuation OK.')
        page.goto((unpacked/'title'/'index.html').as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#title')
        assert page.evaluate("Front.active && quiet && $('tools').hidden")
        for name in ['manual','next','next','shut','enter']:
            page.locator('#'+name).click()
        assert page.evaluate("!Front.active && state.at==='1A' && state.screen==='map'")
        for k in ['2A','pick2','pay','leave']:
            page.locator('[data-key="'+k+'"]').click()
        page.locator('#home').click()
        assert page.locator('#enter').inner_text()=='继续旅程'
        page.keyboard.press('m')
        page.locator('#enter').click()
        page.wait_for_function("!Front.active && !anim && state.at==='2A' && state.gold===4 && state.stash.length===2")
        print('Title, three leaves, instant gate, shop, resume and live gate passed in the offline package.')
        for name,rows,button in [('victory',3,'again'),('defeat',1,'toTitle')]:
            page.goto((unpacked/name/'index.html').as_uri(),wait_until='commit')
            page.wait_for_url('**/index.html#'+name)
            page.wait_for_function("Ending.active && quiet && !$('epitaph').inert")
            page.locator('#ledger').click()
            assert page.locator('#battles div').count()==rows
            page.locator('#fold').click()
            page.locator('#'+button).click()
            assert page.evaluate("!Ending.active && "+("Front.active" if name=='defeat' else "state.at==='1A' && !Front.active"))
        print('Both endings, playback, records, map and title exits passed offline.')
        for html in ['landscapes','bench','marks']:
            page.goto((unpacked/'src'/(html+'.html')).as_uri())
            assert page.locator('canvas:visible').first.is_visible()
        assert not errors, errors
        print(len(files),'files,',target.stat().st_size,'bytes. CRC, unpack, shop, oath, garden, temple, refit, book, movie and studios passed offline.')
        b.close()
