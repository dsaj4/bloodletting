"""Offline contact proofs of actual casts. No external images or game state mutation."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
tmp=here/'scratch'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 p=b.new_page(offline=True,viewport=dict(width=1280,height=720),reduced_motion='reduce')
 errors=[]
 def error(e):
  errors.append(e.message)
  print(e.message,e.stack,flush=True)
 p.on('pageerror',error)
 p.goto((here/'demo.html').as_uri()+'?seed=24')
 p.wait_for_function('!!window.Voyage?.packArt')
 p.screenshot(path=tmp/'title.png')
 result=p.evaluate("""()=>{
 const board=document.createElement('canvas'),ctx=board.getContext('2d');
 board.id='proof';document.body.append(board);board.width=1440;board.height=1160;
 board.style='position:fixed;display:block;inset:0;z-index:9999999;width:1440px;height:1160px';
 ctx.fillStyle='#110c10';ctx.fillRect(0,0,1440,1160);
 ctx.textAlign='center';
 ctx.font='600 28px KaiTi';ctx.fillStyle='#e4c697';ctx.fillText('退 潮 时 分    /    四十一器    ·    十五圣物',720,41);
 const meta=[];
 EbbItems.list.forEach((v,i)=>{
   const x=90+i%8*180,y=132+Math.floor(i/8)*155;
   ctx.fillStyle=i%2===Math.floor(i/8)%2?'#1c1215':'#170f13';ctx.fillRect(x-89,y-67,178,152);
   const view=Voyage.forms.render(v.n,54,.05,false,.21,0);
   const img=view.paint(.76);
   ctx.imageSmoothingEnabled=false;
   const w=img.width*(v.wide?(v.w===3?1:1.03):1.52);
   ctx.drawImage(img,x-w/2,y-w/2-5,w,w);
   ctx.font='600 19px KaiTi';ctx.fillStyle='#f0ddba';ctx.fillText(v.name,x,y+58);
   ctx.font='13px Georgia';ctx.fillStyle=v.relic?'#91c8c1':'#c19368';ctx.fillText(v.id+'    '+(v.relic?'':v.cap+' L   ')+v.w+'×'+v.h,x,y+78);
   const states=[];
   for(const turn of (v.wide?[false,true]:[false])){
     const m=Voyage.forms.render(v.n,54,.05,turn,.21,0);
     const pixels=(a,b)=>{const c=m.paint(a,b);return c.getContext('2d').getImageData(0,0,c.width,c.height).data};
     const dry=pixels(0,false),half=pixels(.5,false),full=pixels(1,false),wet=pixels(1,true),spent=pixels(0,false);
     const diff=(a,b)=>a.reduce((n,x,i)=>n+Number(i%4===0&&Math.abs(x-b[i])>12),0);
     states.push({turn,fluid:m.n,half:diff(half,dry),full:diff(full,dry),sub:diff(wet,full),spent:diff(spent,dry),box:m.box})
   }
   meta.push({id:v.id,name:v.name,states});
 });
 return meta
}""")
 p.set_viewport_size(dict(width=1440,height=1160))
 p.locator('#proof').screenshot(path=here/'casts.png')
 (here/'depth.json').write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8')
 print('Least red',sorted((j['full'],v['id'],j['turn']) for v in result[:41] for j in v['states'])[:9])
 for i,v in enumerate(result):
  for j in v['states']:
   assert j['spent']==0 and min(j['box'])>0 and (i>=41 or min(j['half'],j['full'],j['sub'])>0),v
 assert not errors,errors
 b.close()
