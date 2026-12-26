"""Sample real duel inputs. Each row begins a fresh run. No injected game state."""
from stage import *
# short key : title selector, route, list of (second, uid), sample times after last press
cases={
 'whale':('last','1A',[(5.34,1)],(.29,.53)),
 'requiem':('last','1A',[(13.16,1)],(.29,.36,.54,.92)),
 'lamp':(18,'1A',[(4.43,1)],(.245,.49)),
 'pelican':('nest','1A',[(6.25,1)],(.28,.44)),
 'choice':('nest','1A',[(9.63,1)],(.28,.44)),
 'helm':(23,'1A',[(2.36,1)],(.26,.46)),
 'lung':('watch','8A',[(4.2,1)],(.29,)),
 'breath':('watch','8A',[(8.23,1)],(.29,.42)),
 'axe':(28,'1A',[(4.27,1)],(.26,.49)),
 'coffin':(29,'1A',[(4.23,1)],(.22,.36)),
 'ram':(30,'1A',[(5.26,1)],(.26,.42)),
 'spike':(31,'1B',[(11.3,1)],(.27,.435)),
 'clamp':(32,'1A',[(2.43,1)],(.26,.39)),
 'bench':('peal','1A',[(8.17,1)],(.22,.38)),
 'pump':('bloom','1A',[(11.16,1)],(.24,.4)),
 'siphon':('pump','1A',[(5.79,1)],(.22,.38)),
 'crab':('shell','1A',[(4.43,1)],(.22,.36)),
 'shed':('shell','1A',[(9.28,1)],(.15,.36,.51)),
 'prow':('bow','1A',[(4.45,1)],(.29,)),
 'ice':('bow','1A',[(9.39,1)],(.29,.5)),
 'spur':('needle','8A',[(5.5,1)],(.267,.45,1.37)),
 'horn':(55,'1A',[(2.38,1)],(.24,.37)),
 'twice':(55,'1A',[(15.64,1)],(.14,.265,.41,.52)),
 'fang':('lantern','1A',[(6.15,2)],(.31,.45)),
 'dry':('lantern','1A',[(6.15,1),(7.03,2)],(.31,.45)),
 'mirror':('nest','1A',[(9.63,3)],(.136,.36,.47)),
 'second':('nest','1A',[(11.1,5),(11.96,3)],(.11,.31,.46)),
 'hook':('hook','8A',[(8.21,1)],(.36,1.56)),
 'moth':('ember','1A',[(10.6,3)],(2.95,3.11)),
 'flower':('bloom','1A',[(11.16,1),(12.13,2)],(.18,.36)),
 'quake':('bell','8A',[(8.28,1)],(.16,.34,.53)),
 'handbell':('peal','1A',[(8.15,1),(9.03,2)],(.26,.5)),
 'pluck':('peal','1A',[(8.15,1),(9.03,3)],(.26,.49)),
 'sub':('deep','1A',[(13.66,2)],(.19,.48)),
 'block':(32,'1B',[(11.3,1)],(.33,.48)),
 'pick':(50,'1B',[(11.3,1)],(.33,.49)),
 'clot':(25,'1A',[(2.53,1)],(.29,1.13)),
 'speed':('needle','8A',[(5.5,1),(6.53,2)],(.22,.36)),
 'keep':('echo','8A',[(9.19,1)],(.2,.4)),
 'ear':('item=RLC-0010','1A',[(8.23,1)],(1.97,2.13)),
 'flag':('item=RLC-0006','1B',[(11.1,1),(11.87,2)],(.29,.43)),
 'gull':('item=RLC-0007','1A',[(6.52,2)],(.29,.42)),
 'fish':('item=RLC-0008','1A',[(6.46,1)],(.26,.48)),
 'petal':('item=RLC-0011','1A',[(11.16,1),(12.13,2)],(.18,.41)),
 'calyx':('item=RLC-0013','1A',[(11.16,1),(12.13,2)],(.18,.41)),
 'med':(17,'1A',[(2.28,1)],(.19,.34)),
 'shadow':('ember','1A',[(6.28,1)],(.26,.47)),
 'mine':(20,'1A',[(3.83,1)],(.25,.43)),
 'saw':(26,'1A',[(3.36,1)],(.26,.47)),
 'hollow':(33,'1A',[(2.31,1)],(.26,.47)),
 'turn':(39,'1A',[(2.38,1)],(.26,.45)),
 'gaff':(41,'1A',[(2.21,1)],(.23,.45)),
 'harpoon':('deep','1A',[(2.48,1)],(.254,.44)),
 'spoon':(48,'1A',[(2.24,1)],(.24,.43)),
 'knot':(52,'1A',[(2.66,1)],(.24,.43)),
 'cord':('last','1A',[(13.16,2)],(.25,.46)),
 'thread':('last','1A',[(9.43,2)],(.25,.46)),
 'lead':(44,'1A',[(2.53,1)],(.23,.42)),
 'hunt':('deep','8A',[(10.12,1)],(.24,.43)),
 'loose':('hook','8A',[(5.53,1)],(.24,.42)),
}
def eventlist(s):
 return s.ev("""()=>Voyage.run.game.events.filter(e=>['fire','intercept','bell','wick','sub','quake','resist','warn','spillEnd'].includes(e.type)).map(e=>({
     ...e,art:BL.tideFacts(e)}))""")
def take(s,key,folder,detail=False):
 kit,route,actions,ages=cases[key]
 s.begin(kit,route=='8A',route)
 for k,(time,uid) in enumerate(actions):
  s.at(time)
  if detail and k==len(actions)-1:s.shot(folder/(key+'-pre.png'))
  s.hit(uid)
 for j,a in enumerate(ages):
  s.at(time+a)
  if detail or j==0:s.shot(folder/(key+'-'+str(j)+'.png'))
 events=eventlist(s)
 moves=[e for e in events if e['type']=='fire' and not e['side']]
 assert len(moves)==len(actions),(key,moves)
 e=moves[-1]
 assert e.get('art'),(key,e)
 print(key,'clicks',s.clicks,'hit',e['hit'],'heal',e['healed'],'shield',e['shield'],'notes',e['notes'],'lit',e['art']['lit'],'extra',[(v['type'],v.get('art')) for v in events if v['type'] in ('bell','wick','intercept')],flush=True)
 return {'key':key,'loadout':kit,'node':route,'press':actions,'ages':ages,'input':s.clicks,'events':events}
def run(version,width,seq,quiet=False,debug=False):
 folder=scratch/('fx-'+version+str(width)+('-quiet' if quiet else ''))
 folder.mkdir(exist_ok=True)
 rows=[]
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome')
  s=Desk(b,version,width,quiet)
  for key in seq:
   try:
    result=take(s,key,folder,debug)
    rows.append(result)
    (folder/(key+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8')
   except Exception:
    print(key,s.errors,flush=True)
    s.p.screenshot(path=folder/(key+'-oops.png'))
    raise
  s.close()
  b.close()
 return rows
if __name__=='__main__':
 seq=[key for key in sys.argv[3:] if key in cases] or list(cases)
 run(sys.argv[1],int(sys.argv[2]),seq,'--quiet' in sys.argv,'--debug' in sys.argv)
