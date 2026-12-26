"""Exercise file:// with network disabled. Uses installed Edge & Python Playwright.
Default: no writes. --capture: refresh only the named evidence frames."""
import argparse
import json
import re
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT=ROOT/'map'/'proofs'/'route'
sample = json.loads(subprocess.check_output(["node", str(ROOT/"sample.cjs")]))
args = argparse.ArgumentParser()
args.add_argument("--capture", action="store_true")
args.add_argument("--book", action="store_true")
opts = args.parse_args()
if opts.capture:OUT.mkdir(exist_ok=True)
errors, shots, observations, silent = [], [], [], []

def key(k):
    return page.locator('[data-key="'+k+'"]')

def click(k):
    key(k).click(force=True)

def confirm(k):
    assert not key('pay').count()
    key(k).dblclick(force=True)

def snap(name, clip=None):
    # Prior frames remain in umbra. Keep only the new plates and a fresh
    # four-scene comparison in this review's evidence directory.
    keep='''map map-gray shop shop-gray heart heart-gray map-pact entry court court-gray
            heal emerge vessels awl shield shield-gray turn edge anneal inventory
            heal-choice heal-act heal-end heal-map grow-choice grow-act grow-end grow-map
            four-items full'''.split()
    if opts.capture and name in keep:
        page.screenshot(path=OUT/(name+".png"),clip=clip or dict(x=0,y=0,width=1600,height=900))
        shots.append(name)

def seen(label, example=None):
    v=page.evaluate("Journey.view(state)")
    if example is not None:
        assert v == example,(label,v,example)
    extra=page.evaluate("({maxL:state.maxL,temper:state.temper||null})") if v['at'] in ['3C','7A'] else {}
    observations.append(dict(case=label,**extra,**v))
    print(label,v["at"],v["screen"],v["heartL"],v["gold"],v["next"],len(v["stash"]))
    return v

def rest(ms=0):
    if ms:
        page.clock.run_for(ms)
    page.mouse.move(12,856)
    page.clock.run_for(32)

def no_words(label,selector='#stage',card=None):
    text = page.locator(selector).inner_text()
    if card:
        # Selected vessels alone have a literal line of text. Compare with
        # the source card, then check every other part of the stage as before.
        expected=page.evaluate('()=>packSample['+card+']')
        line=page.locator('#itemText')
        assert line.count()==1 and line.is_visible(),(label,text)
        assert line.locator('b').text_content()==expected['name'],label
        assert line.locator('span').text_content()==expected['desc'],label
        text=text.replace(line.inner_text(),'',1)
    assert not re.search('[a-zA-Z一-鿿]',text),(label,text)
    silent.append(label)

def enter(n):
    click(n)
    rest(2760)
    assert page.evaluate('state.screen')=={'2A':'shop','2B':'blade','3C':'rest'}[n]

def reset():
    page.locator("#reset").click(force=True)
    rest()

def browser_run():
    global page
    page=browser.new_page(viewport={"width":1600,"height":950},offline=True)
    page.set_default_timeout(3200)
    page.on('pageerror',lambda e: errors.append(str(e)))
    def check_failed(r):
        # Edge closes the bytes=0- preload once it has the MP4 header.
        # Check duration and actual playback below, including a seek.
        if r.resource_type=='media' and r.url==(ROOT/'demo'/'proofs'/'journey.mp4').as_uri() and r.failure=='net::ERR_ABORTED':
            print('Media preload cancelled',r.headers.get('range'))
            return
        errors.append((r.url,r.failure))
    page.on('requestfailed',check_failed)
    page.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000002)
    page.goto((ROOT/'index.html').as_uri())
    rest(440)
    seen("start",sample["start"])
    assert page.locator(".pin").count()==18
    assert page.locator('#place').inner_text()=='赤潮圣堂'
    snap('title')
    rest(1370)
    assert page.locator('#place').text_content()==''
    assert not page.locator('img,video').count()
    no_words("map")
    labels=' '.join(page.locator('.pin').evaluate_all("els=>els.map(el=>el.getAttribute('aria-label'))"))
    assert all(t in labels for t in ['高防圣坝','重炮浸潮','双刃快攻','快攻护盾'])
    assert '快攻割裂' not in labels
    assert page.locator('.pin[title]').count()==0
    assert page.evaluate('Object.keys(specimen.nodes).every(k=>specimen.nodes[k].next.every(to=>Estuary.offset(k)>Estuary.offset(to)))')
    global coverage
    # Sweep a full scroll without advancing the game. Check the true hit target
    # at each node centre on all visible layers, including entry to/from fog.
    coverage=page.evaluate("""() => {
        const ids=Object.keys(specimen.nodes),seen=new Set(),misplaced=[];
        let frames=0,pins=0;
        for(let step=0;step<=40;step++){
          panTo(Estuary.limit*step/40,true);frames++;
          for(const id of ids){
            const p=Estuary.screen(id),node=ui.querySelector('[data-key="'+id+'"]');
            if(!specimen.nodes[id].next.every(k=>Estuary.screen(k).y<p.y))
              misplaced.push([step,id,'inverted']);
            if(node.style.visibility==='hidden')continue;
            const x=p.x*4,y=p.y*4,r=node.getBoundingClientRect();
            seen.add(id);pins++;
            if(Math.abs((r.left+r.right)/2-x)>.1||Math.abs((r.top+r.bottom)/2-y)>.1||
                document.elementFromPoint(x,y)?.dataset.key!==id)
              misplaced.push([step,id,x,y]);
          }
        }
        panTo(0,true);
        return {frames,pins,seen:[...seen],misplaced}
    }""")
    assert len(coverage['seen'])==18 and not coverage['misplaced'],coverage
    print("Projection",coverage)
    assert page.evaluate("!specimen.nodes['8A'].next.length && Harbor.board.tile.width===400 && Harbor.board.tile.height===225")
    snap("map")
    snap("near-detail",dict(x=331,y=462,width=562,height=407))
    page.keyboard.press("g")
    assert page.locator('#stage').evaluate('el=>getComputedStyle(el).filter')=='grayscale(1)'
    snap("map-gray")
    page.keyboard.press("g")
    for n in ['1A','1B','2C','3A']:
        click(n)
        no_words("inspect-"+n)
    page.mouse.move(200,400)
    page.mouse.wheel(0,-452)
    page.wait_for_timeout(60)
    rest(720)
    assert page.evaluate('Estuary.scroll')==452
    snap('middle')
    click("5B")
    assert '常规遭遇' in key("5B").get_attribute('aria-label')
    page.mouse.move(235,280);page.mouse.down()
    page.mouse.move(235,732,steps=6);page.mouse.up()
    rest()
    assert page.evaluate('Estuary.scroll')==904
    snap('reach')
    assert page.evaluate("!specimen.nodes['8A'].next.length")
    page.keyboard.press('Home')
    rest(710)
    assert page.evaluate('Estuary.scroll==Estuary.limit')
    snap('summit')
    snap('far-detail',dict(x=551,y=40,width=537,height=489))
    page.keyboard.press('g')
    snap('summit-gray')
    page.keyboard.press('g')
    # Water past the final marker remains empty space for dragging.
    page.mouse.click(822,274)
    rest(180)
    assert page.evaluate("!anim && !pin && state.at==='1A'")
    click("8A")
    no_words("summit")
    page.mouse.move(1518,299);page.mouse.down()
    page.mouse.move(1518,650,steps=6);page.mouse.up()
    assert page.evaluate('Math.abs(Estuary.scroll-Estuary.limit*(782-650)/(782-299))<.05')
    page.keyboard.press("End")
    rest(710)
    assert page.evaluate('Estuary.scroll')==0
    # Moving from a live node should pan, never choose.
    page.mouse.move(432,573);page.mouse.down()
    page.mouse.move(435,775,steps=6);page.mouse.up()
    assert page.evaluate('Estuary.scroll===202 && anim===null')
    page.keyboard.press('End')
    rest(700)
    seen('off-path',sample['start'])
    click('2A')
    rest(350)
    snap('sail')
    rest(1010)
    assert page.locator('#place').inner_text()=='调流工坊'
    snap('shop-entry')
    rest(1400)
    no_words('shop')
    assert not page.locator('#ui [title]').count()
    first=seen("shop")
    assert first['screen']=='shop'
    snap("shop")
    page.keyboard.press('g')
    snap("shop-gray")
    page.keyboard.press('g')
    for i,m in enumerate(sample["shop"]["shelf"]):
        label=key('pick'+str(i)).get_attribute('aria-label')
        assert m['name'] in label and str(m['cost'])+' '+m['unit'] in label
        assert page.evaluate('id=>specimen.contents[id].desc',m['id']) in label
    click('pick0')
    rest(500)
    assert key('pick0').get_attribute('aria-disabled')=='true'
    confirm('pick0')
    rest(400)
    seen("hammer-refused",first)
    assert '还差 2' in key('pick0').get_attribute('aria-label')
    no_words('denied',card='specimen.shop.shelf[0].id')
    snap("denied")
    # Inspecting alone is free. Take the bell cup with a real pointer drag.
    page.mouse.move(968,310)
    page.mouse.down()
    page.mouse.move(849,457,steps=9)
    page.clock.run_for(64)
    snap('drag')
    page.mouse.move(797,605,steps=7)
    page.mouse.up()
    rest(526)
    assert page.evaluate("state.picked") == 2
    seen('on-pan',first)
    no_words('bell',card='specimen.shop.shelf[2].id')
    snap("bells")
    snap('detail-bells',dict(x=824,y=71,width=297,height=414))
    page.keyboard.press("g")
    snap("bells-gray")
    page.keyboard.press("g")
    confirm('pick2')
    # The price has been paid. Leave, another offer and a second click
    # must not restart the action or buy a second object.
    page.clock.run_for(635)
    assert page.evaluate("anim.kind==='buy' && state.counter===2 && state.sold.join()==='2'")
    snap('grasp')
    click('leave')
    click('pick1')
    page.mouse.click(1284,702)
    no_words("delivery")
    page.clock.run_for(575)
    snap('trade')
    page.clock.run_for(347)
    snap('land')
    page.clock.run_for(296)
    snap('release')
    page.clock.run_for(290)
    snap('hoist')
    rest(555)
    assert page.evaluate("!anim && state.log.length===1 && state.counter===2")
    seen("bell-bought",sample["shop"]["bought"])
    assert key("pick2").count()==0
    page.mouse.click(968,310)
    seen("empty-hook",sample["shop"]["bought"])
    snap('sold')
    click('pack')
    assert page.evaluate("state.screen==='arrange' && state.stash.length===2 && state.back.screen==='shop'")
    assert '震响碎铃杯' in key('VSL-0004').get_attribute('aria-label')
    no_words('stash')
    snap('stash')
    page.keyboard.press("Escape")
    rest(710)
    click('leave')
    rest(2300)
    assert page.evaluate("Estuary.scroll===226")
    seen('shop-return',sample['shop']['returned'])
    snap('map-shop')
    for n in ('2B','3A','3B','3C'):
        click(n)
        assert page.evaluate('!anim')
    seen("no-rewind",sample['shop']['returned'])
    reset()
    enter('2B')
    blade=seen('trial')
    no_words('oath')
    snap('pact')
    page.keyboard.press('g')
    snap('pact-gray')
    page.keyboard.press('g')
    traces=[]
    def watch(label):
        v=page.evaluate("""() => {
            const {lift,light,clock,p}=Umbra.pose(state,time,anim);
            return {lift,light,clock,p,hp:state.heartL}
        }""")
        traces.append(dict(frame=label,**v))
        snap(label)
        return v
    click('gift')
    rest(412)
    early=watch('rise')
    assert early['light']<.20 and early['lift']>.6
    rest(363)
    glow=watch('rim')
    assert .45<glow['light']<.87 and glow['lift']==1
    rest(711)
    full=watch('heart')
    assert full['light']==1 and full['hp']==51.33 and page.evaluate('state.armed')
    no_words('armed',card='specimen.pact.paid.stash.at(-1)')
    snap('detail-heart',dict(x=610,y=70,width=410,height=530))
    snap('detail-disk',dict(x=502,y=50,width=596,height=552))
    # Compare the actual composite with a redraw at the exact same time,
    # first without the disk layer and then with that layer two seconds on.
    field=page.evaluate("""() => {
      const w=c.canvas.width,h=c.canvas.height;
      const read=()=>{draw();return c.getImageData(0,0,w,h).data};
      const paint=Umbra.paint,now=read();
      let off,later;
      try{
        Umbra.paint=()=>{};
        off=read();
        Umbra.paint=v=>paint({...v,clock:v.clock+2});
        later=read()
      }finally{Umbra.paint=paint;draw()}
      let outside=0,changed=0,drift=0,inside=0,mean=0,peak=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const j=4*(y*w+x);
        const active=now[j]!==off[j]||now[j+1]!==off[j+1]||now[j+2]!==off[j+2];
        const moved=abs(now[j]-later[j])>3;
        const r=((x+.5-w/2)/(.75*248))**2+((y+.5-.75*330)/(.75*253))**2;
        if(r>1){if(active||moved)outside++;continue}
        inside++;if(active)changed++;if(moved)drift++;
        const l=.2126*(now[j]-off[j])+.7152*(now[j+1]-off[j+1])+.0722*(now[j+2]-off[j+2]);
        mean+=l;peak=Math.max(peak,l)
      }
      return {inside,outside,changed,drift,meanDelta:mean/inside,peak}
    }""")
    print('Disk and moving shadows',field)
    assert field['outside']==0 and field['drift']>1500 and 0<field['meanDelta']<10
    page.keyboard.press("g")
    snap("heart-gray")
    page.keyboard.press("g")
    rest(1704)
    assert watch('depth')['light']==1
    click('gift')
    rest(344)
    assert .15<watch('lower')['light']<.75
    rest(599)
    seen("put-down",blade)
    assert not page.evaluate('state.armed')
    assert watch('restored')['light']==0
    # Escape also reverses a lift that has not yet reached full aperture.
    click('gift')
    rest(369)
    page.keyboard.press("Escape")
    rest(845)
    seen("escape-lift",blade)
    assert page.evaluate('!state.armed && !anim')
    click('seal')
    rest(2250)
    click('seal')
    rest(496)
    watch('bead')
    page.mouse.click(1472,802)
    click('gift')
    rest(340)
    flow=watch('stream')
    assert 0<flow['light']<.98 and flow['lift']==1
    snap('detail-flow',dict(x=610,y=70,width=410,height=530))
    rest(342)
    watch('seal')
    rest(202)
    assert watch('closing')['light']==0
    rest(2400)
    seen('paid',sample["pact"]["paid"])
    snap("map-pact")
    # Reach 3C over the 2B bridge after the actual seal. No reassignment of
    # inventory in the browser. Distinguish installed equipment from the bag.
    click('3C')
    rest(1600)
    assert page.locator('#place').inner_text()=='养血庭'
    snap('entry')
    rest(1750)
    paid=sample["pact"]["paid"]
    garden={**paid,'at':'3C','screen':'rest','next':['4B']}
    seen('3C-paid',garden)
    no_words('court')
    snap('court')
    page.keyboard.press('g')
    snap('court-gray')
    page.keyboard.press('g')
    click('heal')
    rest(305)
    assert page.evaluate('Journey.treatment(state).to===60')
    snap('heal')
    click('grow')
    rest(280)
    assert page.evaluate('Journey.treatment(state).to===66 && state.maxL===60')
    click('grow')
    seen('cancel-by-object',garden)
    assert key('tend').count()==0
    click('hone')
    rest(150)
    snap('emerge')
    rest(570)
    assert page.locator('button[data-key^=VSL]').count()==5
    snap('vessels')
    click('VSL-0009')
    rest(355)
    assert page.evaluate('Journey.treatment(state).to===4')
    snap('awl')
    page.keyboard.press('Escape')
    seen('cancel-by-escape',garden)
    assert key('tend').count()==0
    click('hone')
    rest(587)
    click('VSL-0002')
    rest(489)
    assert page.evaluate('Journey.treatment(state).to===8')
    no_words('court-hone',card="'VSL-0002'")
    snap('shield')
    page.keyboard.press('g')
    snap('shield-gray')
    page.keyboard.press('g')
    click('tend')
    rest(524)
    snap('turn')
    click('tend')
    click('leave')
    page.keyboard.press('Escape')
    rest(439)
    snap('edge')
    assert page.evaluate("anim.kind==='tend' && !state.temper")
    rest(529)
    snap('anneal')
    rest(2311)
    returned={**garden,'screen':'map'}
    seen('hone-once',returned)
    assert page.evaluate("state.temper==='VSL-0002' && Journey.items(state)[2].value===8 && Estuary.scroll===452")
    click('pack')
    assert page.locator('.unit').count()==5
    assert '护盾 8' in key('VSL-0002').get_attribute('aria-label')
    snap('inventory')
    page.keyboard.press('Escape')
    rest(710)
    click('3C')
    rest(110)
    assert page.evaluate("state.screen==='map' && !anim")
    for action in ('heal','grow'):
        page.locator('#garden').click(force=True)
        rest(1970)
        seen('revisit-'+action,garden)
        click(action)
        rest(680)
        snap(action+'-choice')
        click('tend')
        rest(920)
        snap(action+'-act')
        rest(533)
        snap(action+'-end')
        rest(2130)
        seen('back-'+action,{**returned,'heartL':60 if action=='heal' else 45.33})
        assert page.evaluate("state.maxL")== (66 if action=='grow' else 60)
        snap(action+'-map')
    page.locator('#garden').click(force=True)
    rest(615)
    click('heal')
    click('leave')
    rest(1904)
    seen('3C-unused',returned)
    reset()
    enter('2B')
    click('gift')
    click('seal')
    page.mouse.click(800,781)
    rest(1090)
    assert page.evaluate("anim?.kind==='oath' && anim.lead>.45 && state.stash.length===1")
    assert watch('fast')['lift']==1
    rest(2620)
    seen('fast-seal-once',sample['pact']['paid'])
    reset()
    enter('2B')
    click('gift')
    rest(1290)
    click('leave')
    rest(2290)
    seen('decline',sample['pact']['declined'])
    snap("declined")
    enter('3C')
    click('hone')
    rest(750)
    assert page.locator('#ui [data-key="VSL-0009"]').count()==0
    assert page.locator('button[data-key^=VSL]').count()==4
    snap('four-items')
    click('VSL-0003')
    click('tend')
    rest(600)
    page.keyboard.press('m')
    assert page.evaluate("state.temper==='VSL-0003' && Journey.items(state).at(-1).value===3 && !anim")
    seen('3C-declined-skip',{**returned,'heartL':51.33,'stash':['VSL-0003']})
    page.keyboard.press('m')
    # Full health is an isolated 7A fixture like the prototype test.
    page.goto((ROOT/'index.html').as_uri()+'#full')
    page.reload()
    rest(2014)
    assert key('heal').get_attribute('aria-disabled')=='true'
    page.mouse.click(686,475)
    assert key('tend').count()==0
    seen('7A-full',page.evaluate('courtSample.full'))
    snap('full')
    click('hone')
    rest(610)
    assert page.locator('button[data-key^=VSL]').count()==3
    page.keyboard.press('Escape')
    click('grow')
    click('tend')
    rest(3485)
    seen('7A-out',{**page.evaluate('courtSample.full'),'screen':'map'})
    assert page.evaluate('state.maxL===66 && Estuary.scroll===Estuary.limit')
    page.goto((ROOT/'index.html').as_uri())
    page.reload()
    rest(460)
    page.locator('#low').click(force=True)
    rest()
    seen("synthetic-6",sample["pact"]["syntheticLowBalance"])
    assert key('seal').get_attribute('aria-disabled')=='true'
    click('seal')
    rest(1750)
    no_words("low")
    assert page.evaluate("Umbra.pose(state,time,anim).light===0")
    snap("low")
    seen("low-refused",sample["pact"]["syntheticLowBalance"])
    click('leave')
    rest(900)
    seen("low-decline",{**sample["pact"]["syntheticLowBalance"],"screen":"map"})
    reset()
    enter("2A")
    click('forge')
    rest(540)
    no_words("upgrade",card='specimen.upgrade.id')
    snap('upgrade')
    confirm('forge')
    page.clock.run_for(590)
    snap('curl')
    poses=[]
    def inspect(name):
        v=page.evaluate("""() => {
          const q=Keeper.motion(anim,anim.origin), jaw=Maw.pose(q,time);
          return {p:q.p,show:q.draw,dip:q.dip,mouth:jaw.open,
                  heat:q.heat,marks:q.heat?Inscriptions.count:0}
        }""")
        poses.append(dict(frame=name,**v))
        snap(name)
        return v
    page.clock.run_for(479)
    opened=inspect('draw')
    assert opened['mouth']>.7 and not opened['marks']
    page.clock.run_for(162)
    bitten=inspect('bite')
    assert bitten['mouth']>.98 and bitten['show']
    page.clock.run_for(105)
    sunk=inspect('sink')
    assert sunk['dip']>.06 and sunk['show']
    page.clock.run_for(390)
    glow=inspect('ember')
    page.clock.run_for(502)
    peak=inspect('strike')
    no_words('inscribed')
    assert not glow['show'] and not peak['show'] and not peak['mouth']
    assert peak['marks']>300 and 0<glow['marks']<peak['marks'] and peak['heat']==1
    assert page.evaluate("anim.kind==='forge' && state.gold===6 && state.plus===1")
    page.keyboard.press('g')
    snap('strike-gray')
    page.keyboard.press('g')
    click('again')
    click('leave')
    page.clock.run_for(359)
    opened=inspect('open')
    assert opened['mouth']>.45 and opened['marks']>0 and not opened['show']
    page.clock.run_for(312)
    eject=inspect('spit')
    assert eject['mouth']>.96 and eject['show'] and eject['dip']<.18
    print('Swallow, ignition, return',poses)
    page.clock.run_for(276)
    snap('catch')
    page.clock.run_for(560)
    snap('return')
    rest(620)
    snap('forged')
    assert page.evaluate("!anim && state.counter==='forge' && state.log.length===1")
    assert page.evaluate('state.plus')==1
    seen("hit-3",{**first,'gold':6})
    confirm('again')
    rest(4330)
    assert page.evaluate('state.plus')==2
    seen("hit-4",{**first,'gold':0})
    click('pack')
    assert "创击 4" in key('VSL-0003').get_attribute('aria-label')
    assert page.evaluate("Bloodlines.card(state,state.units.at(-1)).value===4")
    page.keyboard.press('Escape')
    rest(710)
    confirm('forge')
    rest(460)
    assert page.evaluate('state.plus===2 && !anim && state.log.length===2')
    seen("upgrade-refused",{**first,'gold':0})
    # A different arm length, then reduced motion in mid-sale.
    reset()
    enter('2A')
    click('pick1')
    rest(350)
    page.keyboard.press('Escape')
    assert page.evaluate('state.picked===null && state.sold.length===0')
    confirm('pick1')
    rest(745)
    snap('amber-wrap')
    page.keyboard.press('m')
    assert page.evaluate('!anim && state.sold.join()==="1" && state.counter===1')
    seen('skip-amber',{**first,'gold':0,'stash':first['stash']+['VSL-0011']})
    page.keyboard.press('r')
    click('2A')
    confirm('pick1')
    seen('amber',{**first,'gold':0,'stash':first['stash']+['VSL-0011']})
    click('pick4')
    rest(1150)
    no_words('fang',card='specimen.shop.shelf[4].id')
    snap('fang')
    confirm('pick4')
    seen('fang',{**first,'gold':0,'heartL':44.33,'stash':first['stash']+['VSL-0011','VSL-0008']})
    click('leave')
    reset()
    key('2B').focus()
    page.keyboard.press('Enter')
    assert page.evaluate("state.screen")=='blade'
    page.keyboard.press('Enter')
    assert page.evaluate("state.armed")
    page.keyboard.press('Enter')
    seen('keyboard-reduced',sample['pact']['paid'])
    key('3C').focus()
    page.keyboard.press('Enter')
    page.keyboard.press('Enter')
    assert page.evaluate("state.picked==='heal'")
    key('tend').focus()
    page.keyboard.press('Enter')
    seen("3C-keyboard",{**returned,"heartL":60})
    assert page.evaluate('''() => {
      const s=Journey.reset(true);s.heartL=7;s.armed=true;
      return Journey.oath(s) && s.heartL===1 && !Journey.oath(s)
        && !Journey.payment({heartL:6.99},6,true)
        && !Journey.payment({heartL:7.99},7,true)
    }''')
    reset()
    if opts.book:
        page.locator('#book').click(force=True)
        page.wait_for_function("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)")
        assert page.locator('#sheets img').count()==len(page.evaluate('editions'))==19
        movie=page.locator('#sheets video')
        movie.evaluate("async v=>{v.currentTime=24; await v.play()}")
        page.wait_for_function("document.querySelector('video').currentTime>24.25",polling=50)
        assert movie.evaluate("v=>v.duration>24.25 && !v.error && v.readyState>=2")
        print('Book, 19 pages and movie seek/playback OK')
        page.keyboard.press("Escape")
    for width,height in [(1280,720),(1024,768),(844,390)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.clock.run_for(80)
        page.evaluate('fit()')
        assert page.evaluate("document.getElementById('tools').getBoundingClientRect().bottom<=innerHeight+.5")
        click('2A');confirm('pick2');click('leave')
        seen('layout-'+str(width),sample['shop']['returned'])
        page.locator('#garden').click(force=True)
        click('hone');click('VSL-0001');click('tend')
        assert page.evaluate("state.temper==='VSL-0001' && state.screen==='map'")
        reset()
    touch=browser.new_page(viewport=dict(width=844,height=390),offline=True,has_touch=True,reduced_motion='reduce')
    touch.on('pageerror',lambda e: errors.append(str(e)))
    touch.on('requestfailed',check_failed)
    touch.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
    touch.goto((ROOT/'index.html').as_uri())
    # Playwright emits real browser touch events. The browser runs without a touch device.
    for branch,ops,expected in [('2B',['gift','seal'],sample['pact']['paid']),
                              ('2A',['pick2','pick2','leave'],sample['shop']['returned'])]:
        touch.locator('#reset').tap()
        for k in [branch,*ops]:
            touch.locator('[data-key="'+k+'"]').tap()
        v=touch.evaluate("Journey.view(state)")
        assert v==expected,(branch,v)
        observations.append(dict(case='touch-'+branch,**v))
    touch.locator('#garden').tap()
    for k in ['hone','VSL-0009','tend']:
        touch.locator('[data-key="'+k+'"]').tap()
    assert touch.evaluate("state.temper==='VSL-0009' && state.gold===12 && state.heartL===45.33 && state.screen==='map'")
    observations.append(dict(case='touch-3C',**touch.evaluate("Journey.view(state)")))
    touch.close()
    assert not errors,errors
    print('Edge',browser.version,'/ offline / no errors;',len(observations),'checks,',len(shots),'screenshots')
    if opts.capture:
        (OUT/'route-checks.json').write_text(json.dumps({'engine':'Edge '+browser.version,'offline':True,
          'eclipse':traces,'field':field,'forge':poses,'projection':coverage,'states':observations,'noWords':silent,'book':opts.book,'camera':['wheel','water drag','Home','cord','End','drag from lit node','return 226'],'frames':shots,'errors':errors},indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    page.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    try:
        browser_run()
    finally:
        if errors: print('Browser errors',errors)
        browser.close()
