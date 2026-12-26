// Value of the last reward and the last rest. Resume a real run at the offer,
// not at an arbitrary boss health. Keep the same grid for all rest options.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,place,position,seedAt,fmt,planKey,routes } from './r1.mjs';
import { arrange,tune,combatValues } from './tide.mjs';
import { options,grow } from './sail.mjs';
import { runBuild,plan } from './builds.mjs';
import { setting } from './threshold.mjs';
import { control } from './pairs.mjs';

export const finalKits=['thin-free','bell-free','thin-pivot','bell-pivot'];
function fork(r) {
  // Earlier reports and transient game objects are not read by Run after the offer.
  return Object.assign(Object.create(B.Run.prototype),structuredClone({
    ...r,game:null,battles:[],report:null,history:[]
  }));
}
export function cannon(g) {
  const group=g.foe.groups.find(gr=>gr.parts.some(p=>p.n===5));
  if(!group) return null;
  const hits=g.events.filter(e=>e.side===1&&e.uid===group.id&&e.type==='fire');
  return {shots:hits.length,damage:fmt(hits.reduce((s,t)=>s+t.damage,0)),
    first:hits.length?fmt(hits[0].t):null,used:g.me.groups.filter(gr=>gr.stat.used).flatMap(gr=>gr.parts.map(p=>p.uid))};
}
export function prefix(play,seed,path,tag) {
  const pol=setting(tag);
  let offer=null;
  const main=runBuild(play,seed,path,pol,{
    trace:true,
    before(r,id) {
      if(id==='6C') {
        offer=fork(r);
        assert(offer.enter(id));
      }
    },
    pick(r,id,pick) {
      if(id==='6A'||id==='6B') offer=fork(r);
      return pick;
    }
  });
  const end=main.fights.at(-1);
  assert.equal(!!offer,end.id==='8A');
  if(!offer) return {lost:end.id};
  const leg=main.visits.find(v=>v.id===routes[path][5]);
  const take=leg.pick||leg.bought||0;
  assert.deepEqual(leg.offer,leg.id==='6C'?offer.shelf:offer.loot);
  return {offer,take,pol,end};
}
export function candidates(r) {
  const list=r.stage==='shop'
    ?r.shelf.filter((n,i)=>n&&i!==4&&r.can(B.cards[n].price))
    :r.loot;
  return [...new Set([0,...list])];
}
export function enterRest(original,pick,pol,prepare=null) {
  const r=fork(original);
  if(r.stage==='shop') {
    if(pick) {
      const index=r.shelf.indexOf(pick);
      assert(index>=0&&index<4&&r.buy(index));
    }
    assert(r.leave());
  } else {
    assert(r.reward(pick));
    // Keep the elite expansion even when passing the item.
    if(r.stage==='bonus') assert(r.improve(0));
  }
  const uid=pick?r.uid:0;
  if(uid) assert.equal(r.item(uid).n,pick);
  arrange(r,'7A',pol,{grid:plan});
  if(prepare) prepare(r,uid);
  assert(r.enter('7A'));
  return {rest:r,uid};
}
export function choices(rest) {
  return [...(rest.hero.hp<rest.hero.max-1e-7?['heal']:[]),'grow',...options(rest)];
}
export function approach(rest,choice,pol,layout,tuning=pol.tune) {
  const run=fork(rest);
  grow(run,choice);
  place(run,layout);
  assert(run.enter('8A'));
  tune(run.opponent,'8A',tuning);
  combatValues(run.hero,pol.tune);
  return run;
}
export function fight(play,rest,choice,pol,layout,uid,expected=null,tuning=pol.tune) {
  const run=approach(rest,choice,pol,layout,tuning);
  if(expected) assert.equal(planKey(run.hero),planKey(expected.spec));
  const b=play(run,control);
  if(expected) assert.deepEqual(b,expected.battle);
  const m=b.detail;
  assert(m&&run.stage==='end');
  return {w:b.win,h:b.hp,e:b.enemy,t:b.time,c:m.shots,d:m.damage,
    used:!!uid&&m.used.includes(uid),active:!!uid&&layout.some(v=>v[0]===uid)};
}
export function finish(play,offer,n,pol,expected,allRest=true) {
  const {rest,uid}=enterRest(offer,n,pol);
  const layout=plan(rest.hero,'boss',pol);
  const menu=choices(rest);
  const pins=layout.map(([id,x,y])=>[id,rest.item(id).n,x,y]);
  const row={n,uid,pins,base:menu[0],missing:fmt(rest.hero.max-rest.hero.hp),
    before:fmt(rest.hero.hp),max:rest.hero.max};
  for(const opt of allRest?menu:[menu[0]]) {
    const test=fight(play,rest,opt,pol,layout,uid,opt===menu[0]?expected:null);
    if(typeof opt==='string') row[opt]=test;
    else (row.smith??=[]).push({id:opt.uid,n:opt.n,key:opt.key,...test});
  }
  return row;
}
export function measure(play,seed,path,tag) {
  const start={seed,path,tag,node:routes[path][5]};
  const {offer,take,pol,end,lost}=prefix(play,seed,path,tag);
  if(!offer) return {...start,lost};
  const pool=candidates(offer);
  assert(pool.includes(take));
  const results=pool.map(n=>finish(play,offer,n,pol,n===take?end:null,n===0||n===take));
  assert(results.every(s=>s.before===results[0].before&&s.max===results[0].max));
  return {...start,take,results};
}
if(import.meta.main) {
  const n=Number(process.argv[2]||48),stream=process.argv[3]||'arrival-1';
  const play=makeRunner(35000,cannon);
  writeSync(1,JSON.stringify({stream,n,finalKits,routes})+'\n');
  for(let j=0;j<n;j++)for(let i=0;i<routes.length;i++)for(const tag of finalKits)
    writeSync(1,JSON.stringify(measure(play,seedAt(stream,j),i,tag))+'\n');
}
