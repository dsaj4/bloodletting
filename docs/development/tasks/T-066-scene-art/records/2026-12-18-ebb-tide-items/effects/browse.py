"""Exercise the local player's controls, timecodes, comparison sheet and trial jump."""
from stage import *
from urllib.parse import urlsplit,unquote
def start(width,channel='chrome',entry=''):
 global p,b,errors
 errors=[]
 b=pw.chromium.launch(channel=channel)
 p=b.new_page(viewport={'width':width,'height':round(width*9/16)},offline=True,reduced_motion='no-preference')
 p.set_default_timeout(11500)
 p.on('pageerror',lambda e:errors.append(e.stack[:390]))
 p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
 p.goto((out/'index.html').as_uri()+entry)
 p.wait_for_function('video.readyState>=2&&!video.seeking')
 assert not errors,errors
def check(js):
 assert p.evaluate(js),js
 assert not errors,errors
def snap(name):
 p.screenshot(path=scratch/('fx-review-'+name+'.png'))
def widthcheck():
 check("document.documentElement.scrollWidth<=innerWidth+1")
 check("document.querySelector('#list button').offsetWidth<=document.querySelector('#list').clientWidth+1")
def wait():
 p.wait_for_function('video.readyState>=2&&!video.seeking')
def full():
 check('chapters.length===60 && frame===current().focus && index===0')
 check('Math.abs(video.duration-album.frames/album.fps)<.026')
 p.wait_for_function("document.getElementById('list').childElementCount===60")
 widthcheck();snap('1280')
 p.click('#nextFrame');wait();check('frame===current().focus+1&&video.paused')
 p.click('#prevFrame');wait();check('frame===current().focus')
 p.click('#rate');check('video.playbackRate===.5')
 p.click('#play');p.wait_for_function('!video.paused&&frame>=3')
 p.click('#play');check('video.paused')
 p.click('#rate');check('video.playbackRate===.25')
 p.click('#rate');check('video.playbackRate===1')
 p.click('#focus');wait();check('frame===current().focus')
 p.click('#cycle');p.wait_for_function('frame>=34&&!video.paused')
 p.wait_for_function('frame<10&&!video.paused');p.click('#cycle')
 p.click('#all');p.wait_for_function('index===1&&!video.paused')
 p.click('#play');p.click('#all')
 p.click('#pair');p.wait_for_function("current().key==='fish'")
 p.click('#focus');wait();check("frame===current().focus")
 p.click('#prev');check("current().key==='flag'")
 p.click('#next');check("current().key==='fish'")
 p.click('#focus')
 p.click('[data-filter="D"]');check("matches.length>=17&&matches.every(i=>cards[chapters[i].i].pool==='D')")
 p.click('[data-filter="S"]');check("matches.every(i=>chapters[i].items.some(x=>x.startsWith('RLC-')))")
 p.fill('#search','RLC-0009');check("matches.length===1&&chapters[matches[0]].key==='keep'")
 p.click('[data-take=keep]');p.click('#focus');wait();snap('keep')
 p.fill('#search','不存在的段落');check('matches.length===0')
 p.fill('#search','');p.click('[data-filter=all]')
 p.click('a[href="#compare"]')
 for j in range(4):
  p.locator('#pairNames button').nth(j).click()
  for name in ['old','off','new','both']:
   p.click('#'+name)
   for image in ('past','present'):
    p.locator('#'+image).evaluate('el=>el.decode()')
    check("document.getElementById('"+image+"').naturalWidth===1280")
  rect=p.locator('#slide').bounding_box()
  p.mouse.click(rect['x']+.28*rect['width'],rect['y']+.5*rect['height'])
  check("Number(document.getElementById('slide').value)<35")
 p.locator('#pairNames button').first.click()
 p.click('#new')
 p.locator('#plate').scroll_into_view_if_needed()
 snap('compare')
 p.click('#watch');p.click('#focus');wait();check("current().key==='requiem'")
 p.click('#full');p.wait_for_function("document.fullscreenElement!==null")
 p.click('#full');p.wait_for_function("!document.fullscreenElement")
 for card in p.evaluate('album.cards'):
  p.fill('#search',card['id'])
  assert p.locator('#list button').count()>=1,card['id']
 p.fill('#search','')
 # Inspect all 60 actual video frames in the real browser decoder.
 import hashlib
 seen=set()
 result=[]
 for j in range(60):
  p.evaluate("i=>choose(i,false)",j)
  wait()
  key,read,expect=p.evaluate("[current().key,Math.round(video.currentTime*fps),current().start+current().focus]")
  assert read==expect,(key,read,expect)
  frame=p.locator('#screen video').screenshot()
  assert len(frame)>17000,(key,len(frame))
  seen.add(hashlib.sha256(frame).hexdigest())
  result.append([key,read])
 assert len(seen)==60,len(seen)
 print('60 distinct decoded frames at expected times',flush=True)
 for w,h in ((960,540),(390,844),(1440,900)):
  p.set_viewport_size({'width':w,'height':h})
  p.evaluate('window.scrollTo(0,0)')
  widthcheck()
  snap(str(w))
 check("!video.error")
 for url in p.evaluate("[...document.querySelectorAll('a[href],img[src],video[src]')].map(e=>e.getAttribute('href')||e.getAttribute('src')).concat(chapters.map(c=>c.url))"):
  name=unquote(urlsplit(url).path)
  if name:assert (out/name).is_file(),name
def paired():
 p.click('#toStates')
 rows=p.evaluate("album.contrasts")
 assert len(rows)==18
 def registered():
  p.wait_for_function("""()=>{
    const d=document.querySelector('[data-duo][aria-pressed=true]');
    const c=album.contrasts.find(a=>a[2]===d.dataset.duo);
    return [...document.querySelectorAll('#states video')].every((v,j)=>{
      const t=chapters[idOf(c[j+1])];
      const frame=t.start+t.action+Number(document.getElementById('duoSlider').value);
      return v.readyState>=2&&!v.seeking&&!v.error&&Math.floor(v.currentTime*fps+.001)===frame
    })
  }""")
  assert not errors,errors
 for j,(title,a,key,at,*_) in enumerate(rows):
  p.click('[data-duo="'+key+'"]')
  registered()
  assert p.locator('#duoSlider').input_value()==str(at)
  assert p.locator('#duoName').text_content()==title
  assert p.url.endswith('#states-'+key),p.url
  for tag,action in [('aTry',a),('bTry',key)]:
   assert p.locator('#'+tag).get_attribute('href')==p.evaluate('a=>chapters[idOf(a)].url',action)
  if not j:
   p.locator('#states').screenshot(path=out/'states.png')
   p.click('#duoMono');p.click('#duoLens')
   check("document.querySelector('#states').matches('.mono.closeup')")
   registered()
   p.locator('#states').screenshot(path=out/'closeup.png')
   p.click('#duoMono');p.click('#duoLens')
   check("!document.querySelector('#states').matches('.mono,.closeup')")
  p.click('#duoCast')
  registered()
  assert p.locator('#duoSlider').input_value()=='0'
 p.click('#duoNext');registered()
 assert p.locator('#duoSlider').input_value()=='1'
 p.click('#duoPrev');registered()
 assert p.locator('#duoSlider').input_value()=='0'
 p.click('#duoPlay')
 p.wait_for_function("Number(document.querySelector('#duoSlider').value)>3")
 p.click('#duoPlay')
 registered()
 check("document.querySelector('#duoPlay').getAttribute('aria-pressed')==='false'")
 p.click('#duoKey');registered()
 p.click('#bState');check("current().key==='hook'")
 p.click('#focus');wait()
 p.click('#duoLink');registered()
 p.click('[data-duo="breath"]');registered()
 for w,h in [(960,540),(390,844)]:
  p.set_viewport_size({'width':w,'height':h})
  widthcheck()
  p.evaluate("document.querySelector('#states').scrollIntoView()")
  snap('duo-'+str(w))
  if w==960:p.locator('#states').screenshot(path=out/'breath.png')
 p.set_viewport_size({'width':1280,'height':720})
 p.goto((out/'index.html').as_uri()+'#states-hunt')
 p.wait_for_function("document.querySelector('[data-duo=hunt]').getAttribute('aria-pressed')==='true'")
 registered()
 p.click('#bState');check("current().key==='hunt'")
 p.click('#focus');wait()
 p.evaluate("scrollTo(0,0)")
 print('18 pairs synchronized at release and focus, stepping and deep links OK',flush=True)
def trial():
 p.fill('#search','RLC-0009')
 p.click('[data-take=keep]')
 p.click('#try')
 p.wait_for_selector('[data-key=ready]',timeout=25000)
 p.wait_for_function("window.Voyage&&typeof state!=='undefined'&&state.screen==='arrange'&&!anim")
 check("EbbItems.trial&&EbbItems.kit==='echo'")
 p.click('[data-key=ready]')
 p.wait_for_selector('#duel')
 p.wait_for_function("Voyage.run.stage==='fight'&&Voyage.run.node.id==='8A'")
if __name__=='__main__':
 with sync_playwright() as pw:
  for c in ('chrome','msedge'):
   start(1280 if c=='chrome' else 960,c,'' if c=='chrome' else '#keep')
   try:
    if c=='chrome':full();paired()
    else:check("current().key==='keep'");widthcheck()
    trial()
    assert not errors,errors
    print('Player and trial OK',c,b.version,flush=True)
   except Exception:
    print('ERR',errors,flush=True)
    snap('error')
    raise
   finally:b.close()
