"""Exercise the published single file in an otherwise empty directory, with networking disabled."""
import base64
import json
import shutil
from hashlib import sha256
from playwright.sync_api import sync_playwright
from proofs import ROOT, SCRATCH, PROOFS, ARG, SHOTS

DIFF = """async ([side,url])=>{
  const c=document.querySelector('#'+side+' canvas');
  const saved=new Image();saved.src=url;await saved.decode();
  if(saved.width!==c.width||saved.height!==c.height)throw Error('Mismatched canvas size');
  const pairs=[saved,c].map(item=>{
    const q=Object.assign(document.createElement('canvas'),{width:c.width,height:c.height});
    const g=q.getContext('2d',{willReadFrequently:true});
    g.drawImage(item,0,0);
    return new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer);
  });
  let n=0,x0=c.width,y0=c.height,x1=-1,y1=-1;
  for (let i=0;i<pairs[0].length;i++) {
    if(pairs[0][i]===pairs[1][i]) continue;
    n++;
    const x=i%c.width,y=i/c.width|0;
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
  }
  return n?[n,x0,y0,x1,y1]:[0];
}"""
def verify_file(pw):
    folder=SCRATCH / 'alone'
    folder.mkdir(exist_ok=True,parents=True)
    target=folder / 'index.html'
    shutil.copyfile(ROOT/'index.html',target)
    assert list(folder.iterdir())==[target]
    browser=pw.chromium.launch(**ARG)
    page=browser.new_page(offline=True,service_workers='block',viewport={'width':1440,'height':900})
    errors, requests, compared, layouts=[],[],[],[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda req:requests.append(req.url) if req.url!=target.as_uri() else None)
    page.goto(target.as_uri())
    page.set_default_timeout(15000)
    def click(s):
        page.locator(s).click()
        assert not errors, errors
    def tab(name):
        click('[data-scene="'+name+'"]')
    def verify(name, sides=('right','left')):
        for side in sides:
            ver=8 if side=='right' else 0
            ref=PROOFS / f'r{ver}' / (name+'.png')
            data='data:image/png;base64,'+base64.b64encode(ref.read_bytes()).decode('ascii')
            diff=page.evaluate(DIFF,[side,data])
            compared.append(dict(plate=name,version=ver,difference=diff))
            if diff[0]:
                print('mismatch',compared[-1],flush=True)
    def digest():
        return sha256(page.locator('#right canvas').evaluate("c=>c.toDataURL()").encode()).hexdigest()
    def resize(w,h,label):
        page.set_viewport_size(dict(width=w,height=h))
        overflow=page.evaluate("""()=>Math.max(document.body.scrollWidth-window.innerWidth,
             ...[...document.querySelectorAll('button,select,canvas,#note')].filter(e=>e.offsetWidth)
            .map(e=>Math.round(e.getBoundingClientRect().right-window.innerWidth)))""")
        assert overflow<=1,(w,h,overflow)
        layouts.append([w,h,label])
    print('one-file playback',flush=True)
    assert page.locator('#left').is_hidden()
    for w,h in [(1920,1080),(1440,900),(1280,720),(1061,700),(1024,768),(768,990),(390,844),(320,680)]:
        resize(w,h,'duel')
    resize(1366,768,'controls')
    click('[data-ed=both]')
    verify('duel')
    click('#mono')
    click('#thumb')
    assert page.locator('#right canvas').evaluate('c=>getComputedStyle(c).filter')=='grayscale(1)'
    assert page.locator('#right canvas').bounding_box()['width']<=384
    page.keyboard.press('g')
    click('#large')
    assert page.locator('#exit').is_visible()
    page.keyboard.press('Escape')
    assert page.locator('#exit').is_hidden()
    assert page.locator('#thumb').get_attribute('aria-pressed')=='false'
    page.keyboard.press('a')
    assert page.locator('#right').is_hidden()
    page.keyboard.press('a')
    assert page.locator('#left').is_hidden()
    click('[data-ed=both]')
    for name in ('hands','flow','bone','ward','claw'):
        tab(name)
        if name=='bone':
            page.keyboard.press('Space')
            assert page.locator('#play').get_attribute('aria-label')=='暂停'
            page.keyboard.press('Space')
            assert page.locator('#play').get_attribute('aria-label')=='播放'
        for tag,(scene,t,view) in SHOTS.items():
            if tag=='duel' or name!=scene:
                continue
            if name not in ('hands','flow'):
                page.locator('#views button').nth(int(view=='detail')).click()
            b=page.locator('#cues button').filter(has_text=f'{t:.2f}')
            b.click()
            assert abs(float(page.locator('#time').input_value())-t)<1.e-5
            verify(tag)
        print(name,'checked',flush=True)
        if name=='hands':
            views=[]
            for i in (0,1,2):
                page.locator('#views button').nth(i).click()
                views.append(digest())
            assert len(set(views))==3
        if name=='flow':
            page.locator('#cues button').filter(has_text='6.21').click()
            resize(375,810,'compare')
            resize(820,1020,'compare')
            resize(1280,720,'compare')
            looks=[]
            for i in (0,1,2):
                page.locator('#modes button').nth(i).click()
                looks.append(digest())
            assert len(set(looks))==3
            page.locator('#views button').last.click()
            assert digest()!=looks[-1]
            click('#next')
            assert float(page.locator('#time').input_value())>6.21
            click('#back')
            assert float(page.locator('#time').input_value())<6.21
            scrub=page.locator('#time')
            scrub.click(position={'x':scrub.bounding_box()['width']*.25,'y':18})
            assert 2.1<float(scrub.input_value())<2.7
            page.select_option('#speed','.5')
            click('#play')
            page.wait_for_function("()=>Number(document.querySelector('#time').value)>2.9")
            click('#play')
            assert page.locator('#play').get_attribute('aria-label')=='播放'
            page.select_option('#speed','1')
    tab('sheet')
    verify('sheet')
    tab('rack')
    assert page.locator('[data-ed=before]').is_disabled()
    verify('rack0',('right',))
    page.locator('#views button').last.click()
    verify('rack1',('right',))
    tab('cups')
    verify('cups',('right',))
    tab('duel')
    verify('duel')
    click('[data-ed=after]')
    print('playing five clips',flush=True)
    click('#all')
    for name in ('hands','flow','bone','ward','claw'):
        page.locator('[data-scene="'+name+'"][aria-pressed=true]').wait_for(timeout=20000)
        page.wait_for_function("()=>Number(document.querySelector('#time').value)>0.10")
    page.wait_for_function("()=>document.querySelector('#all span').textContent==='连播五段'",timeout=10000)
    assert page.locator('#time').input_value()=='5.2'
    assert not errors and not requests, (errors,requests)
    report=dict(chrome=browser.version,indexSHA256=sha256(target.read_bytes()).hexdigest(),
                externalRequests=requests,exceptions=errors,checked=compared,layouts=layouts,
                continuousPlay=['hands','flow','bone','ward','claw'])
    browser.close()
    (PROOFS/'player.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n','utf-8')
    assert all(f['difference']==[0] for f in compared), 'Recheck differences in player.json'
    print(len(compared),'direct frame checks;',len(layouts),'layout checks; complete playback; no requests or page errors')

if __name__=='__main__':
    with sync_playwright() as pw:
        verify_file(pw)
