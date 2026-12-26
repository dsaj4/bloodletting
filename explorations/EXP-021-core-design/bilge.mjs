// Preserve offers and purchases. Once a real pump and hook are both in the
// player's stock, change only the pre-combat layout. Next node starts with the
// ordinary packing rule. Compare all offers and picks along the shared prefix.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,place,position,routes,seedAt,fmt,operate } from './r1.mjs';
import { runBuild,identify,plan,value,families } from './builds.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';
import { finishLower,repeat,traits } from './sluice.mjs';
import { change } from './ablate.mjs';

const pumps=families.pump[0];
const isPump=p=>pumps.includes(p.n);
const isHook=p=>p.n===44;
const duet=items=>items.some(isPump)&&items.some(isHook);
const shape=p=>+(B.cards[p.n].h>1);
const width=p=>B.dimensions({...p,r:shape(p)})[0];
const ready=s=>s.groups.find(g=>duet(g.parts));

function decide(r,pol,id,kind) {
  const items=r.hero.items;
  const initial=position(r.hero);
  if(kind==='base')return initial;
  if(kind==='reserve'||kind==='reserveBoss'){
    if(kind==='reserveBoss'&&id!=='8A')return initial;
    const siphon=initial.find(v=>v[2]===1&&r.item(v[0]).n===45);
    if(!siphon||!initial.some(v=>v[2]===1&&r.item(v[0]).n===44))return initial;
    const kept=initial.filter(v=>v!==siphon);
    const gap=B.dimensions(r.item(siphon[0]))[0];
    for(const row of kept)if(row[2]===1&&row[1]>siphon[1])row[1]-=gap;
    return kept;
  }
  const first=kind.startsWith('first');
  if(kind==='first')return plan(r.hero,B.nodes[id].type,{...pol,top:'first'});
  if(kind==='plain')return plan(r.hero,B.nodes[id].type,{...pol,goal:'free'});
  const direct=initial.find(v=>v[2]===5)[0];
  const top=items.find(p=>p.uid===(first?1:direct));
  const rest=items.filter(p=>p.uid!==top.uid&&!B.cards[p.n].relic);
  const score=p=>value(p.n,items,{...pol,goal:'free'});
  const better=(a,b)=>score(b)-score(a)||a.uid-b.uid;
  const hook=rest.find(isHook),pump=rest.filter(isPump).sort(better)[0];
  if(!pump||!hook)return initial;
  const core=[hook,pump];
  const used=core.reduce((s,p)=>s+width(p),0);
  const spare=rest.filter(p=>!core.includes(p)).sort(better);
  const pins=[[top.uid,3,5,shape(top)],[hook.uid,1,1,shape(hook)],[pump.uid,2,1,shape(pump)]];
  const mode=kind.replace(/^first-/,'');
  if(mode==='side'){
    const right=spare.find(p=>width(p)+used<5);
    if(right)pins.push([right.uid,6-width(right),1,shape(right)]);
  } else if(mode==='attack'){
    const hitter=spare.filter(p=>width(p)+used<=4)
      .sort((a,b)=>(B.cards[b.n].hit||0)-(B.cards[a.n].hit||0)||better(a,b))[0];
    if(hitter)pins.push([hitter.uid,used+1,1,shape(hitter)]);
  } else assert.equal(mode,'duo');
  return pins;
}
export function stats(g) {
  const group=ready(g.me);
  const shots=group?g.events.filter(e=>e.type==='fire'&&e.side===0&&e.uid===group.id):[];
  const data=identify(g);
  const hooks=group?.parts.filter(isHook).length||0;
  // The hook reads whole litres (at most 8 per hook). A second hook
  // contributes 3 L of drain capacity even with every extra pump switched off.
  if(group)assert(group.parts.every(p=>isPump(p)||isHook(p)||!B.cards[p.n].drain));
  const raw=shots.map(e=>Math.min(8,Math.floor(e.drain+1e-8)));
  const extra=raw.reduce((total,v)=>total+hooks*Math.max(0,v-3*hooks),0);
  return {ready:!!group,did:data.did.includes('pump'),n:shots.length,
    extra,hooks,over:shots.some(e=>e.drain>3*hooks+1e-8),
    flood:fmt(g.me.ledger.injected||0),spill:fmt(g.me.ledger.overflow||0),
    peak:fmt(Math.max(0,...shots.map(e=>e.drain))),
    drain:fmt(shots.reduce((s,e)=>s+e.drain,0)),cap:group?.cap??0};
}
export function player(experiment=null) {
  const finish=finishLower();
  return makeRunner(32000,stats,s=>s.method!=='supply'||finish(s),experiment);
}
function fixedPins(r,pins) {
  if(r.hero.items.length-pins.length>B.config.stock)return false;
  if(JSON.stringify(position(r.hero))===JSON.stringify(pins))return false;
  place(r,pins);
  assert(!r.over);
  return true;
}
function snap(spec,enemy,cfg,expected) {
  const actual=operate(B.fight(spec,enemy),cfg,finishIfChosen(cfg));
  assert.deepEqual([actual.win,fmt(actual.me.hp),fmt(actual.foe.hp)],[expected.win,expected.hp,expected.enemy]);
  const off=change(spec,'pump','off');
  const show=s=>B.preview(s).groups.map(g=>[g.id,g.cap,g.hit,g.shield,g.grid]);
  assert.deepEqual(show(off),show(spec));
  const g=operate(B.fight(off,enemy),cfg,finishIfChosen(cfg));
  return [+g.win,fmt(g.me.hp),fmt(g.foe.hp)];
}
const finishIfChosen=cfg=>cfg.method==='supply'?finishLower():null;

export function run(play,seed,path,tag,kind,diagnose=false,witness=null) {
  const pol=setting(tag+'-pump');
  const encounters=[];
  const q=runBuild(play,seed,path,pol,{
    before(r,id) {
      if(!['left','right','boss','rush','elite'].includes(B.nodes[id].type)||!duet(r.hero.items))return;
      const pins=decide(r,pol,id,kind);
      const changed=fixedPins(r,pins);
      const board=r.hero.items.filter(p=>p.x).map(p=>[p.n,p.x,p.y]);
      encounters.push({id,changed,board});
    },
    prep(r,id){if(id==='3B')alter(r.opponent,'disc')},
    control(r,id){
      const cfg=id==='6B'&&traits(B.preview(r.hero))?.cap===16?{...repeat,method:'supply'}:repeat;
      const f=encounters.at(-1);
      if(f?.id===id){
        f.cfg=cfg;
        if(witness&&encounters.length===1)witness(structuredClone(r.hero),structuredClone(r.opponent),cfg);
        if(diagnose&&ready(B.preview(r.hero))){
          f.spec=structuredClone(r.hero);
          f.enemy=structuredClone(r.opponent);
        }
      }
      return cfg;
    }
  });
  for(const v of encounters){
    const f=q.fights.find(f=>f.id===v.id),b=f.battle;
    if(v.spec)v.off=snap(v.spec,v.enemy,v.cfg,b);
    delete v.spec;delete v.enemy;delete v.cfg;
    Object.assign(v,{hp:f.hp,w:b.win,h:b.hp,e:b.enemy,...b.detail});
  }
  // The last node is a loss or the end of the act. A defeated crew was
  // never offered that room's reward, even if its counterpart won it.
  assert(q.visits.at(-1).id==='8A'||!q.fights.at(-1).battle.win);
  const offers=q.visits.slice(0,-1).map(v=>[v.id,v.pick||0,v.bought||0,v.offer||[]]);
  return {w:q.win,last:q.fights.at(-1).id,encounters,offers};
}
export const policies=['base','first','plain','duo','first-duo','side','first-side','attack','first-attack'];
const write=o=>writeSync(1,JSON.stringify(o)+'\n');
export function sample(n,stream,variants=policies,diagnose=false){
  const play=player(),kits=['thin','bell'];
  write({n,stream,variants,kits,diagnose});
  for(let i=0;i<n;i++)for(let path=0;path<routes.length;path++)for(const kit of kits){
    const seed=seedAt(stream,i),tests={};
    let common;
    for(const kind of variants){
      const {offers,...q}=run(play,seed,path,kit,kind,diagnose);
      if(!common) common=offers;
      const k=Math.min(offers.length,common.length);
      assert.deepEqual(offers.slice(0,k),common.slice(0,k));
      if(!q.encounters.length&&tests.base)assert.deepEqual(q,tests.base);
      if(q.encounters.length&&tests.base){
        assert.equal(q.encounters[0].id,tests.base.encounters[0].id);
        assert.equal(q.encounters[0].hp,tests.base.encounters[0].hp);
      }
      tests[kind]=q;
    }
    write({seed,path,kit,tests});
  }
}
// Use the previous experiment's kits, complete first elite and original input setup.
// Only refine how the events are counted, without altering historical results.
async function legacy() {
  const {styles}=await import('./family-trial.mjs');
  const old=styles(),play=makeRunner(25000,stats);
  const total={};
  for(const k of ['bell-pump','guard-pump','bell-highPump','guard-highPump']){
    let did=0,over=0,extra=0,won=0,valuable=0;
    for(let i=0;i<40;i++)for(let path=0;path<routes.length;path++){
      const q=runBuild(play,seedAt('family-confirm',i),path,old[k]);
      const any=key=>q.fights.some(f=>f.battle.detail[key]);
      did+=+any('did');
      over+=+any('over');
      extra+=+any('extra');
      won+=+(any('did')&&q.win);
      valuable+=+(any('extra')&&q.win);
    }
    total[k]={did,over,extra,won,valuable};
  }
  assert.equal(total['bell-pump'].did,115);
  assert.equal(total['guard-pump'].did,162);
  assert.equal(total['bell-highPump'].did+total['guard-highPump'].did,342);
  write(total);
}
if(import.meta.main&&process.argv[2]==='legacy')await legacy();
else if(import.meta.main)sample(Number(process.argv[2]||40),process.argv[3]||'banks-1',
  process.argv[4]?.split(',')||policies,!!process.argv[5]);
