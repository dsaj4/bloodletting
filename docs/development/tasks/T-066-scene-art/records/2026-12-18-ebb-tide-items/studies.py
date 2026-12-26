"""Mouse exercises for offers, relics and the combination drawer."""
from pathlib import Path
exec(compile(Path(__file__).with_name('play.py').read_text(encoding='utf8').split("if __name__==")[0],'play.py','exec'))

def shelf():
 p.goto((root/'demo.html').as_uri()+'?seed=24')
 p.click('#ebbOpen')
 p.wait_for_selector('dialog[open]')
def choose_kit(k,boss=False):
 shelf()
 p.click('[data-id="'+k+'"]')
 p.click('#toBoss' if boss else '#toBag')
 p.wait_for_selector('[data-key="ready"]');p.wait_for_function("!Front.active&&!anim&&state.screen==='arrange'",timeout=15000)
 check('Voyage.run.path.length===0')
 if route!='all':snap(k+'-pack')
 note(k,ev('state.units.map(m=>[m.id,m.x,m.y])'))
def launch(boss=False):
 key('ready')
 if not boss:enter('1A')
 else:
  p.wait_for_selector('#duel')
  check("Voyage.run.node.id==='8A'&&Voyage.run.game.foe.side===1")
def take():
 events=ev("Voyage.run.game.events.filter(e=>['fire','bell','wick','intercept','quake'].includes(e.type))")
 note('events',events)
 assert not errors,errors
 return [e for e in events if e['type']=='fire' and not e['side']]
def studies():
 if route=='all':
  shelf()
  ids=ev("EbbItems.list.map(v=>v.id)")
  assert len(ids)==56
  for i,id in enumerate(ids):
   if i:shelf()
   p.click('[data-type="'+id[0]+'"]')
   p.click('[data-id="'+id+'"]')
   if i in (1,41):snap(id)
   p.click('#toBag')
   p.wait_for_selector('[data-key="ready"]');p.wait_for_function("state.screen==='arrange'&&state.details&&!anim")
   check("state.picked.startsWith('"+id+"~')")
   detail=ev('state.picked')
   button=p.locator('[data-key="'+detail+'"]')
   assert button.is_visible()
   if id in ['VSL-0021','VSL-0030','VSL-0053','RLC-0004','RLC-0005']:snap(id+'-bag')
   key('details','dock')
   check("state.units.some(m=>m.id===state.picked&&!m.x)")
   p.keyboard.press('u')
   check("Voyage.run.hero.items.every((p,i)=>p.x===state.units[i].x&&p.y===state.units[i].y)")
   note(id,detail,button.get_attribute('aria-label'))
  return
 if route=='shelf':
  shelf();snap('kits')
  p.click('[data-type="V"]');p.click('[data-id="VSL-0053"]');snap('whale')
  p.click('#toBag')
  p.wait_for_selector('[data-key="ready"]');p.wait_for_function("state.screen==='arrange'&&state.details&&!anim")
  snap('long')
  key('details','dock','rotate')
  snap('turn')
  key('cell-2-1','ready')
  check("BL.dimensions(Voyage.run.item(1)).join()==='1,3'")
  return
 if route=='buy':
  opening()
  key('pack','VSL-0022~4','dock','melt','burn','ready')
  p.wait_for_function("state.screen==='map'&&!anim")
  note('purse',ev('Voyage.run.gold'))
  key('2A','pick3')
  p.wait_for_function('!anim')
  note('price',ev("({key:state.picked,offer:Journey.offer(state),caption:document.querySelector('.trayText')?.outerHTML,gold:Voyage.run.gold})"))
  assert p.locator('.trayText').is_visible()
  snap('shop')
  key('pay')
  p.wait_for_function('!anim')
  check("BL.cards[Voyage.run.item(5).n].id==='RLC-0013'")
  key('leave','pack','RLC-0013~5','cell-1-1','details')
  snap('placed')
  key('details','ready')
  check("Voyage.run.item(5).x===1")
  note('bought',ev('Voyage.run.item(5)'))
  return
 if route in ['bloom','last','ember']:
  choose_kit(route);launch()
  if route=='bloom':
   at(11.08);fire(3,5);hold(1,1,'flower');fire(4,1)
   a,b=take();assert a['tooth']==3 and a['drain']>=18 and b['shield']==11
  if route=='last':
   at(13.15);hold(3,5,'last');fire(3,5)
   a=take()[0];assert a['hit']==25 and a['threshold']==14
  if route=='ember':
   at(10.52);fire(4,3)
   p.wait_for_function("Voyage.run.game.events.some(e=>e.type==='wick')")
   snap('wick')
   p.wait_for_function("BL.full(Voyage.run.game.me.byId[3])")
   fire(4,3)
   a,b=take()
   assert a['hit']==b['hit']==12 and ev("Voyage.run.game.events.some(e=>e.type==='wick')")
  return
 if route=='nest':
  choose_kit('nest')
  key('VSL-0021~1','details')
  snap('bird')
  key('details','flow')
  p.wait_for_function('Bench.flow.me?.t>9.25',timeout=18000)
  p.keyboard.press('Space')
  snap('red')
  p.keyboard.press('p')
  launch()
  at(5.5);hold(5,3,'mirror')
  at(9.04)
  p.mouse.move(*pt(2,3));p.mouse.down(button='right')
  p.frames[-1].locator('.focusStrip').wait_for()
  snap('thirteen')
  p.mouse.up(button='right');fire(2,3)
  at(12.04);fire(3,4)
  rows=take()
  assert rows[0]['hit']==13 and rows[1]['heal']==4,rows
  return
 if route=='split':
  choose_kit('nest');launch()
  at(11.1);fire(5,2);fire(2,3)
  a,b=take()
  assert a['hit']==7 and b['hit']==13 and b['lights'][0]['second']
  snap('second')
  return
 if route=='shell':
  choose_kit('shell');launch()
  at(4.2);hold(3,1,'dry')
  at(9.05);fire(3,5)
  snap('peel')
  a=take()[0];assert a['shell'] and a['hit']==10 and a['bells']==3 and a['shield']==0
  return
 if route in ['bell','hook','needle']:
  choose_kit(route,True);launch(True)
  if route=='needle':
   at(5.5);fire(3,4);fire(2,2)
   hold(3,2,'speed')
   a,b=take()
   assert a['hit']==9 and b['shield']==6
   return
  p.wait_for_function("Voyage.run.game.foe.groups.some(g=>g.at)",timeout=20000)
  fire(3,5)
  snap('mark')
  at(10)
  snap('result')
  take()
  check("Voyage.run.game.events.some(e=>"+("e.type==='bell'&&e.cause==='quake'" if route=='bell' else "e.type==='intercept'&&e.litres===8")+")")
  return
 if route=='pump':
  choose_kit('pump')
  def box(k):return p.locator('[data-key="'+k+'"]').bounding_box()
  def center(rect):return (rect['x']+rect['width']/2,rect['y']+rect['height']/2)
  p.mouse.move(*center(box('VSL-0041~3')))
  p.mouse.down()
  dest=ev("()=>{const b=Refit.frame(state);return b.cell(2,5)}")
  p.mouse.move(dest[0]*scale,dest[1]*scale,steps=9)
  snap('hover')
  p.mouse.up()
  check("state.units[2].x===2&&Bench.reading.cap===15")
  launch()
  at(7.52);fire(3,5);snap('ring')
  a=take()[0];assert a['flood']==15 and a['drain']==11 and a['hit']==8 and a['bells']==3
  return
 raise ValueError(route)
main()
