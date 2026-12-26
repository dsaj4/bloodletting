// Compare outcomes with Run without shipping a game engine in the review.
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
const file=n=>path.join(__dirname,'../src',n+'.js');
const {Rite:R,Journey:J}=vm.runInNewContext(['sample','rest-sample','temple-sample','pack-sample','bloodlines','journey','rite'].map(n=>fs.readFileSync(file(n),'utf8')).join('\n')+'\n;({Journey,Rite})',{structuredClone});
const plain=o=>JSON.parse(JSON.stringify(o));
let cases=0,flows=0;
function visit(branch,rest){
  const g=fixture(branch),s=J.reset();assert(!J.pass(s,'4B'));
  J.pass(s,'2B');s.armed=true;
  if(branch==='paid')J.oath(s);else J.leave(s);
  assert(J.pass(s,'3C'));
  s.picked=rest;
  if(rest==='leave'){J.leave(s);g.leave()}
  else{
    if(rest==='grow')g.improve(0);
    else if(rest==='heal')g.rest();
    else{g.refine(3,'shield');s.target='VSL-0002'}
    J.tend(s)
  }
  assert(J.pass(s,'4B'));assert(g.enter('4B'));
  return [s,g]
}
function compare(s,g){
  const h=g.hero;
  assert.deepEqual(plain(J.view(s)),{at:'5C',screen:g.stage,next:g.open,heartL:+h.hp.toFixed(2),gold:g.gold,stash:g.stash.map(id)});
  assert.deepEqual([s.heart,s.maxL,s.bottle,s.extra,...s.marks],[h.heart,h.max,h.bottle,h.extra,...g.mark]);
  assert.deepEqual(plain(s.units.map(p=>[p.id,p.x,p.y,p.r])),h.items.map(p=>[id(p),p.x,p.y,p.r]));
  for(const p of h.items){
    const m=J.items(s).find(i=>i.id===id(p));
    assert.equal(m.value,(game.cards[p.n][m.key]||0)+(p[m.key]||0))
  }
  if(s.screen==='arrange'){
    assert.deepEqual(plain(R.flow(s)),game.preview(h).flow.paths.map(({from,col,start,end,q})=>({from,col,start,end,q})));flows++
  }
}
function crossing(branch,rest,axis,n,marks){
  const [s,g]=visit(branch,rest);
  assert(!J.pass(s,'5C'));
  s.axis=axis;
  for(let i=0;i<marks;i++)assert.equal(R.remark(s),g.markAgain(axis));
  if(n==='leave'){J.leave(s);g.leave()}
  else{
    s.picked=n;assert(R.offer(s));
    if(!n)assert(g.improve(axis));
    else{
      assert(g.replace(axis,n));assert(R.ready(s));assert(g.confirm());assert(g.leave())
    }
  }
  assert(J.pass(s,'5C'));assert(g.enter('5C'));
  assert(!J.tide(s));assert(!g.arrange());
  compare(s,g);return [s,g]
}
let overflow=0;
for(const branch of ['paid','declined'])for(const rest of ['leave','heal','grow','hone'])
for(const axis of [0,1])for(const n of ['leave',0,1,2])for(const marks of [0,1,2])for(const pay of [false,true]){
  const [s,g]=crossing(branch,rest,axis,n,marks);
  s.armed=true;
  if(pay)assert(J.tide(s)&&g.pact());
  else assert(J.leave(s)&&g.leave());
  compare(s,g);cases++;
  if(g.over)overflow++;
  assert(!J.tide(s)&&!J.leave(s)&&!J.pass(s,'5C')&&!J.pass(s,'6B'));
  assert.deepEqual([...s.next],['6B'])
}
for(const value of [7,7.99,8]){
  const [s,g]=crossing('paid','hone',0,'leave',0);
  s.armed=true;s.heartL=g.hero.hp=value;
  assert.equal(J.tide(s),g.pact());assert.equal(s.screen,value>=8?'map':'tide');compare(s,g)
}
console.log({outcomes:cases,overflow,thresholds:[7,7.99,8]});
