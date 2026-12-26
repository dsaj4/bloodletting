"""Before, same current scene with original effects, current effects.
Same viewport, actual input ticks and unmodified JavaScript combat events."""
from stage import *
import hashlib,subprocess
subprocess.run([sys.executable,'-B',str(out/'checkpoint.py'),'--page'],check=True)
matches={'requiem':('last',13.16,1,.292),'mirror':('nest',9.63,3,.36),
         'coffin':(29,4.23,1,.36),'shell':('shell',9.28,1,.36)}
data={}
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 for v in ('old','off','new'):
  s=Desk(b,v)
  for key,(kit,t,i,age) in matches.items():
   s.begin(kit);s.at(t);s.hit(i);s.at(t+age)
   name=key+'-'+v+'.png'
   s.shot(out/name)
   state=s.ev("""()=>{const f=Voyage.run.game;
     return {t:f.t,events:f.events,inputs:f.inputs,hp:[f.me.hp,f.foe.hp],pools:[f.me.pool,f.foe.pool],shields:[f.me.shield,f.foe.shield]}}""")
   blob=hashlib.sha256(json.dumps(state['events'],sort_keys=True).encode('utf8')).hexdigest()
   del state['events']
   row=data.setdefault(key,dict(kit=kit,offset=age,state=state,eventsHash=blob,files={}))
   assert row['eventsHash']==blob and row['state']==state,(v,key,row['state'],state)
   row['files'][v]={'name':name,'hash':hashlib.sha256((out/name).read_bytes()).hexdigest()}
   print(v,key,state['t'],s.clicks,blob[:12],flush=True)
  s.close()
 b.close()
for key,row in data.items():assert row['files']['new']['hash']!=row['files']['off']['hash'],key
(out/'comparisons.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
