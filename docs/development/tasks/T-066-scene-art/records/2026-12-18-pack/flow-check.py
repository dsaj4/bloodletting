"""Check playback with real keys, pointer and range drags. No mutation of the journey."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,os,sys
here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
save='--capture' in sys.argv
data='JSON.stringify([Voyage.run,state])'
with sync_playwright() as pw:
    for channel,width,reduce in [('chrome',1200,False),('msedge',960,True)]:
        b=pw.chromium.launch(channel=channel)
        errors=[]
        p=b.new_page(viewport={'width':width,'height':round(width*9/16)+52},offline=True,
            has_touch=reduce,reduced_motion='reduce' if reduce else 'no-preference')
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','blob:','data:')) else None)
        p.set_default_timeout(14000)
        p.goto((here/'index.html').as_uri())
        def sample(code):
            global f,ev
            if p.locator('#fixture').input_value()!=code:p.select_option('#fixture',code)
            p.wait_for_function('v=>desk.contentWindow.packLoaded&&desk.contentWindow.sampleId===v',arg=code)
            f=p.frames[1];ev=f.evaluate
            assert ev("state.screen==='arrange'&&!Bench.flow.active&&!Voyage.run.game")
        def item(k):return f.locator('[data-key="'+k+'"]').first
        def tap(k):item(k).tap() if reduce else item(k).click()
        def key(k):p.keyboard.press(k)
        def scrub(frac):
            bar=f.locator('#flow-time').bounding_box()
            y=bar['y']+bar['height']/2
            p.mouse.move(bar['x']+bar['width']*.1,y)
            p.mouse.down()
            p.mouse.move(bar['x']+7.5+(bar['width']-15)*frac,y,steps=6)
            p.mouse.up()
            assert not ev('Bench.flow.running')
            return ev('Bench.flow.me.t')
        def check(label):
            # Compare the exact state to the combat engine with the real left-hand first foe.
            # That foe only hits the heart and does not disturb our hydraulic network.
            pair=ev("""()=>{
              const r=Bench.flow.me, fight=BL.fight({...Voyage.run.hero,items:state.units},BL.enemy('left'));
              fight.advance(r.t);
              const snapshot=s=>[s.groups.map(g=>[g.id,+g.v.toFixed(6),g.sub]),
                s.relics.map(g=>[g.p.uid,g.wet,g.active]),s.flow.rates,s.flow.floor,+s.pool.toFixed(6),s.flow.q];
              return [snapshot(r),snapshot(fight.me)]
            }""")
            assert pair[0]==pair[1],(label,pair)
            assert not errors,errors
        def still(name):
            if save and channel=='chrome':
                p.mouse.move(width-9,9)
                p.screenshot(path=here/(name+'.png'),clip=p.locator('#desk').bounding_box())
        def heart(capture=False):
            # Measure the actual two layers before blending, in the 1600 x 900
            # coordinate system used for the combat B reference. Exclude chains.
            heights=ev("""()=>{
              const m=Refit.frame(state),old=c.drawImage,hearts=[],jars=[];
              const jar=Voyage.packArt.jar(),cast=Voyage.packArt.heart({heart:state.heart,side:0,hp:60,max:60},0);
              c.drawImage=function(img,x,y,w,h){
                const isJar=img.width===jar.width/2&&img.height===jar.height/2;
                if(isJar||img.width===cast.width&&img.height===cast.height){
                  const a=img.getContext('2d').getImageData(0,0,img.width,img.height).data;
                  let lo=img.height,hi=0;
                  for(let i=0;i<a.length;i+=4){
                    if(a[i+3]<128)continue;
                    const row=Math.floor(i/(4*img.width));
                    if(isJar||Math.abs(i/4%img.width/img.width-.5)<.149)lo=Math.min(lo,row);
                    hi=Math.max(hi,row)
                  }
                  (isJar?jars:hearts).push([y+lo*h/img.height,y+(hi+1)*h/img.height])
                }
                return old.apply(this,arguments)
              };
              try{draw()}finally{c.drawImage=old}
              return [hearts,jars,m.inlet,m.y-m.H/2]
            }""")
            hearts,jars,mouth,grid=heights
            assert len(hearts)==len(jars)==1,heights
            (top,end),(lip,foot)=hearts[0],jars[0]
            # The timeline symbols start at y=830, below the cast glass feet.
            assert top>0 and abs(end-mouth)<6 and end<lip<grid and foot<830,heights
            assert .38<(end-top)/(foot-lip)<.42,heights
            core=item('core').bounding_box()
            rim=item('shell').bounding_box()
            assert core['y']+core['height']<rim['y']
            if capture:
                print(channel,ev('state.heart'),'heart',round(end-top),'jar',round(foot-lip),'gap',round(lip-end),flush=True)
                if save and channel=='chrome':
                    ev("""()=>{
                      // The review recreates its iframe for each sample.
                      const out=parent.heartsBoard??=parent.document.createElement('canvas');
                      if(out.width!==1392){out.width=1392;out.height=282}
                      const src=document.querySelector('#paint'),x=Refit.frame(state).x*src.width/1600;
                      const pen=out.getContext('2d');pen.imageSmoothingEnabled=false;
                      pen.drawImage(src,Math.round(x-230),0,460,282,464*state.heart+2,0,460,282)
                    }""")
        sample('pocket')
        heart()
        before=ev(data)
        tap('flow')
        f.wait_for_function("Bench.flow.me.t>.2")
        tap('flow-play')
        assert not ev('Bench.flow.running')
        t=ev('Bench.flow.me.t')
        p.wait_for_timeout(180)
        assert ev('Bench.flow.me.t')==t
        key('Space')
        f.wait_for_function('t=>Bench.flow.me.t>t+.1',arg=t)
        key('Space')
        assert not ev('Bench.flow.running')
        assert ev("Bench.flow.marks.map(e=>e.t)")==[6,10]
        assert scrub(.5)==6
        check('first full')
        assert ev('BL.full(Bench.flow.me.byId[2])&&Bench.flow.me.flow.visible.length===3')
        scrub(.65);check('split')
        key('ArrowLeft');check('reverse')
        key('ArrowRight');check('forward')
        still('flow')
        scrub(4.7/12);heart(True)
        assert scrub(1)==12
        check('end')
        tap('flow-play')
        f.wait_for_function('Bench.flow.running&&Bench.flow.me.t<3')
        key('Escape')
        assert not ev('Bench.flow.active') and ev(data)==before
        sample('initial')
        key('p')
        assert ev('Bench.flow.marks.map(e=>e.t)')==[2,6,10]
        for t in (1.5,2,4,6,10,11.3):
            scrub(t/12);check(str(t))
        key('p')
        assert not ev('Bench.flow.active')
        tap('VSL-0001~1');tap('cell-1-1')
        before=ev(data)
        key('p')
        assert ev("Bench.flow.marks[0].t===4")
        scrub(.36);check('draft hammer')
        tap('flow')
        assert ev(data)==before
        key('u');assert ev('state.units[0].y===5')
        key('Shift+u');assert ev('state.units[0].x===1')
        key('p')
        box=item('VSL-0002~3').bounding_box()
        x,y=ev('Refit.frame(state).cell(4,3)')
        p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        p.mouse.down();p.mouse.move(x*width/1600,y*width/1600,steps=6)
        assert ev('!Bench.flow.active&&Bench.reading.seconds===6&&state.units[2].y===2')
        p.mouse.up()
        key('p')
        assert ev('Bench.flow.marks[0].t===6')
        key('b')
        f.wait_for_function('state.screen==="map"&&!anim')
        assert ev('!Bench.flow.active&&Voyage.run.item(3).y===3&&Voyage.run.hero.hp===60')
        key('b')
        assert ev('!Bench.flow.active&&state.screen==="arrange"')
        print(channel,'hands, clock, draft and undo OK',flush=True)
        sample('tower')
        tap('core')
        assert ev("state.picked==='core'")
        heart()
        tap('core')
        assert ev("state.picked===null")
        tap('flow')
        scrub(4.7/12);check('slow pulse');heart(True)
        assert ev("Bench.flow.me.flow.q===2.8&&Bench.flow.me.relics[0].wet")
        scrub(.53);check('post pulse')
        assert ev('Bench.flow.me.flow.q===1.6')
        tap('shell')
        assert ev("state.picked==='shell'&&!Bench.flow.active")
        sample('split')
        heart()
        key('p')
        scrub(.2);check('two mouths')
        assert ev('Object.values(Bench.flow.me.flow.rates).join()==="1.2,1.2"')
        scrub(4.7/12);heart(True)
        if save and channel=='chrome':
            assert p.evaluate("""()=>[0,1,2].every(k=>heartsBoard.getContext('2d')
                .getImageData(464*k+185,48,96,86).data.some((v,i)=>i%4===0&&v>96))""")
            url=p.evaluate("heartsBoard.toDataURL()")
            (here/'hearts.png').write_bytes(base64.b64decode(url.split(',')[1]))
        scrub(.7);check('two mouths holding')
        p.locator('[data-mode="1"]').click()
        assert ev("!Bench.flow.active&&Bench.mode===1") and item('flow').count()==0
        p.locator('[data-mode="2"]').click()
        sample('overflow')
        key('p');key('b')
        assert ev('state.screen==="arrange"&&!Bench.flow.active&&Voyage.run.over===1')
        assert not errors,errors
        # Independently open the playable file, with no review frame or fixture.
        p.goto((here/'demo.html').as_uri())
        f=p.main_frame;ev=f.evaluate
        assert ev("Front.active&&typeof window.sampleId==='undefined'&&!document.querySelector('#strip')")
        p.click('#enter')
        p.wait_for_function('!Front.active&&!anim')
        key('b')
        p.wait_for_function('state.screen==="arrange"&&!anim')
        heart()
        before=ev(data)
        tap('flow')
        f.wait_for_function('Bench.flow.me.t>.18')
        scrub(.54);check('standalone');heart()
        key('p');assert ev(data)==before
        key('b')
        f.wait_for_function("!anim&&state.screen==='map'")
        tap('1A')
        p.wait_for_selector('#duel')
        p.wait_for_function('Voyage.run.game.t>=2.05')
        assert ev("Voyage.run.game.events.some(e=>e.side===0&&e.type==='ready'&&e.t===2)&&Voyage.run.game.inputs.length===0")
        assert not errors,errors
        print(channel,b.version,width,'offline, heart types, limits, real demo and first fight OK',flush=True)
        b.close()
