'use strict';
// T-043. One observable decision on the first telegraph. No writes to the game.
const assert = require('node:assert/strict');
const B = require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
const {fight, setup, standard, plans} = require('../../EXP-005-quality-calibration/prototypes/matrix.cjs');
const round = x => x == null ? null : +x.toFixed(3);
const rivals = {hammer:[14,0], single:[7,3], double:[4,6], draft:[9,6], wall:[2,3], pierce:[5,3], lighter:[8,6]};
const partners={single:1,double:4,wall:2,pierce:9};
const policies = ['now','warn','hold'];
function player(n, heart=1, cup=[2,5], hammer=[3,3], spare=[]) {
  assert([1,2].includes(n));
  const h = B.loadout(heart,0,[[1,...(n===1?cup:spare)],[5,...hammer],[2,...(n===2?cup:spare)]]);
  return h;
}
function opponent(kind, mute=false) {
  const [hit,quake] = rivals[kind];
  const spec = partners[kind]
    ? B.loadout(0,0,[[4,3,5],[partners[kind],4,5]])
    : B.loadout(0,0,[[5,3,5]]);
  // The test double uses the 8 L footprint only. Engine adds per-instance offsets.
  if (kind==='draft'||kind==='lighter') Object.assign(spec.items[0],{hit:hit-14,quake});
  if (mute===true) spec.items[0].quake = (spec.items[0].quake||0)-quake;
  if (mute==='shield') {
    assert.equal(kind,'wall');
    spec.items[1].shield=-7;
  }
  return spec;
}
function play(h,n,kind,policy,times=standard,mute=false) {
  const f = B.fight(h,opponent(kind,mute));
  const bait = f.me.byId[n===1?1:3], big = f.me.byId[2], source = f.foe.groups[0];
  assert.equal(f.foe.groups.length,1);
  assert.deepEqual([source.cap,source.hit,source.quake,source.delay],
    [8,rivals[kind][0],mute===true?0:rivals[kind][1],1.2]);
  let atWarn;
  for (const t of times) {
    // Diagnostic only. All schedules inspect at least once between consecutive strikes.
    if(Array.isArray(mute))source.quake=mute.includes(source.stat.used+1)?0:rivals[kind][1];
    f.advance(t);
    if (f.done) break;
    const first = source.stat.used===0;
    if(first && source.at && !atWarn) atWarn={t:f.t,cup:bait?.v,big:big.v};
    const base=policy.split('+')[0];
    const wait = first && (base==='hold'||base==='warn'&&!source.at) ||
      base==='each'&&!source.at || base==='later'&&(first||!source.at) ||
      base==='park';
    const ready = f.me.groups.filter(g=>B.full(g) && !(wait && g===bait) &&
      !(policy.endsWith('+clear')&&g.hit&&f.foe.shield>0));
    ready.sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if (ready.length) assert(f.click(ready[0].id));
    if (f.done) break;
  }
  assert(f.done);
  const fire = f.events.filter(e=>e.type==='fire'&&!e.side);
  const shock = f.events.find(e=>e.type==='quake'&&!e.side);
  const use = g=>fire.find(e=>e.uid===g?.id)?.t;
  const block = f.events.find(e=>e.type==='fire'&&e.side)?.blocked;
  const report = {
    policy, target:!shock?'-':shock.uid===big.id?'hammer':shock.uid===bait?.id?'cup':'spare',
    lost:round(shock?.lost), block:round(block), cup:round(use(bait)), hammer:round(use(big)),
    swings:big.stat.used, win:f.win, hp:round(f.me.hp), enemy:round(f.foe.hp), end:round(f.t)
  };
  return {f,report,atWarn};
}
const compare = (a,b)=>!a.win&&!b.win?'lost':a.hp>b.hp?'better':a.hp<b.hp?'worse':'same';
const count = list=>list.reduce((r,k)=>(r[k]=(r[k]||0)+1,r),{});
function series(h,n,kind,mute=false) {
  const pairs=plans.map(times=>['warn','hold'].map(p=>play(h,n,kind,p,times,mute).report));
  return {outcomes:count(pairs.map(([w,k])=>compare(k,w))),
    earlier:pairs.filter(([w,k])=>k.hammer!=null&&k.hammer<w.hammer).length,
    diverted:pairs.filter(([w,k])=>k.target==='cup'&&w.target==='hammer').length,
    vsImmediate:count(pairs.map(([,k],i)=>compare(k,play(h,n,kind,'now',plans[i],mute).report)))};
}
function visit(seed=24) {
  const r = new B.Run(seed);
  assert(r.enter('1B')); fight(r,setup('original'));
  assert(r.reward(0)&&r.enter('2B')&&r.leave()&&r.enter('3C'));
  assert(r.rest()&&r.enter('4B')&&r.replace(0,1)&&r.confirm()&&r.leave()&&r.enter('5B'));
  return r;
}
if (require.main===module) {
  console.log('5B',visit().hero);
  for(const n of [2,1]) for(const kind of Object.keys(rivals)){
    const h=player(n);
    console.log(n,kind);
    console.table(policies.map(p=>play(h,n,kind,p).report));
    console.log(series(h,n,kind));
    if(kind!=='hammer')console.log('without quake',series(h,n,kind,true));
  }
}
module.exports={B,player,opponent,play,series,visit,rivals,policies,standard,plans,round,compare,count};
