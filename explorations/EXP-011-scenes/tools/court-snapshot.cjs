// Replay the real Run read-only. Capture only the distinct equipped and spare
// vessels at this fork. The in-page review has no dependency on Run.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const game=require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
function fixture(branch){
  if(branch==='full'){
    const a=new game.Run(24);a.open=['7A'];a.enter('7A');return a
  }
  const a=new game.Run(17);
  a.enter('1A');a.move({...a.item(1),x:1,y:1});a.start();
  for(const t of [4.1,8.2])a.game.advance(t).click(2);
  a.game.advance(80);a.settle();a.after();a.reward(a.loot[0]);a.enter('2B');
  if(branch==='paid')a.pact();else a.leave();
  a.enter('3C');return a
}
const id=p=>game.cards[p.n].id;
const a=fixture('paid'),full=fixture('full');
const cast=a.hero.items.map(p=>{
  const card=game.cards[p.n],keys=Object.keys(a.options(p)); assert.equal(keys.length,1);
  const key=keys[0];return {id:id(p),name:card.name,key,value:card[key],cap:card.cap}
});
const sample={maxL:a.hero.max,equipped:a.hero.items.filter(p=>p.x).map(id),cast,
  full:{at:full.node.id,screen:full.stage,next:full.open,heartL:full.hero.hp,gold:full.gold,stash:full.stash.map(id)}};
const file=n=>path.join(__dirname,'../src',n+'.js');
const data='// Offline vessel sample from tools/court-snapshot.cjs\nconst courtSample = '+JSON.stringify(sample,null,2)+';\n';
if(process.argv.includes('--write'))fs.writeFileSync(file('rest-sample'),data);
else assert.equal(fs.readFileSync(file('rest-sample'),'utf8').replaceAll('\r',''),data);
if(!process.argv.includes('--data-only')){
  const api=vm.runInNewContext(['sample','rest-sample','journey'].map(n=>fs.readFileSync(file(n),'utf8')).join('\n')+'\nJourney',{structuredClone});
  function verify(s,g){
    assert.deepEqual(JSON.parse(JSON.stringify(api.view(s))),{at:g.node.id,screen:g.stage,next:g.open,heartL:+g.hero.hp.toFixed(2),gold:g.gold,stash:g.stash.map(id)});
    assert.equal(s.maxL,g.hero.max);
    assert.deepEqual(Array.from(api.items(s),i=>i.id),g.hero.items.map(id));
    for(const p of g.hero.items){
      const it=api.items(s).find(it=>it.id===id(p));
      assert.equal(it.value,game.cards[p.n][it.key]+(p[it.key]||0))
    }
  }
  for(const branch of ['paid','declined','full']){
    const held=fixture(branch).hero.items;
    for(const action of ['heal','grow','leave',...held.map(id)]){
      const g=fixture(branch),s=branch==='full'?api.full():api.reset();
      if(branch!=='full'){
        assert(!api.pass(s,'3C'));assert(api.pass(s,'2B'));s.armed=true;
        assert(branch==='paid'?api.oath(s):api.leave(s));assert(api.pass(s,'3C'))
      }
      verify(s,g);
      const p=g.hero.items.find(i=>id(i)===action);
      s.picked=p?'hone':action;s.target=p?id(p):null;
      if(action==='leave'){assert(api.leave(s));g.leave()}
      else{
        const ok=p?g.refine(p.uid,Object.keys(g.options(p))[0]):action==='grow'?g.improve(0):g.rest();
        assert.equal(api.tend(s),ok);
        assert.equal(api.tend(s),false)
      }
      verify(s,g)
    }
    console.log(branch,held.length+3,'court cases matched Run')
  }
}
