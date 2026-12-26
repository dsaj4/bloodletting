"""Paint scale and colour studies in Edge. The foreground is identical in each trial."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'title'/'proofs'
OUT.mkdir(exist_ok=True)
# Values correspond to the four rows of paint in farShore(). The chosen
# window colours are baked into the source, the other swatches stay here.
colours=[
    ('Ⅰ　暮紫', '#372e4a #74647b #c38978 #aca1c6 #2e2442 #e2acab #75617a #4e405c #221c30 #958495 #e4b698 #88769e9b #957ea5 #a391a8'),
    ('Ⅱ　孔雀石', '#163244 #497274 #bb836c #64bdac #21383d #cebe97 #496969 #2e454f #151b29 #799484 #efc794 #5076808d #588c92 #739698'),
    ('Ⅲ　烟红', '#441925 #963431 #a27153 #cf6750 #50111c #fe9076 #7b3038 #4b1829 #251427 #a66654 #ff9862 #842e3e90 #b84232 #a65d4c'),
    ('Ⅳ　铅蓝', '#222937 #4c627c #ba7871 #8ca7c5 #202539 #c9a49f #586079 #303953 #191726 #6f7892 #eeb287 #63749691 #6b7794 #828ca1')
]
SWATCH=3
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    p=browser.new_page(offline=True,viewport=dict(width=1162,height=748))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((ROOT/'title'/'studies.html').as_uri())
    p.screenshot(path=OUT/'studies.png')
    p.set_viewport_size(dict(width=1600,height=950))
    p.clock.install(time=1700000000)
    p.clock.pause_at(1700000002)
    p.goto((ROOT/'index.html').as_uri()+'#title')
    p.mouse.move(0,0);p.clock.run_for(284)
    # The plate is composed of scaled copies of the title DOM, including
    # the actual control labels and the 960 × 540 art canvas.
    p.evaluate("""()=>{
        const sheet=document.createElement('section');
        sheet.id='sheet';
        sheet.style.cssText='position:fixed;inset:0 auto auto 0;z-index:99999;display:grid;grid-template-columns:640px 640px;background:#0c0b10;color:#c8b492;padding:14px;gap:8px 14px';
        document.body.append(sheet);
        window.plate=(caption,gray)=>{
            const frame=document.createElement('div'),label=document.createElement('div');
            frame.style.cssText='position:relative;width:640px;height:398px;overflow:hidden';
            const shot=$('front').cloneNode(true);
            shot.style.cssText='transform:scale(.4);left:0;top:0;filter:'+(gray?'grayscale(1)':'none');
            shot.querySelector('canvas').getContext('2d').drawImage($('chapel'),0,0);
            label.style.cssText='position:absolute;bottom:8px;left:13px;font:17px SimSun,serif';
            label.textContent=caption;
            frame.append(shot,label);sheet.append(frame)
        }
    }""")
    board=p.locator('#sheet')
    code=(ROOT/'title'/'front-art.js').read_text(encoding='utf8')
    prefix,tail=code.split('  function farShore(',1)
    sky,end=tail.split('  function flood(',1)
    for label,col in colours:
        draft=sky
        for a,b in zip(colours[SWATCH][1].split(),col.split(),strict=True):
            assert a in sky,a
            draft=draft.replace(a,b)
        script=prefix+'  function farShore('+draft+'  function flood('+end
        p.add_script_tag(content=script.replace('const Chapel=', 'window.Study='))
        p.evaluate("""label=>{
            const old=c;
            c=$('chapel').getContext('2d');
            Study.paint(.28);c=old;
            plate(label,false)
        }""",label)
    p.screenshot(path=OUT/'colours.png',clip=board.bounding_box())
    p.evaluate("document.getElementById('sheet').replaceChildren()")
    for label,progress,mono in [('起始',0,False),('明度',0,True),('开闸',.56,False),('开闸明度',.56,True)]:
        p.evaluate("""([caption,progress,mono])=>{
            const old=c;
            c=$('chapel').getContext('2d');
            Chapel.paint(.28,'',progress);c=old;
            $('enter').style.transform='translateY('+43*ease(progress*5)+'px)';
            plate(caption,mono)
        }""",[label,progress,mono])
    p.screenshot(path=OUT/'tones.png',clip=board.bounding_box())
    assert not errors,errors
    browser.close()
print('Four compositions, four palettes and two moments in colour / grayscale verified.')
