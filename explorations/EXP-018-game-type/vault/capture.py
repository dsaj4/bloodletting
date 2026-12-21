"""Apply display faces to F in memory only. Capture native-size game crops."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64encode
import hashlib,json

root=Path(__file__).resolve().parent
game=root.parent/'bitmap/play.html'
assert hashlib.sha256(game.read_bytes()).hexdigest()=='2b928fc808b05414c9496c65523aee611e8e635e019b2a399a2761be35e8612b'
faces={'Lamp12':36,'Lamp16':32,'Finial16':32,'Doll16':32,'TileHeavy':30}
proof=root/'proof'
proof.mkdir(exist_ok=True)
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome')
    for w in (1024,1280):
        errors=[]
        h=w*9//16
        page=browser.new_page(offline=True,viewport=dict(width=w,height=h),reduced_motion='reduce')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(game.as_uri()+'?seed=8')
        page.wait_for_function('Voyage.packArt')
        for path in (root/'fonts').glob('*.woff2'):
            data=b64encode(path.read_bytes()).decode()
            page.add_style_tag(content='@font-face{font-family:'+path.stem+';src:url(data:font/woff2;base64,'+data+');font-weight:100 900}')
        for sel,kind,y,height in [('#enter','start',.70,.19),('#place','map',0,.166)]:
            if sel=='#place':
                page.click('#enter')
                page.wait_for_function('!Front.active&&!anim&&state.screen==="map"')
            el=page.locator(sel)
            baseline=el.bounding_box()
            assert el.inner_text() in ('开始游戏','赤潮圣堂')
            for family,size in faces.items():
                el.evaluate("""async (el,[face,size])=>{
                    if(!(await document.fonts.load('700 30px '+face,el.innerText)).length)throw Error(face);
                    el.style.fontFamily=face+', EbbPixel, sans-serif';
                    el.style.fontSize=size+'px';
                    await document.fonts.ready;
                    if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)throw Error(face+' overflow');
                }""",[family,size*1600/w])
                if sel=='#enter':
                    assert el.bounding_box()==baseline
                page.screenshot(path=proof/f'{w}-{family}-{kind}.png',
                                clip=dict(x=round(w*.34),y=round(h*y),width=round(w*.32),height=round(h*height)))
            el.evaluate("el=>{el.style.removeProperty('font-family');el.style.removeProperty('font-size')}")
        assert not errors,errors
        print(w,browser.version,flush=True)
        page.close()
    browser.close()
