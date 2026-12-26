"""Offline input/audio regression, no hardware or microphone required."""
from playwright.sync_api import sync_playwright
import shots as s, mix
import json, sys

cup='VSL-0001~1'
hammer='VSL-0005~2'

def move(key,dest,rotate=False):
    p=s.p
    start=s.at(key)
    end=p.evaluate('args=>{const b=Refit.frame(state);return args?b.cell(...args):b.slots[0].slice(0,2)}',dest)
    end=[a*s.w/1600 for a in end]
    p.mouse.move(*start)
    p.mouse.down()
    for i in range(1,13):
        p.mouse.move(*(a+(b-a)*i/12 for a,b in zip(start,end)))
        s.wait(27)
        if rotate and i==7:p.keyboard.press('r')
    s.check('drag.moving')
    s.wait(154)
    p.mouse.up()
    s.wait(462)
    s.check("!drag&&!anim&&!stage.classList.contains('dragging')")

def events(expected):
    rec=mix.log(s.p)
    names=[q['name'] for q in rec]
    print(names,flush=True)
    assert names==expected,(rec,expected)
    for e in rec:
        assert .001<e['rms']<.6 and .01<e['peak']<1 and .05<e['gain']<1,e
    return rec

def run(channel,quiet):
    p=s.scene(quiet=quiet,sound=True)
    p.keyboard.press('b');s.wait(402)
    s.check("state.screen==='arrange'&&Front.audible")
    mix.wire(p)
    move(cup,[1,1])
    s.check("state.units[0].x===1&&state.units[0].y===1")
    cue=events(['take','brush','seat'])
    assert cue[-1]['t']-cue[0]['t']>(.412 if quiet else .5)
    if not quiet:
        # Moving to a blocked mouth must not mutate any owned unit.
        before=p.evaluate('JSON.stringify(state.units)')
        move(cup,[2,3])
        assert before==p.evaluate('JSON.stringify(state.units)')
        events(['take','brush','seat','take','brush','miss'])
        move(hammer,[5,3.5],True)
        s.check("state.units[1].r%2===1")
        move(cup,None)
        s.check("!state.units[0].x")
        rec=events(['take','brush','seat','take','brush','miss','take','brush','turn','seat','take','brush','pad'])
        if channel=='chrome':
            mix.render(p,4.1,s.tmp/'drag.wav')
            (s.tmp/'drag.json').write_text(json.dumps(rec,indent=2),encoding='utf-8')
    mix.reset(p)
    s.hit('pack-bell')
    s.check('!Front.audible')
    assert '开启' in s.key('pack-bell').get_attribute('aria-label')
    move(cup,[2,1]);events([])
    s.check("state.units[0].x===2")
    p.keyboard.press('s')
    s.check('Front.audible')
    assert '关闭' in s.key('pack-bell').get_attribute('aria-label')
    # A dedicated audio edition owns all of its events.
    p.evaluate('window.ActAudio={enabled:true}')
    move(cup,[3,1]);events([])
    p.evaluate('delete window.ActAudio')
    p.mouse.move(*s.at(cup));p.mouse.down()
    p.mouse.move(192,403,steps=7);s.wait(34)
    p.keyboard.press('Escape');p.mouse.up();s.wait(411)
    s.check("state.units[0].x===3&&!drag")
    assert all(a['name'] in ('take','brush') for a in mix.log(p))
    p.close()
    print(channel,'quiet' if quiet else 'motion','OK',flush=True)
def duel(channel):
    p=s.scene(sound=True)
    mix.wire(p)
    f=s.arena('3B')
    for i in range(169):p.clock.fast_forward(50)
    events(['mail','touch','mail','heel','heel','hook','hook'])
    assert f.evaluate("!Art.arriving")
    f.locator('[data-do=sound]').click(force=True)
    s.check('!Front.audible')
    f.locator('[data-do=sound]').click(force=True)
    s.check('Front.audible')
    if channel=='chrome':mix.render(p,8.5,s.tmp/'arrival.wav')
    p.close()
    # Sound was off on the map. Enable it inside combat and deliver a real win.
    p=s.scene()
    mix.wire(p)
    f=s.arena('1A')
    p.clock.fast_forward(6400)
    f.locator('[data-do=sound]').click(force=True)
    s.check('Front.audible')
    x,y=f.evaluate('()=>{const a=Art.layout(Game.run.game.me,0);return [a.X(3),a.Y(5)]}')
    for i in range(170):
        p.clock.fast_forward(180)
        if p.evaluate("Voyage.run.stage!=='fight'"):break
        if p.evaluate('BL.full(Voyage.run.game.me.byId[1])'):p.mouse.click(x*s.w/1600,y*s.w/1600)
    s.check("Voyage.run.report.win")
    cue=events(['chip'])
    p.clock.fast_forward(1080)
    s.wait(3420)
    s.check("state.screen==='loot'&&anim.kind==='pour'")
    log=events(['chip','shatter','ring','ring'])
    assert 3.50<log[1]['t']-cue[0]['t']<3.69,(cue,log)
    p.keyboard.press('Space');s.wait(553)
    events(['chip','shatter','ring','ring'])
    s.check('!anim&&Front.audible')
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        for channel in ['chrome','msedge']:
            s.b=pw.chromium.launch(channel=channel)
            if '--battle' not in sys.argv:
                for quiet in (False,True):run(channel,quiet)
            duel(channel)
            s.b.close()
    assert not s.errors,s.errors
