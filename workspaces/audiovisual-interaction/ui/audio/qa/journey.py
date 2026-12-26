"""Real-time offline checks of the two integrated games, seed 24.

Examples: python -B qa/journey.py elite --motion
          python -B qa/journey.py ebb --browser msedge
Keep browser profiles out of the shared audiovisual inventory during parallel work.
"""
import argparse
import os
import json
import hashlib
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
TMP = ROOT.parents[3] / '.tmp' / 'T-074-audio'
TMP.mkdir(parents=True,exist_ok=True)
os.environ.update(TEMP=str(TMP), TMP=str(TMP))
parser = argparse.ArgumentParser()
parser.add_argument('route',choices=['elite','loss','pacts','ebb','shop'])
parser.add_argument('--motion',action='store_true')
parser.add_argument('--browser',default='chrome')
parser.add_argument('--width',type=int,default=1280)
options = parser.parse_args()
route = options.route
ebb = route=='ebb'
source = ROOT / ('ebb-tide.html' if ebb else 'demo.html')
digest = hashlib.sha256(source.read_bytes()).hexdigest()
errors = []
steps = []
prefix = route + ('-motion' if options.motion else '-reduced')


def ev(s):
    return page.evaluate(s)


def wait(test, timeout=34000):
    page.wait_for_function(test,timeout=timeout)
    assert not errors, errors


def require(expr):
    assert ev(expr), (expr, errors)
    assert not errors, errors


def idle():
    if not ev("Voyage.fighting"):
        wait("!anim")


def key(*names):
    for name in names:
        idle()
        btn = page.locator('[data-key="'+name+'"]').first
        if name=='pay' and not btn.count():
            # Recent shop sheets accept Enter on the selected offer, or two clicks.
            offer=ev("state.dish?.key?'mod-'+state.dish.key:'pick'+state.picked")
            page.locator('[data-key="'+offer+'"]').first.press('Enter')
        else:
            btn.click()
        idle()


def fight(node):
    global from_voice
    from_voice=ev("probe.starts.length")
    key(node)
    wait("!!document.querySelector('#duel')")
    frame = page.frames[-1]
    frame.wait_for_function("Game.run?.game?.t>0", timeout=15000)
    require("!Voyage.run.game.inputs.length && Voyage.run.stage==='fight'")
    require("ActAudio.current===({boss:'leviathan',elite:'riptide'}[Voyage.run.node.type]||'pulse')")
    assert ev("document.activeElement.id")== 'duel'


def fire(uid):
    pt = page.frames[-1].evaluate("""id=>{
      const s=Game.run.game.me,p=s.byId[id].parts[0],l=Art.layout(s,0);
      const rect=document.getElementById('stage').getBoundingClientRect();
      return [rect.left+l.X(p.x)*rect.width/1600,rect.top+l.Y(p.y)*rect.height/900]
    }""",uid)
    page.mouse.click(*pt)


def released(uid,at=0):
    wait("Voyage.run.game.t>="+str(at)+"&&BL.full(Voyage.run.game.me.byId["+str(uid)+"])")
    fire(uid)


def result(win=True):
    wait("!Voyage.fighting",65000)
    idle()
    rec=page.evaluate("""start=>{
        const r=Voyage.run.report, take=probe.starts.slice(start);
        const alerts=take.filter(s=>s.name==='warn');
        return {node:r.node,win:r.win,time:r.t,left:r.left,
          events:[...new Set(r.events.map(e=>e.type))],
          battleTrack:take.find(s=>['pulse','leviathan','riptide'].includes(s.name))?.name,
          readyPan:take.find(s=>s.name==='ready')?.pan,
          alertCount:alerts.length,
          warnings:r.events.filter(e=>e.type==='warn').map((e,i)=>{
            const a=alerts[i];
            return {t:e.t,deadline:e.at,started:a?.combatTime,pan:a?.pan,
                interval:a?1.5/a.rate:null,
                release:r.events.find(u=>u.side===e.side&&u.uid===e.uid&&u.t>e.t&&
                  (u.type==='fire'||u.type==='quake'&&u.cancel))?.t}
          })}
    }""",from_voice)
    assert rec.get('battleTrack') and rec.get('readyPan',-1)<0,rec
    assert rec['alertCount']==len(rec['warnings']),rec
    for warning in rec['warnings']:
        assert warning['pan']>0 and abs(warning['started']-warning['t'])<.2,warning
        assert abs(warning['started']+warning['interval']-warning['deadline'])<.2,warning
    steps.append(rec)
    assert rec['win']==win,rec
    print(prefix,rec['node'],rec['time'],rec['left'],flush=True)


def hammer(node,uid=None):
    fight(node)
    deadline = time.monotonic()+65
    while ev("Voyage.run.stage==='fight'"):
        for n in ev("Voyage.run.game.me.groups.filter(BL.full).map(g=>g.id)"):
            if uid is None or n==uid:
                fire(n)
        page.wait_for_timeout(54)
        assert time.monotonic()<deadline
    result()


def tend():
    key("heal" if ev("Voyage.run.hero.hp<Voyage.run.hero.max") else "grow","tend")


def journey():
    page.goto(source.as_uri()+'?seed=24')
    require("!probe.contexts.length&&Front.active")
    page.locator('#enter').click()
    wait("!Front.active&&!anim")
    wait("probe.starts.some(x=>x.name==='soundings')")
    if route=='loss':
        fight('1B')
        result(False)
        return
    if ebb:
        key('pack','flow')
        wait("Bench.flow.me.t>=4")
        page.keyboard.press('p')
        key('ready')
        fight('1A')
        released(2,6.01)
        wait("BL.full(Voyage.run.game.me.byId[2])&&BL.full(Voyage.run.game.me.byId[3])")
        fire(3)
        fire(1)
        fire(2)
        result()
        require("state.victory.gifts[0]==='VSL-0022'")
        key('pick0','lens','claim','pack','VSL-0022~4','cell-1-3','details','ready')
        key('2A','pick0')
        page.keyboard.press('Escape')
        for _ in range(2):
            key('forge','part4','mod-hit','pay')
        key('leave','pack','VSL-0015~1','cell-1-5','VSL-0022~4','cell-3-5','ready')
        hammer('3A',4)
        key('coins','claim','4A','leave','5A')
        while ev("Voyage.run.gold>=6"):
            key('forge','part4','mod-hit','pay')
        key('leave')
        hammer('6A',4)
        key('coins','claim','7A')
        tend()
        hammer('8A',4)
        return
    key('pack','VSL-0001~1','cell-1-1','VSL-0002~3','cell-5-1','ready')
    fight('1A')
    released(2,4.04)
    released(2,8.19)
    result()
    if route=='elite':
        key('coins','claim','2A','forge','part2','mod-pierce','pay')
        require("Voyage.run.item(2).pierce===1&&state.gold===5")
        key('redrawGold','resupply','pick0')
        btn=page.locator('[data-key=pay]' if page.locator('[data-key=pay]').count() else '[data-key=pick0]').first
        bb=btn.bounding_box()
        page.mouse.dblclick(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
        idle()
        require("state.gold===1&&!state.sold.length")
        key('leave')
        hammer('3B')
        key('pick0','claim','heart','claim','4A','bottle','offer2','accept','ready','5A')
        while ev("Voyage.run.gold>=6"):
            key('forge','part2','mod-hit','pay')
        key('leave')
        hammer('6B')
        key('coins','claim','bottle','claim','7A')
        tend()
        hammer('8A')
        return
    key('pick2','claim','2B')
    if route=='pacts':
        key('gift','seal')
    else:
        key('leave')
    key('3C')
    tend()
    key('4B','heart','offer2','accept','ready')
    require("Voyage.run.hero.heart===2")
    if route=='pacts':
        key('5C','gift','seal','pack','VSL-0009~5','cell-4-3','ready')
        hammer('6B')
        key('coins','claim','heart','claim','7A')
        tend()
        key('pack','VSL-0009~5','dock','VSL-0002~3','cell-4-3','VSL-0004~4','cell-3-5',
            'VSL-0012~6','cell-5-1','RLC-0003~7','cell-3-1','ready')
        fight('8A')
        for t,uid in [(8.48,4),(11.12,2),(14.38,1),(14.39,6),(17.6,1),(17.61,6),(17.62,4)]:
            wait("Voyage.run.stage!=='fight'||Voyage.run.game.t>="+str(t))
            if ev("Voyage.run.stage==='fight'"):
                fire(uid)
    else:
        hammer('5B')
        key('coins','claim','6C')
        for _ in range(4):
            key('forge','part2','mod-hit','pay')
        key('pick4','pay','pack')
        piece=ev("state.units.find(m=>m.uid===5).id")
        key(piece,'melt','burn','ready','pick0','pay','leave','7A')
        tend()
        fight('8A')
        for t in (4.9,9.1,12.9,13.8):
            wait("Voyage.run.stage!=='fight'||Voyage.run.game.t>="+str(t))
            if ev("Voyage.run.stage==='fight'"):
                fire(2)
    result()


def end():
    win=route!='loss'
    require("Ending.active")
    wait("ActAudio.current==="+("'beacon'" if win else "'hollow'"))
    if options.motion:
        wait("document.getElementById('epitaph').style.opacity==='1'")
        page.wait_for_timeout(900)
    page.locator('#ledger').click()
    page.locator('#writeLog').wait_for()
    with page.expect_download() as dl:
        page.locator('#writeLog').click()
    data=json.loads(dl.value.path().read_text(encoding='utf8'))
    assert data['path']==ev("Voyage.run.path") and data['battles']==ev("Voyage.run.battles")
    page.locator('#fold').click()
    if win:
        page.locator('#again').click()
    else:
        page.locator('#toTitle').click()
        wait('Front.active')
        page.locator('#enter').click()
    wait("!Ending.active&&!Front.active&&!anim")
    require("ActAudio.current==='soundings'&&!Voyage.run.path.length&&Voyage.run.hero.hp===60")
    page.wait_for_timeout(2370)
    audio=ev("""()=>({count:probe.contexts.length,prePeak:probe.prePeak,peak:probe.peak,
        names:[...new Set(probe.starts.map(s=>s.name))],active:[...probe.retained.values()],
        loops:probe.loops.map(s=>s.name),playCount:probe.starts.length,
        pending:[...probe.retained].map(([id,name])=>[id,name,probe.starts[id].at,
          probe.stops.find(s=>s[0]===id)?.[1],probe.contexts[0].currentTime])})""")
    assert audio['count']==1 and sorted(audio['active'])==['soundings','strait'],audio
    assert .05<audio['peak']<.999 and None not in audio['names'],audio
    required={'soundings','pulse','sluice','page'}
    if route=='elite':
        required.update(['riptide','warn'])
        assert [s['battleTrack'] for s in steps]==['pulse','riptide','riptide','leviathan'],steps
    if win:
        required.update(['leviathan','beacon','flotsam','win','return'])
    else:
        required.update(['loss','hollow'])
    if options.motion:
        required.update(['bottle','hook'])
        if win:
            required.update(['topple','spill','rise'])
    else:
        assert not {'bottle','hook','spill','topple'}.intersection(audio['names'])
    assert not required.difference(audio['names']),required.difference(audio['names'])
    assert not errors, errors
    report = dict(game=source.name,input=digest,seed=24,browser=options.browser,version=browser.version,
                  width=options.width,route=route,motion=options.motion,path=data['path'],
                  battles=steps,audio=audio,offline=True,exportMatch=True,restarted=True)
    (TMP/(prefix+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(prefix,'OK',data['path'],audio['playCount'],'starts, peak',round(audio['peak'],3),
          'active',audio['active'],'alerts',sum(s['alertCount'] for s in steps),flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=options.browser)
        page=browser.new_page(offline=True,viewport=dict(width=options.width,height=round(options.width*9/16)),
            reduced_motion='no-preference' if options.motion else 'reduce')
        page.set_default_timeout(7500)
        page.on('pageerror',lambda e:errors.append(e.stack[:600]))
        page.on('request',lambda r:errors.append(r.url[:120]) if not r.url.startswith(('file:','data:','blob:')) else None)
        page.add_init_script(path=HERE/'probe.js')
        try:
            journey()
            end()
        except Exception:
            print('errors',errors,ev("[state.screen,state.at,anim?.kind,state.picked,state.gold,state.stash,ActAudio.current]"))
            page.screenshot(path=TMP/(prefix+'-error.png'))
            raise
        finally:
            browser.close()
