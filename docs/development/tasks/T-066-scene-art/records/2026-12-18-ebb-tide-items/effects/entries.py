"""Follow the review player's trial links in a local offline browser.
Each unique URL must open the recorded loadout and accept the normal ready click."""
from stage import *
from urllib.parse import urljoin
def check():
 p=b.new_page(viewport=dict(width=960,height=540),reduced_motion='reduce',offline=True)
 p.set_default_timeout(15000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.stack[:400]))
 p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
 base=(out/'index.html').as_uri()
 p.goto(base)
 p.wait_for_function('typeof album!=="undefined"&&video.readyState>=1')
 takes=json.loads((out/'actions.json').read_text(encoding='utf8'))['takes']
 links=p.evaluate("chapters.map(c=>[c.key,c.node,c.url])")
 assert len(links)==len(takes)
 groups={}
 for (key,node,url),take in zip(links,takes):
  assert (key,node)==(take['key'],take['node'])
  load=groups.setdefault(url,dict(url=url,roster=take['roster'],nodes=[],keys=[]))
  assert load['roster']==take['roster'],key
  load['keys'].append(key)
  if node not in load['nodes']:load['nodes'].append(node)
 for j,(url,load) in enumerate(groups.items()):
  try:
   p.goto(urljoin(base,url))
   p.wait_for_function("window.Voyage && typeof state!=='undefined' && !Front.active&&!anim&&state.screen==='arrange'")
   actual=p.evaluate("""Voyage.run.hero.items.filter(p=>p.x).map(p=>{const v=BL.cards[p.n];
    return {uid:p.uid,x:p.x,y:p.y,id:v.id,name:v.name,tide:v.tide}})""")
   assert actual==load['roster'],(url,actual,load['roster'])
   p.locator('[data-key="ready"]').click()
   if '8A' in load['nodes']:
    assert len(load['nodes'])==1
    p.wait_for_function("Voyage.run.stage==='fight'&&Voyage.run.node.id==='8A'&&!!document.querySelector('#duel')")
   else:
    p.wait_for_function("!anim&&state.screen==='map'")
    for node in load['nodes']:
     assert p.locator('[data-key="'+node+'"]').is_visible(),node
   assert not errors,errors
   print(j+1,load['keys'],flush=True)
  except Exception:
   print('error',url,errors,flush=True)
   p.screenshot(path=scratch/'entries-error.png')
   raise
 p.close()
 report={'browser':'Chrome '+b.version,'width':960,'offline':True,'chapters':len(links),'entries':list(groups.values())}
 (out/'entries.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
 print(len(links),'chapters',len(groups),'distinct bag confirmations OK',flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 try:check()
 finally:b.close()
