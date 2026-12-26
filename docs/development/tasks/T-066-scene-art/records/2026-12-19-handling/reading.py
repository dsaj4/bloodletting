"""Literal text checks. Gallery uses controlled offers, never writes a run file.
Real purchases, forge operations and combat are covered by trade.py / shots.py."""
from playwright.sync_api import sync_playwright
import shots as s

# Exercise the actual text renderer with every in-run card as a single offer.
# Synthetic offers cover rare items without giving them to a user.
scan="""()=>{
 const stats={},failed=[];
 const box=stage.getBoundingClientRect(),k=box.width/1600;
 for(const v of BL.cards.slice(1)){
   const p={id:v.id+'~55',uid:55,n:v.n,x:0,y:0,r:0,spout:v.spout||0};
   const slot=specimen.shop.shelf[0];
   specimen.shop.shelf[0]={...v,cost:7};
   const arr=[
     ['bag',{screen:'arrange',picked:p.id,units:[p]}],
     ['zoom',{screen:'arrange',picked:p.id,units:[p],details:true}],
     ['smith',{screen:'shop',units:[p],dish:{kind:'smith',uid:55}}],
     ['garden',{screen:'rest',picked:'hone',target:p.id,units:[p]}],
     ['shelf',{screen:'shop',picked:0}],
     ['award',{screen:'loot',picked:0,victory:{gifts:[v.id]}}],
     ['large',{screen:'loot',picked:0,lens:true,victory:{gifts:[v.id]}}]
   ];
   if(v.hit||v.shield){
     const upgraded={...p,[v.hit?'hit':'shield']:2};
     arr.push(['metal',{screen:'arrange',picked:p.id,units:[upgraded],details:true}])
   }
   for(const [scene,sample] of arr){
     const test={live:true,...sample};
     ItemText.mount(test);
     const plaque=document.getElementById('itemText'),line=plaque?.querySelector('span');
     if(!line||line.textContent!==v.desc||plaque.querySelector('b').textContent!==v.name||
         document.querySelectorAll('.itemText').length!==1||getComputedStyle(line).visibility!=='visible'){
       failed.push([scene,v.id,'source',v.desc,line?.textContent]);continue
     }
     const rect=line.getBoundingClientRect();
     const below=plaque.classList.contains('below'),bottom=below?rect.bottom:(rect.bottom-box.top)/k;
     const more=plaque.querySelector('small');
     if(scene==='metal'&&!more?.textContent.includes('精修后'))failed.push([scene,v.id,'upgrade']);
     const limit=below?innerHeight:({bag:793,zoom:793,metal:793,award:664,large:664,shelf:891,smith:224,garden:297})[scene];
     if(rect.left<-.25||rect.right>innerWidth+.25||line.scrollWidth>line.clientWidth+1||bottom>limit)
         failed.push([scene,v.id,'limits',bottom,limit,rect.left,rect.right]);
     stats[scene]??={count:0,max:0};
     stats[scene].count++;
     if(stats[scene].max<bottom)Object.assign(stats[scene],{max:Math.round(bottom*10)/10,id:v.id})
   }
   specimen.shop.shelf[0]=slot
 }
 ItemText.mount(state);
 return {stats,failed}
}"""
def gallery(channel):
    p=s.scene()
    s.check('BL.cards.length===18')
    for w,h in [(1280,720),(844,475),(390,844),(320,694)]:
        p.set_viewport_size({'width':w,'height':h})
        p.evaluate('fit()')
        result=p.evaluate(scan)
        print(channel,w,result['stats'],flush=True)
        failures.extend(result['failed'])
    p.close()

def selected():
    p=s.scene()
    p.evaluate("""()=>{const g=Voyage.run;
      g.receive(17);g.hero.items[1].hit=2;Voyage.sync(state);update()
    }""")
    p.keyboard.press('b');s.wait(360)
    s.hit('VSL-0005~2');s.wait(344)
    s.check("document.querySelector('#itemText span').textContent===BL.cards[5].desc")
    s.check("document.querySelector('#itemText small').textContent.includes('16')")
    s.photo('refined')
    p.keyboard.press('i');s.wait(371);s.photo('refined-lens')
    p.keyboard.press('i')
    uid=p.evaluate('state.units.at(-1).id')
    s.hit(uid);s.wait(361)
    s.check("document.querySelector('#itemText span').textContent===BL.cards[17].desc")
    s.photo('relic')
    p.keyboard.press('i');s.wait(364);s.photo('relic-lens')
    p.set_viewport_size({'width':390,'height':844});p.evaluate('fit()');s.wait(285)
    s.check("!!document.querySelector('#itemText.below')")
    s.photo('relic-narrow')
    p.keyboard.press('Escape');s.wait(730)
    s.check("!document.querySelector('#itemText')")
    p.close()

failures=[]
if __name__=='__main__':
    with sync_playwright() as pw:
        for channel in ['chrome','msedge']:
            s.b=pw.chromium.launch(channel=channel)
            gallery(channel)
            if channel=='chrome':selected()
            s.b.close()
    print('bounds failures',len(failures),failures[:8])
    assert not failures and not s.errors,(failures[:8],s.errors)
