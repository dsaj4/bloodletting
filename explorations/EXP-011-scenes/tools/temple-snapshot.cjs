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
const a=fixture('paid'),d=fixture('declined');
a.leave();a.enter('4B');
const placed=a.hero.items.map(({n,x,y,r,uid,spout})=>{
  const m=game.cards[n];return {id:m.id,x,y,r,spout,wide:m.wide,refund:m.price/2}
});
const data={hearts:game.hearts,bottles:game.bottles,placed,marks:a.mark,
  refund:game.config.replace,hpAtFork:[a.hero.hp,d.hero.hp]};
const file=n=>path.join(__dirname,'../src',n+'.js');
const js='// 4B. Run tools/temple-snapshot.cjs to verify against seed 17.\nconst templeSample = '+JSON.stringify(data,null,2)+';\n';
if(process.argv.includes('--write'))fs.writeFileSync(file('temple-sample'),js);
else assert.equal(fs.readFileSync(file('temple-sample'),'utf8').replaceAll('\r',''),js);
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
  assert.deepEqual(plain(J.view(s)),{at:'4B',screen:g.stage,next:g.open,heartL:+h.hp.toFixed(2),gold:g.gold,stash:g.stash.map(id)});
  assert.deepEqual([s.heart,s.maxL,s.bottle,s.extra,...s.marks],[h.heart,h.max,h.bottle,h.extra,...g.mark]);
  assert.deepEqual(plain(s.units.map(p=>[p.id,p.x,p.y,p.r])),h.items.map(p=>[id(p),p.x,p.y,p.r]));
  for(const p of h.items){
    const m=J.items(s).find(i=>i.id===id(p));
    assert.equal(m.value,game.cards[p.n][m.key]+(p[m.key]||0))
  }
  if(s.screen==='arrange'){
    assert.deepEqual(plain(R.flow(s)),game.preview(h).flow.paths.map(({from,col,start,end,q})=>({from,col,start,end,q})));flows++
  }
}
for(const branch of ['paid','declined'])for(const rest of ['leave','heal','grow','hone']){
  for(const axis of [0,1])for(const transfer of [0,1,2])for(const n of [0,1,2,'leave']){
    const [s,g]=visit(branch,rest);s.axis=axis;
    compare(s,g);
    for(let i=0;i<transfer;i++){
      assert.equal(R.remark(s),g.markAgain(axis));compare(s,g)
    }
    if(n==='leave'){assert(J.leave(s));g.leave()}
    else{
      s.picked=n;assert(R.offer(s));assert(!R.offer(s));
      if(!n)assert(g.improve(axis));
      else{
        assert(g.replace(axis,n));compare(s,g);
        assert(R.ready(s));assert(g.confirm());assert(g.leave())
      }
    }
    compare(s,g);cases++
  }
}
// Move, rotate, undo, leave one overflow, stow the upgraded shield, melt.
for(let n of [1,2]){
  const [s,g]=visit('paid','hone');s.axis=1;s.picked=n;R.offer(s);g.replace(1,n);
  function change(uid,x,y,rotate=false){
    const p=g.item(uid),item=rotate?game.turn(p):p;
    assert.equal(R.move(s,id(p),x,y,rotate),g.move({...item,x,y}));compare(s,g)
  }
  change(4,1,1);change(4,1,2);change(4,1,2,true);change(2,2,3,true);
  R.undo(s);g.undo();compare(s,g);
  for(let uid of [1,2,3,4])if(g.item(uid).x)change(uid,0,0);
  assert(!R.ready(s)&&!g.confirm());
  s.picked='VSL-0009';assert(R.recycle(s));assert(g.recycle(5));compare(s,g);
  change(3,1,1);assert(R.ready(s));assert(g.confirm());g.leave();compare(s,g)
}
const [s,g]=visit('paid','leave');s.axis=0;
s.precise=s.heartL=g.hero.hp=5.99;assert(!R.remark(s)&&!g.markAgain(0));
s.precise=s.heartL=g.hero.hp=6;assert(R.remark(s)&&g.markAgain(0));compare(s,g);
console.log(cases,'temple outcomes,',flows,'flow previews, layout, overflow, recycle, 5.99 / 6 L matched Run');
