"""Offline browser tests. Exercise real audio output, game inputs and loop teardown."""
from pathlib import Path
import os
import json
import hashlib
import sys
from playwright.sync_api import sync_playwright

QA = Path(__file__).resolve().parent
ROOT = QA.parent
TMP = ROOT.parents[3] / '.tmp' / 'T-074-audio'
TMP.mkdir(parents=True,exist_ok=True)
os.environ.update(TEMP=str(TMP), TMP=str(TMP))
UPSTREAM = ROOT.parents[3] / 'docs/development/tasks/T-066-scene-art/records'
VERSIONS = {'demo.html':'2026-12-18-pack','ebb-tide.html':'2026-12-18-ebb-tide-items'}
errors = []
results = {}
signalled = set()


def tab(width=1280, reduced=False, probe=True, touch=False, height=None):
    p=browser.new_page(viewport={'width':width,'height':height or round(width*9/16)},
                       reduced_motion='reduce' if reduced else 'no-preference',offline=True,has_touch=touch)
    p.set_default_timeout(10000)
    p.on('pageerror', lambda err: errors.append(err.stack[:480]))
    p.on('request', lambda req: errors.append(req.url[:160]) if not req.url.startswith(('file:','blob:','data:')) else None)
    p.on('requestfailed',lambda r:errors.append(str(r.failure)+' '+r.url[:120])
         if 'ABORTED' not in str(r.failure) else None)
    if probe:
        p.add_init_script(path=QA/'probe.js')
    return p


def check(p, js):
    assert p.evaluate(js), (js,errors)
    assert not errors,errors


def cue(p,name):
    try:
        p.wait_for_function('name=>probe.starts.some(s=>s.name===name)',arg=name)
        signalled.add(name)
    except Exception:
        print(name,errors,p.evaluate("""()=>({scene:state.screen,front:Front.active,
            page:!document.getElementById('codex').hidden,hidden:document.hidden,
            settings:ActAudio.levels,activated:ActAudio.enabled,starts:probe.starts.slice(-5),
            decoded:probe.decoded.slice(-6),times:probe.changed})"""),flush=True)
        p.screenshot(path=TMP/('timeout-'+name+'.png'))
        raise


def active(p,names):
    p.wait_for_function('names=>[...probe.retained.values()].sort().join()===names.join()',arg=sorted(names))


def sample_silence(p):
    p.wait_for_timeout(435)
    check(p,'probe.timings.length>=5 && probe.timings.slice(-4).every(row=>row[1]<.00001)')


def open_game(p,name='demo.html'):
    p.goto((ROOT/name).as_uri()+'?seed=24')
    p.wait_for_function("typeof ActMixer==='object'&&Front.active")


def sound_and_settings():
    p=tab()
    open_game(p)
    check(p,'probe.contexts.length===0&&!ActAudio.enabled')
    p.locator('#bell').click()
    cue(p,'bell')
    cue(p,'vespers')
    check(p,"ActAudio.enabled && document.querySelector('#bell').getAttribute('aria-pressed')==='true'")
    p.locator('#mix-pendant').click()
    p.locator('[data-bus=music]').press('Home')
    p.locator('[data-bus=beds]').press('Home')
    p.locator('[data-bus=fx]').press('Home')
    check(p,'Object.values(ActAudio.levels).every(v=>!v)')
    sample_silence(p)
    p.locator('[data-bus=fx]').press('End')
    cue(p,'seat')
    p.wait_for_timeout(950)
    sample_silence(p)
    p.locator('[data-bus=music]').press('End')
    active(p,['vespers'])
    p.wait_for_function('probe.timings.slice(-4).some(row=>row[1]>.035)')
    p.locator('#mix-reset').click()
    check(p,"ActAudio.levels.music===65&&ActAudio.levels.beds===46&&ActAudio.levels.fx===84")
    p.keyboard.press('Escape')
    check(p,"document.querySelector('#act-mix').hidden")
    p.locator('#manual').click()
    cue(p,'page')
    p.locator('#next').click()
    p.locator('#shut').click()
    check(p,"probe.starts.filter(s=>s.name==='vespers').length===2")
    p.keyboard.press('s')
    sample_silence(p)
    p.reload()
    check(p,'!ActAudio.enabled&&ActAudio.levels.muted')
    p.keyboard.press('m')
    p.locator('#enter').click()
    p.wait_for_function("!Front.active&&!anim")
    p.locator('[data-key="1A"]').click()
    p.wait_for_function("Voyage.run.game.t>.12")
    f=p.frames[-1]
    check(p,"probe.contexts.length===0&&probe.starts.length===0")
    f.locator('[data-do=sound]').click()
    cue(p,'pulse')
    cue(p,'vein')
    check(p,"!probe.starts.some(s=>['sleeve','hook','bottle'].includes(s.name))")
    f.locator('[data-do=mix]').click()
    check(p,"!document.getElementById('act-mix').hidden")
    p.locator('#mix-mute').click()
    sample_silence(p)
    p.locator('#mix-close').click()
    p.keyboard.press('s')
    check(p,"ActAudio.enabled&&probe.contexts.length===1")
    p.wait_for_timeout(400)
    p.evaluate("window.dispatchEvent(new Event('pagehide'))")
    p.wait_for_function("probe.contexts[0].state==='suspended'")
    p.evaluate("window.dispatchEvent(new Event('pageshow'))")
    p.wait_for_function("probe.contexts[0].state==='running'")
    check(p,"probe.contexts.length===1 && probe.peak>0 && probe.peak<1")
    results['settings']=dict(initialSilent=True,masterMute=True,independentLevels=True,persistence=True,
        reserveSilent=True,frameSync=True,lifeCycle=p.evaluate('probe.changed'))
    p.close()
    print('controls, zero output and shared master OK',flush=True)


def frame_comparison():
    def frames(audio,game):
        source=UPSTREAM/VERSIONS[game]/'demo.html'
        p=tab(probe=audio)
        p.clock.install(time=1700000000)
        p.clock.pause_at(1700000002)
        p.goto(((ROOT/game) if audio else source).as_uri()+'?seed=24')
        if audio:
            observed = p.evaluate("document.querySelector('[name=bloodletting-audio-input]').content")
            assert observed==hashlib.sha256(source.read_bytes()).hexdigest(), 'Run node assemble.cjs first'
        p.locator('#enter').click(force=True)
        p.clock.run_for(3200)
        p.locator('[data-key="1A"]').click(force=True)
        p.wait_for_selector('#duel')
        f=p.frames[-1]
        f.wait_for_load_state()
        check(f,"Art.arriving&&Game.run.game.t===0")
        result={}
        last=0
        for ms in (0,1160,1690,3990,4460,6380,6400,6900,8410):
            if ms>last: p.clock.fast_forward(ms-last)
            last=ms
            pixels=f.evaluate("document.getElementById('scene').toDataURL()")
            info=p.evaluate("[Voyage.run.game.t,Voyage.run.game.me.hp,Voyage.run.game.foe.hp,Voyage.run.game.inputs]")
            if ms<=6400:
                assert info==[0,60,54,[]],info
            result[ms]=dict(canvas=hashlib.sha256(pixels.encode('ascii')).hexdigest(),state=info)
        if game=='ebb-tide.html':
            p.clock.fast_forward(4060)
        xy=f.evaluate("""ebb=>{
          const l=Art.layout(Game.run.game.me,0);
          return ebb?[l.X(2)*.8,l.Y(3)*.8]:[l.X(3)*.8,l.Y(5)*.8]
        }""",game=='ebb-tide.html')
        p.mouse.click(*xy)
        p.clock.fast_forward(335)
        check(f,"Game.run.game.inputs.length===1&&Game.run.game.events.some(e=>e.type==='fire'&&!e.side)")
        result['cast']=p.evaluate('[Voyage.run.game.inputs,Voyage.run.game.events]')
        p.close()
        return result
    results['canvas']={}
    for game in VERSIONS:
        a=frames(False,game)
        b=frames(True,game)
        assert a==b,[t for t in a if a[t]!=b[t]]
        results['canvas'][game]={str(t):v['canvas'] for t,v in b.items() if t!='cast'}
        print(game,'9 canvases, HP, combat clock, inputs and event lists match',flush=True)
    results['inputAndEventsMatch']=True


def skip_and_flow():
    p=tab(960,touch=True)
    open_game(p)
    p.locator('#enter').tap()
    p.keyboard.press('Enter')
    p.wait_for_function('!Front.active&&!anim')
    p.locator('[data-key=pack]').tap()
    p.wait_for_function('!anim')
    p.locator('[data-key=flow]').tap()
    cue(p,'sluice')
    p.wait_for_function('Bench.flow.me.t>2.08')
    cue(p,'bubble')
    p.keyboard.press('Space')
    check(p,'!Bench.flow.running&&Voyage.run.hero.hp===60')
    p.keyboard.press('ArrowLeft')
    p.keyboard.press('p')
    p.locator('[data-key="VSL-0005~2"]').tap()
    p.keyboard.press('r')
    cue(p,'turn')
    p.keyboard.press('u')
    p.keyboard.press('b')
    p.wait_for_function("!anim&&state.screen==='map'")
    p.locator('[data-key="1A"]').tap()
    f=p.frames[-1]
    f.locator('#passage').wait_for()
    cue(p,'bottle')
    f.locator('#passage').tap(force=True)
    p.wait_for_function("Voyage.run.game.t>.24")
    check(p,'!Voyage.run.game.inputs.length')
    p.wait_for_function("Voyage.run.game.t>3.88")
    arrival=p.evaluate("probe.starts.filter(s=>['bottle','hook','sleeve','grip','sluice'].includes(s.name))")
    assert sum(s['name']=='bottle' for s in arrival)==1 and not any(s['name']=='hook' for s in arrival),arrival
    check(p,"probe.starts.filter(s=>s.name==='sluice').length===2 && !probe.starts.some(s=>s.name==='topple')")
    results['skip']=dict(touch=True,noInputLeak=True,cancelledRightBottle=True,previewPaused=True)
    p.close()
    print('touch, preview, undo, skip and cancellation OK',flush=True)


def stress():
    p=tab(960,reduced=True)
    open_game(p)
    p.locator('#bell').click()
    cue(p,'vault')
    p.evaluate("ActAudio.set('music',0)")
    p.evaluate("ActAudio.set('beds',100)")
    p.evaluate("ActAudio.set('fx',100)")
    for i in range(18):
        p.evaluate("id=>ActEvents.change(id)",['blade','map','tide','rest','shop','loot'][i%6])
        p.wait_for_timeout(161)
    p.evaluate("ActEvents.change('map')")
    active(p,['strait'])
    p.evaluate("""()=>{
      ActEvents.combat({type:'warn',side:1,uid:43,t:2,at:3.5},null,2);
      for (let i=0;i<40;i++) ActEvents.combat({type:'ready',side:0,uid:i,t:2},null,2);
    }""")
    cue(p,'warn')
    cue(p,'ready')
    p.evaluate("ActEvents.combat({type:'quake',side:1,uid:43,t:2.16,cancel:true},null,2.16)")
    cue(p,'break')
    check(p,"probe.stops.some(v=>v[0]===probe.starts.find(s=>s.name==='warn').id)&&probe.starts.filter(s=>s.name==='ready').length===1")
    p.evaluate("ActAudio.set('beds',0)")
    active(p,[])
    sample_silence(p)
    check(p,"probe.peak<1&&probe.loops.every(s=>probe.stops.some(([k])=>k===s.id))")
    results['rapid']=dict(starts=p.evaluate('probe.loops.length'),allLoopsStopped=True,interrupt=True,
                         batch40=p.evaluate("probe.starts.filter(s=>s.name==='ready').length"),
                         peak=p.evaluate('probe.peak'))
    p.close()
    print('rapid transitions, repeated inputs, interrupted alert and final silence OK', flush=True)


def peak_guard():
    p=tab(960,reduced=True)
    open_game(p)
    p.locator('#bell').click()
    cue(p,'bell')
    p.evaluate("""()=>{
      for(const k of ['music','beds','fx'])ActAudio.set(k,100);
      ActAudio.warm('hammer','wound','bottle','anvil');
    }""")
    p.wait_for_function("['hammer','wound','bottle','anvil'].every(n=>probe.decoded.some(d=>d[0]===n))")
    for name in ['bottle','hammer','anvil','wound']:
        p.evaluate("""name=>{
          for(let i=0;i<18;i++)ActAudio.fx(name,{key:'coincident'+i,pan:.31,delay:.062});
        }""",name)
        p.wait_for_timeout(575)
    check(p,'probe.prePeak>1&&probe.peak>.7&&probe.peak<.985')
    results['guard']=p.evaluate("({unprotected:probe.prePeak,protected:probe.peak,simultaneous:18,allLevels:100})")
    p.keyboard.press('s')
    sample_silence(p)
    p.close()
    print('simultaneous peaks at all levels 100',results['guard'],flush=True)


def cold_manual():
    p=tab(960,reduced=True)
    for _ in range(3):
        open_game(p)
        p.locator('#manual').click()
        cue(p,'page')
        cue(p,'vespers')
        p.locator('#next').click()
        p.locator('#shut').click()
        check(p,"probe.contexts.length===1 && probe.loops.filter(s=>s.name==='vespers').length===1")
        p.reload()
        check(p,"!probe.contexts.length")
    p.close()
    results['manualStarts']=3
    print('three cold opens of the manual OK',flush=True)


def dispatch():
    # Synthetic observer inputs for rare situations. Never write a save or a field of the game.
    p=tab(960,reduced=True)
    open_game(p,'ebb-tide.html')
    p.locator('#bell').click()
    cue(p,'bell')
    p.evaluate("""()=>{
      ActAudio.set('music',0); ActAudio.set('beds',0);
      ActAudio.warm('relic','unshield','chime','kiln','drain','current','pierce','heat','break','block',
                    'twins','slow','surge','hammer','blade','wound','shield','heal','flood','empty');
    }""")
    active(p,[])
    cases=[
        ('knock',{},'empty'),('unshield',{},'unshield'),('relic',{'on':True},'relic'),
        ('bell',{},'chime'),('wick',{},'kiln'),('intercept',{},'drain'),
        ('heat',{'level':1},'heat'),('quake',{'cancel':True},'break'),
        ('quake',{'cancel':False},'quake'),
        ('fire',{'flow':1},'current'),('fire',{'hit':5,'pierce':True,'damage':5},'pierce'),
        ('fire',{'hit':9,'blocked':9},'block'),('fire',{'shield':5},'shield'),
        ('fire',{'heal':3,'healed':3},'heal'),('spillEnd',{},'flood')]
    for kind,item,name in cases:
        p.evaluate('e=>ActEvents.combat(e,null,1)',dict(type=kind,t=1,uid=9,side=0,**item))
        cue(p,name)
        p.wait_for_timeout(88)
    p.evaluate("""()=>{
      const beat=(heart,t)=>ActEvents.pulse({heart,t,hp:13,max:60});
      beat(1,.13); beat(2,2.02); beat(2,4.69)
    }""")
    for name in ['twins','slow','surge']:
        cue(p,name)
    check(p,"probe.starts.some(s=>s.name==='wound'&&s.pan>.4)&&probe.starts.some(s=>s.name==='pierce'&&s.pan<-.4)")
    active(p,[])
    sample_silence(p)
    p.evaluate("""()=>{
      ActAudio.set('music',65);
      ActAudio.scene({music:'hollow',score:1,start:35.55,fade:.06});
    }""")
    cue(p,'hollow')
    p.wait_for_timeout(1000)
    check(p,"""()=>{
      const s=probe.loops.at(-1);
      return s.name==='hollow' && Math.abs(s.span-36)<.001 && Math.abs(s.offset-35.675)<.001
        && probe.retained.get(s.id)==='hollow'&&probe.timings.slice(-10).every(t=>t[1]>.0001)
    }""")
    results['observerFixtures']=dict(cues=[v[2] for v in cases]+['twins','slow','surge'],
        stereoHit=True,wrappedInBrowser=True)
    p.close()
    print('rare event fixtures, hit direction, pulse variants and browser loop OK',flush=True)


def fallback():
    p=tab(960,reduced=True,probe=False)
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('storage denied')}});
        window.AudioContext=undefined;window.webkitAudioContext=undefined""")
    open_game(p)
    p.locator('#enter').click()
    p.locator('[data-key="1A"]').click()
    p.wait_for_function("Voyage.run.game.t>2")
    check(p,'ActAudio.failed&&!ActAudio.enabled&&Voyage.run.game.inputs.length===0')
    p.close()
    results['fallback']=True
    print('unavailable audio and storage do not block play',flush=True)


def cue_sheet():
    p=tab(1440,probe=False,height=900)
    p.add_init_script('window.Audio=class extends Audio{constructor(...a){ super(...a);window.track=this; }}')
    p.goto((ROOT/'index.html').as_uri())
    check(p,"document.getElementById('cover').naturalWidth>0")
    p.click('#play')
    p.wait_for_function("track.currentTime>.21")
    p.locator('#seek').press('ArrowRight')
    p.click('#next')
    p.wait_for_function("track.src.endsWith('soundings.ogg')&&!track.paused")
    p.click('#mute')
    check(p,'track.volume===0')
    p.click('#mute')
    p.click('#play')
    check(p,'track.paused&&track.volume>0')
    lengths={}
    for tabname in ('music','beds','fx'):
        p.click('[data-tab='+tabname+']')
        files=p.locator('[data-cue]').evaluate_all('buttons=>buttons.map(b=>b.dataset.cue)')
        errors_here=p.evaluate("""async ([bus,files])=>{
          const errors=[];
          for (const id of files) {
            const a=document.createElement('audio');
            await new Promise(resolve=>{
              a.oncanplay=()=>{if(!a.duration)errors.push(id);resolve()};
              a.onerror=()=>{errors.push(id);resolve()};
              a.src='assets/'+bus+'/'+id+'.ogg';
            });
          }
          return errors;
        }""",[tabname,files])
        assert not errors_here,errors_here
        lengths[tabname]=len(files)
        if tabname=='music':
            for key in files:
                p.click('[data-cue="'+key+'"]')
                p.wait_for_function("document.querySelector('#cover').complete&&document.querySelector('#cover').naturalWidth>0")
    p.click('#repeat')
    p.click('[data-cue=touch]')
    p.wait_for_timeout(1030)
    check(p,"!track.paused&&track.currentTime<.43")
    p.click('#repeat')
    p.wait_for_function('track.paused')
    p.click('[data-tab=music]')
    for width in (320,390,768,960,1280,1440):
        p.set_viewport_size({'width':width,'height':844})
        check(p,'document.documentElement.scrollWidth<=innerWidth')
    results['library']=lengths
    p.close()
    print('cue sheet playback, all clips, controls and responsive width OK',flush=True)


def builds():
    return {k:hashlib.sha256((ROOT/k).read_bytes()).hexdigest() for k in VERSIONS}


if __name__=='__main__':
    initial=builds()
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='msedge' if '--edge' in sys.argv else 'chrome')
        results['browser']=browser.version
        try:
            for fn in [sound_and_settings, cold_manual, skip_and_flow, stress, peak_guard, dispatch, fallback, cue_sheet, frame_comparison]:
                if len(sys.argv)==1 or fn.__name__ in sys.argv or sys.argv[1:]==['--edge']:
                    fn()
                    assert not errors, errors
        finally:
            browser.close()
    if len(sys.argv)==1 or sys.argv[1:]==['--edge']:
        name='edge' if '--edge' in sys.argv else 'chrome'
        assert builds()==initial, 'Integrated game changed during the run'
        results['sha256']=initial
        results['checkedSignals']=sorted(signalled)
        (TMP/('checks-'+name+'.json')).write_text(json.dumps(results,indent=2)+'\n',encoding='utf8')
