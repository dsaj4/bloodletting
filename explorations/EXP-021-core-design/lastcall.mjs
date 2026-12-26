// Hold the boss loadout fixed. Vary actual recovery and the same visible +1 upgrade independently.
// Combined recovery and upgrades are diagnostics only. They do not exist in the published game.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,fmt,operate,seedAt,routes } from './r1.mjs';
import { plan } from './builds.mjs';
import { control } from './pairs.mjs';
import { prefix,enterRest,choices,approach,finalKits,cannon } from './late.mjs';

export function events(g) {
  const c=cannon(g);
  if(!c) return null;
  const bursts=g.events.filter(e=>e.side===0&&e.type==='fire'&&e.last);
  return {...c,last:bursts.length,immediate:bursts.reduce((a,v)=>a+v.knocks,0)};
}

// Only consider options shown on this trip and deployed at the boss. Prefer base
// attack on the directly fed piece, then attacks elsewhere, then top shield.
export function choose(rest,pins) {
  const byId=p=>pins.findIndex(row=>p.uid===row[0]);
  const opts=choices(rest).filter(p=>typeof p!=='string'&&byId(p)>=0);
  assert(opts.length);
  const preference=p=>(p.key==='hit'?2:0)+(byId(p)===0?1:0);
  return opts.sort((a,b)=>preference(b)-preference(a)||byId(a)-byId(b))[0];
}

export function caseAt(play,seed,path,tag) {
  const {offer,take,pol,end,lost}=prefix(play,seed,path,tag);
  if(!offer) return {lost};
  const {rest}=enterRest(offer,take,pol);
  const pins=plan(rest.hero,'boss',pol);
  const opt=choose(rest,pins);
  const board=pins.map(([uid])=>rest.item(uid).n);
  const hp=rest.hero.hp,cap=rest.hero.max;
  const missing=cap-hp;
  const full=Math.min(cap,hp+cap*.4);
  function prepare(plus,litres) {
    // Starting from a full rest or grow, explicitly restore the original capacity
    // for the no-recovery control. Only the requested health / upgrade changes.
    const action=plus?opt:missing>1e-7?'heal':'grow';
    const run=approach(rest,action,pol,pins);
    run.hero.max=cap;
    run.hero.hp=Math.min(full,hp+litres);
    return run;
  }
  return {take,opt,board,prepare,hp,missing,cap,full,end};
}
function code(b) {
  return [Number(b.win),b.win?b.hp:-b.enemy,b.time,b.detail.shots,b.detail.last,b.detail.immediate];
}
function measure(play,seed,path,tag) {
  const row={seed,path,tag};
  const q=caseAt(play,seed,path,tag);
  if(q.lost) return {...row,lost:q.lost};
  const {take,opt,board,hp,missing,cap,prepare,end}=q;
  const run=(plus,litres)=>play(prepare(plus,litres),control);
  const healed=run(false,Infinity);
  if(missing>1e-7) assert.deepEqual(healed,end.battle);
  const sip=[0,6,12,18,Infinity].map(d=>code(run(true,d)));
  return {...row,take,opt,board,hp:fmt(hp),missing:fmt(missing),cap,
    heal:code(healed),none:code(run(false,0)),sip};
}
export function exhibit() {
  const q=caseAt(makeRunner(0,events),2177053597,14,'thin-free');
  assert.deepEqual(q.board,[77,58,29,48]);
  assert.equal(q.opt.key,'hit');
  for (const heal of [false,true]) for (const plus of [false,true]) {
    const run=q.prepare(plus,heal?Infinity:0);
    const game=operate(B.fight(run.hero,run.opponent),control);
    const info=events(game);
    assert.equal(game.win,!heal&&plus);
    assert.equal(info.immediate,heal?0:2);
    const direct=game.events.filter(e=>e.type==='fire'&&e.side===0&&e.uid!==2);
    const hits=direct.map(e=>[fmt(e.t),e.damage,+e.last]);
    const foe=game.foe.groups.find(g=>g.parts.some(p=>p.n===5));
    const shots=game.events.filter(e=>e.type==='fire'&&e.side===1&&e.uid===foe.id).map(e=>fmt(e.t));
    assert.deepEqual(hits.map(h=>h[1]),[10+Number(plus),10+Number(plus)]);
    console.log('heal',heal,'+1',plus,'bottom',hits,'cannon',shots,'end',fmt(game.t),fmt(game.me.hp),fmt(game.foe.hp));
  }
}
if(import.meta.main) {
  if(process.argv[2]==='show') exhibit();
  else {
    const n=Number(process.argv[2]||64),stream=process.argv[3]||'lastcall-1';
    const play=makeRunner(30000,events);
    writeSync(1,JSON.stringify({stream,n,finalKits,routes})+'\n');
    for(let i=0;i<n;i++)for(let path=0;path<routes.length;path++)for(const tag of finalKits)
      writeSync(1,JSON.stringify(measure(play,seedAt(stream,i),path,tag))+'\n');
  }
}
