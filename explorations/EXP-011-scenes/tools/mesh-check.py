"""Check the current 3D reward sequence, projection, and both real claim paths."""
from base64 import b64decode
import json,sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
scratch=tempfile.TemporaryDirectory(prefix='.mesh-check-',dir=ROOT)
# Do not replace the accepted reference plates on an ordinary test run.
OUT=ROOT/'loot'/'proofs'/'current' if '--capture' in sys.argv else Path(scratch.name)
OUT.mkdir(exist_ok=True,parents=True)
report={'defaultCompared':{},'projection':{},'receipts':{},'errors':[]}
times={'duel':.12,'track':1.13,'tilt':1.91,'impact':2.46,'stream':2.87,'boil':4.38,'rise':5.38,'choice':6.52}

def snap(page,t):
    uri=page.evaluate("""seconds=>{
      time=seconds;hover='';anim.p=seconds/Fall.ready;
      if(seconds>=Fall.ready)finish();
      draw();return $('paint').toDataURL()
    }""",t)
    return b64decode(uri.split(',')[1])

def geometry(page,wide):
    # Reconstruct projection rays, verify 3D -> plate -> scene, heel and lip.
    data=page.evaluate("""wide=>{
      const rad=PI/180,yaw=10.8*rad,pitch0=13.9*rad;
      const foot=combatContact[0][1],unit=555/(foot+2.82),zoom=wide?1.155:1;
      // The wider body is scaled on X. Transform the viewing ray back to
      // model space before comparing against the camera of the combat study.
      const x0=sin(yaw)*cos(pitch0)/zoom,y0=sin(pitch0),z0=cos(yaw)*cos(pitch0);
      const xz=Math.hypot(x0,z0),length=Math.hypot(xz,y0);
      const angle=[z0/xz,x0/xz,xz/length,y0/length];
      const r=BottleLens.radius(wide);
      let error=0,contact=0,opening=0,pitch=0,mouth=0;
      for(let n=0;n<=480;n++){
        const t=n/120,cam=Fall.camera(t,wide),q=Fall.rock(t),pivot=q<0?-r:r;
        const lift=BottleLens.support(q,wide);
        const P=(x,h,z)=>cam.P(pivot+(x-pivot)*cos(q)+h*sin(q),(pivot-x)*sin(q)+h*cos(q)+lift,z);
        const loc=BottleLens.placement(P,t,false,q,wide);
        const {pose,transform:[a,b,c,d,u,v]}=BottleLens.axes(loc);
        const [A,B,C,D]=pose;
        if(!n)opening=Math.max(...pose.map((s,i)=>abs(s-angle[i])));
        pitch=Math.max(pitch,abs(D-angle[3]));
        for(const [x,y,z] of [[0,-2.82,0],[73,33,39],[-88,158,-37],[4,foot,35]]){
          const [sx,sy]=loc.project(x,y,z),X=A*x-B*z,Y=C*y+D*(B*x+A*z);
          error=Math.max(error,Math.hypot(sx-(u+a*X+c*Y),sy-(v+b*X+d*Y)))
        }
        const height=Math.min(...combatContact.map(([x,y])=>
          (r-x*zoom*unit)*abs(sin(q))+(foot-y)*unit*cos(q)+lift));
        contact=Math.max(contact,abs(height));
        if(t>=3.76){
          const [x,y]=loc.project(0,-2.82,0);
          mouth=Math.max(mouth,Math.hypot(x-461,y-211))
        }
      }
      return {frames:481,opening,projection:error,contact,mouth,pitchChange:pitch}
    }""",wide)
    assert max(data[k] for k in ('opening','projection','contact','mouth'))<1e-6 and data['pitchChange']>.1,data
    return data

def press(*keys):
    for k in keys:
        page.locator('[data-key="'+k+'"]').click(force=True)

def visit(key):
    page.goto((ROOT/'loot'/('elite.html' if key=='elite' else 'index.html')).as_uri(),wait_until='commit')
    page.wait_for_url((ROOT/'index.html').as_uri()+'#'+key)
    assert page.evaluate("BottleLens.enabled && anim.kind==='pour' && getComputedStyle(ui).visibility==='hidden'")
    assert page.evaluate("state.victory.elite")== (key=='elite')

def board(name,rows,width):
    html='<style>body{margin:0;background:#100d11;color:#e3ccad;font:17px Microsoft YaHei;padding:14px 18px}div{display:flex;gap:8px}p{margin:5px 0 10px;letter-spacing:1px}img{width:'+str(width)+'px;display:block}</style>'
    for row in rows:
        html+='<div>'
        for img,label,gray in row:
            style='filter:grayscale(1)' if gray else ''
            html+=f'<section><p>{label}</p><img style="{style}" src="{(OUT/(img+".png")).as_uri()}"></section>'
        html+='</div>'
    page.set_viewport_size({'width':36+len(rows[0])*(width+8)-8,'height':200})
    page.set_content(html)
    assert page.evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)")
    page.screenshot(path=OUT/(name+'.png'),full_page=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    page=browser.new_page(offline=True,viewport=dict(width=1200,height=725))
    page.on('pageerror',lambda exc:report['errors'].append(str(exc)))
    page.on('request',lambda req:report['errors'].append(req.url) if not req.url.startswith(ROOT.as_uri()+'/') else None)
    page.set_default_timeout(7000)
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000002)
    for key in ('loot','elite'):
        wide=key=='elite'
        # Match each published entry point to the canonical renderer frame for frame.
        page.goto((ROOT/'index.html').as_uri()+'?bottle=3d#'+key)
        reference={n:snap(page,t) for n,t in times.items()}
        assert len(set(reference.values()))==len(times)
        report['defaultCompared'][key]=list(reference)
        visit(key)
        report['projection'][key]=geometry(page,wide)
        prefix='wide-' if wide else ''
        for name,t in times.items():
            frame=snap(page,t)
            assert frame==reference[name],name
            (OUT/(prefix+name+'.png')).write_bytes(frame)
        assert page.evaluate("state.screen==='loot' && !anim && !state.picked && getComputedStyle(ui).visibility!=='hidden'")
        page.keyboard.press('m')
        if wide:
            press('pick1','claim')
            assert page.evaluate("state.screen==='bonus' && state.stash[2]==='VSL-0014'")
            press('bottle','claim')
            assert page.evaluate("state.at==='3B' && state.screen==='map' && state.extra===1 && state.gold===26")
        else:
            press('pick2','lens','claim')
            assert page.evaluate("state.at==='1A' && state.screen==='map' && state.stash[0]==='VSL-0006' && state.gold===12")
        report['receipts'][key]=page.evaluate("({at:state.at,stash:state.stash,gold:state.gold,extra:state.extra,next:state.next})")
        press('4A' if wide else '2B')
        assert page.evaluate("state.screen")==('temple' if wide else 'blade')
        visit(key)
        page.clock.fast_forward(60)
        page.keyboard.press('Escape' if wide else 'Space')
        assert page.evaluate("state.screen==='loot' && !anim && !state.picked")
        page.keyboard.press('m')
        press('coins','claim')
        if wide:
            press('heart','claim')
        assert page.evaluate("state.screen==='map' && state.gold")== (31 if wide else 17)
        print('default, projection, clips, awards, next node and skips OK',key,flush=True)
    board('tone',[[(prefix+n,label,gray) for n,label in [('duel','双瓶'),('impact','触桌'),('stream','倾注'),('rise','浮出')]]
                   for prefix in ['','wide-'] for gray in [False,True]],320)
    browser.close()
assert not report['errors'],report['errors']
(OUT/'mesh-checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(report['projection'])
scratch.cleanup()
