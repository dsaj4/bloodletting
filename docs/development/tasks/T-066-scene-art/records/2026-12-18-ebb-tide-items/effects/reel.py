"""Capture unmodified frames of the game in Chrome. No overlay, no injected state.
Run from the item directory with python -B effects/reel.py [--resume]."""
from takes import *
from subprocess import Popen,PIPE,check_output,run as execute
import hashlib,shutil,collections,time
fps=24
width=1280
root=scratch/'recording'
root.mkdir(exist_ok=True)
order='''requiem axe coffin mirror ice breath spur lamp hook choice shed pump siphon bench helm
spike clamp ram twice whale fang dry second moth crab prow lung pelican speed clot block pick
flag fish gull flower petal calyx horn handbell pluck quake keep ear sub harpoon mine saw
hollow turn gaff med shadow spoon knot cord thread lead hunt loose'''.split()
assert len(order)==len(cases)==len(set(order)) and set(order)==set(cases)
def tool(name):
 return shutil.which(name) or str(Path(os.environ['LOCALAPPDATA'])/'Microsoft/WinGet/Links'/(name+'.exe'))
def sha(file):
 return hashlib.sha256(file.read_bytes()).hexdigest()
origin=sha(src/'demo.html')
def probe(file):
 data=json.loads(check_output([tool('ffprobe'),'-loglevel','error','-of','json','-show_streams',str(file)]))
 assert len(data['streams'])==1
 st=data['streams'][0]
 assert (st['width'],st['height'],st['pix_fmt'],st['codec_name'])==(width,width*9//16,'yuv420p','h264')
 return int(st['nb_frames']),float(st['duration'])
def timing(key):
 # Trigger on the exact scheduled click tick. Other presses are aligned to
 # the closest captured frame. The actual click times are retained below.
 kit,node,moves,ages=cases[key]
 tail={'hook':2.34,'moth':3.69,'ear':2.69,'spur':4.35,'clot':4.35,
       'twice':1.0,'requiem':1.045,'speed':1.38,'keep':1.35}.get(key,1.24)
 pre={'sub':3.4,'ice':.82,'shed':.74,'choice':.87,'mirror':.8,'breath':.76,'hook':.78,
      'keep':.72,'pump':.77,'flower':.77,'petal':.77,'calyx':.77,'requiem':.7}.get(key,.46)
 end=moves[-1][0]
 lead=round((end-moves[0][0]+pre)*fps)
 schedule={lead-round((end-t)*fps):uid for t,uid in moves}
 total=lead+round(tail*fps)
 return total,lead,schedule,end-lead/fps
def take_clip(s,key):
 kit,node,moves,ages=cases[key]
 n,hit,press,first=timing(key)
 assert sha(src/'demo.html')==origin
 path=root/(key+'.mp4')
 report=root/(key+'.json')
 s.begin(kit,node=='8A',node)
 pieces=s.ev("""()=>Voyage.run.hero.items.filter(p=>p.x).map(p=>{const v=BL.cards[p.n];
    return {uid:p.uid,x:p.x,y:p.y,id:v.id,name:v.name,tide:v.tide}})""")
 actor={v['uid']:v for v in pieces}
 args=[tool('ffmpeg'),'-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','pipe:0',
  '-an','-c:v','libx264','-preset','veryfast','-threads','3','-crf','16','-g',str(fps),'-pix_fmt','yuv420p',
  '-bf','0','-video_track_timescale','24000','-movflags','+faststart',str(path)]
 proc=Popen(args,stdin=PIPE)
 ticks=[]
 try:
  for j in range(n):
   s.at(first+j/fps)
   if j in press:s.hit(press[j])
   ticks.append(round(s.ev('Voyage.run.game.t')*120))
   frame=s.p.screenshot(type='png')
   proc.stdin.write(frame)
   if j==hit+7 and key=='requiem':(root/'poster.png').write_bytes(frame)
   if j==hit+9 and key in ('coffin','shed','mirror'):(root/(key+'.png')).write_bytes(frame)
 finally:
  proc.stdin.close()
  assert proc.wait()==0
 assert not s.errors,s.errors
 count,dur=probe(path)
 assert count==n and abs(dur-count/fps)<.001,(count,dur)
 es=eventlist(s)
 fires=[e for e in es if e['type']=='fire' and not e['side']]
 assert len(fires)==len(moves) and all('art' in e for e in fires),(key,fires)
 assert all(abs(t-u)<.041 for (_,t),(u,_) in zip(s.clicks,moves)),(s.clicks,moves)
 assert max(b-a for a,b in zip(ticks,ticks[1:]))<=6,(key,ticks)
 fired=sorted({actor[uid]['id'] for e in fires for uid,code in e['art']['parts'] if code})
 used=sorted({actor[uid]['id'] for e in es if not e['side'] for uid in (e.get('art') or {}).get('lit',[])})
 # Keep combat provenance and the transient art inputs separate from a normal
 # export. Only this test record contains the presentation side channel.
 row={'key':key,'loadout':kit,'node':node,'first':round(first,6),'frames':n,'action':hit,'ticks':ticks,
      'roster':pieces,'fired':fired,'used':used,'clicks':[{'frame':f,'uid':uid,'time':sec} for f,(uid,sec) in zip(press,s.clicks)],
      'events':[e for e in es if e['t']>=first-.15]}
 report.write_text(json.dumps({'build':origin,'movie':sha(path),'record':row},ensure_ascii=False,indent=1),encoding='utf8')
 print(key,n,fired,used,flush=True)
 return row
def cached(key):
 path=root/(key+'.mp4')
 report=root/(key+'.json')
 if not path.is_file() or not report.is_file():return None
 r=json.loads(report.read_text(encoding='utf8'))
 n,lead,press,first=timing(key)
 take=r['record']
 kit,node=cases[key][:2]
 if (r['build']==origin and r['movie']==sha(path) and take['frames']==n
     and take['action']==lead and take['first']==round(first,6)
     and (take['loadout'],take['node'])==(kit,node)
     and {a['frame']:a['uid'] for a in take['clicks']}==press):
  return take
def combine():
 rows=[]
 size=0
 for key in order:
  row=cached(key)
  assert row,key
  row['start']=size
  size+=row['frames'];rows.append(row)
 assert sha(src/'demo.html')==origin
 total_ids=sorted({i for r in rows for i in r['fired']+r['used']})
 assert len(total_ids)==56,total_ids
 playlist=root/'playlist.txt'
 playlist.write_text(''.join("file '"+key+".mp4'\n" for key in order),encoding='ascii')
 # Use the concat filter's packet durations (24 fps). No frame blending,
 # captions burned into the game or interpolation at chapter boundaries.
 tmp=root/'battle-fx.mp4'
 execute([tool('ffmpeg'),'-y','-loglevel','error','-f','concat','-safe','1','-i',str(playlist),'-c','copy',
   '-video_track_timescale','24000','-movflags','+faststart',str(tmp)],check=True)
 frames,duration=probe(tmp)
 assert frames==size and abs(duration-size/fps)<.025,(frames,duration,size)
 # Pass explicit frame numbers rather than decimal times. A time such as
 # 5.166667 may round a forced keyframe into the next frame.
 compact=root/'indexed.mp4'
 cuts='expr:'+'+'.join("eq(n,"+str(r['start'])+")" for r in rows)
 execute([tool('ffmpeg'),'-y','-loglevel','error','-i',str(tmp),'-an','-c:v','libx264','-preset','slow',
   '-threads','5','-crf','20','-r',str(fps),'-vf','settb=1/24,setpts=N','-g','48','-pix_fmt','yuv420p',
   '-force_key_frames',cuts,'-video_track_timescale','24000','-movflags','+faststart',str(compact)],check=True)
 assert probe(compact)==(frames,duration)
 pkts=json.loads(check_output([tool('ffprobe'),'-loglevel','error','-show_packets','-of','json',
     '-show_entries','packet=pts_time,flags',str(compact)]))['packets']
 indexes={round(float(p['pts_time'])*fps) for p in pkts if 'K' in p['flags']}
 assert all(r['start'] in indexes for r in rows)
 log={'build':origin,'movie':sha(compact),'fps':fps,'width':width,'height':width*9//16,'duration':duration,'frames':frames,'takes':rows}
 (out/'actions.json').write_text(json.dumps(log,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
 shutil.copyfile(compact,out/'battle-fx.mp4')
 shutil.copyfile(root/'poster.png',out/'poster.png')
 print('Recorded',len(rows),'takes,',frames,'frames,',duration,'seconds,',len(total_ids),'cards')
if __name__=='__main__':
 seq=[key for key in sys.argv[1:] if key in order] or order
 if '--join' not in sys.argv:
  with sync_playwright() as pw:
   b=pw.chromium.launch(channel='chrome')
   s=Desk(b,'new',width)
   for key in seq:
    if '--resume' in sys.argv and cached(key):continue
    take_clip(s,key)
   s.close();b.close()
 if seq==order or '--join' in sys.argv:combine()
