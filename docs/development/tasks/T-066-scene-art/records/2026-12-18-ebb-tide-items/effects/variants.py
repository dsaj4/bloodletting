"""Extra real mouse checks. The first explicitly removes a partner in the bag."""
from stage import *
def unload(s):
 p=s.p
 s.advance(200)
 keys=s.ev('Array.from(document.querySelectorAll("[data-key]"),e=>e.dataset.key)')
 assert 'VSL-0042~2' in keys,keys
 p.click('[data-key="VSL-0042~2"]',force=True)
 s.advance(200)
 p.click('[data-key="dock"]',force=True)
 s.advance(460)
 assert s.ev("state.units.find(p=>p.id==='VSL-0042~2').x===0||!state.units.find(p=>p.id==='VSL-0042~2').x")
 assert s.ev("!!state.units.find(p=>p.id==='VSL-0035~1').x")
 s.shot(scratch/'separate.png')
def action(s,t,uid,age,file):
 s.at(t)
 s.hit(uid)
 s.at(t+age)
 row=s.ev("""()=>{const e=Voyage.run.game.events.find(e=>e.type==='fire'&&!e.side);
   return {node:Voyage.run.node.id,uid:e.uid,at:e.t,hit:e.hit,damage:e.damage,healed:e.healed,ward:e.shield,
    notes:e.notes,drain:e.drain,flood:e.flood,bells:e.bells,proof:BL.tideFacts(e)}}""")
 assert row['proof'] and row['uid']==uid,row
 if file:s.shot(out/file)
 return row
def check(s):
 s.begin('pump',arrange=unload)
 buoy=action(s,5.95,1,.30,'buoy.png')
 assert (buoy['drain'],buoy['flood'],buoy['bells'])==(0,4,1),buoy
 assert buoy['proof']['parts']==[[1,35]]
 s.begin('watch',True,'8A')
 s.at(4.2)
 s.shot(out/'lung-ready.png')
 s.at(8.21)
 s.shot(out/'lung-alert.png')
 alert=action(s,8.24,1,.29,None)
 assert alert['proof']['warning'] and alert['healed']==4
 s.begin('deep',True,'8A')
 prey=action(s,10.12,1,.255,'hunt.png')
 assert prey['hit']==8 and '猎潜' in prey['notes'],prey
 return dict(buoy=buoy,alert=alert,prey=prey)
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome')
  s=Desk(b,'new',960)
  try:
   result=check(s)
   (out/'variants.json').write_text(json.dumps(result,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
   print('Solo buoy, warning ribs, hunting in 8A passed',flush=True)
  except Exception:
   print(s.errors,flush=True)
   s.shot(scratch/'variant-error.png')
   raise
  finally:s.close();b.close()
