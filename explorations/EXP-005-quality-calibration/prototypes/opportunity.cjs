'use strict';
// T-036: observable consequences, not player probabilities. Uses the same first two battles as T-035.
const assert = require('node:assert/strict');
const B = require('../../../prototypes/first-playable/src/cards.js');
const {simulate, setup, fight, standard, plans} = require('./matrix.cjs');
const round = x => +x.toFixed(2);
assert.equal(B.config.pass,5);
assert.equal(plans.length,64);

function comparePayout(first,last) {
  const counts = {better:0, equal:0, worse:0};
  for (let a=first; a<=last; a++) for (let b=a+1; b<=last; b++) for (let c=b+1; c<=last; c++) {
    const best = Math.max(...[a,b,c].map(n=>B.cards[n].price/2));
    counts[best>5?'better':best===5?'equal':'worse']++;
  }
  return counts;
}

function melt(r) {
  assert(r.arrange() && r.recycle(4) && r.confirm());
  assert.equal(r.item(4),undefined);
}
function shop(reward) {
  const r = new B.Run(24);
  assert(r.enter('1A'));
  fight(r,setup('direct'));
  assert.deepEqual(r.loot,[3,7,4]);
  assert(r.reward(reward));
  if (reward) melt(r);
  assert(r.enter('2A'));
  const cash = r.gold;
  assert.deepEqual(r.shelf,[8,5,9,17,10]);
  assert(r.refine(2,'pierce'));
  const hit = r.refine(2,'hit');
  const unspent = r.gold;
  assert(r.leave() && r.enter('3B'));
  fight(r,setup('direct'));
  const b = r.report;
  return {reward,cash,hit,unspent,start:round(b.start),win:b.win,
    hp:round(b.left),end:round(b.t)};
}
function after2(reward) {
  const {r} = simulate(['1B','2C'], node => setup(node==='1B'?'original':'direct'), {reward});
  assert.equal(round(r.hero.hp),38.5);
  assert.equal(r.gold, reward ? 29 : 34);
  return r;
}

function move(r,id,[x,y]) {
  assert(r.move({...r.item(id),x,y}));
}
// Use actual preparation actions; arrange old pieces first to free (1,5).
function prepare(bridge, fang, reward=8, sell=false) {
  const r=after2(reward);
  if (sell) melt(r);
  assert(r.enter('3B'));
  if (bridge) move(r,1,bridge);
  if (fang) move(r,4,fang);
  assert(r.start());
  return structuredClone(r.hero);
}
function trial(spec, times=standard) {
  const f=B.fight(spec,B.enemy('elite'));
  for(const t of times) {
    f.advance(t);
    if (f.done) break;
    const ready=f.me.groups.filter(B.full).sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if (ready.length) assert(f.click(ready[0].id));
    if (f.done) break;
  }
  assert(f.done);
  const hammer=f.me.byId[2];
  return {win:f.win,hp:round(f.me.hp),end:round(f.t),cap:hammer.cap,
    releases:f.inputs.length,hammerTimes:f.events.filter(e=>!e.side&&e.type==='fire'&&e.uid===hammer.id)
      .map(e=>round(e.t)).join('/'),heal:round(f.me.ledger.heal)};
}
const A=[3,2], C=[4,3], fixed=[3,1];
const positional = [
  ['skip A', A,null,0], ['skip B', C,null,0], ['store A', A,null,8],
  ['melt A', A,null,8,true], ['fang alone',null,fixed,8],
  ['A + fang',A,fixed,8], ['B + fang',C,fixed,8], ['A + side',A,[1,1],8]
];
function compareBoards() {
  return positional.map(([name,...args])=>{
    const spec=prepare(...args);
    const outcomes=plans.map(plan=>trial(spec,plan));
    return {name, wins:outcomes.filter(b=>b.win).length,...trial(spec)};
  });
}
function available(bridge) {
  const base=prepare(bridge,null);
  const piece=base.items.find(p=>p.uid===4);
  const box=B.bottles[base.bottle];
  const counts={total:0, improved:0, same:0, lost:0, joined:0, joinWins:0};
  const target=trial(base);
  for(let x=1;x<=box.w;x++) for(let y=1;y<=box.h;y++){
    if (!B.fits({...piece,x,y},base.items,box)) continue;
    const spec=prepare(bridge,[x,y]);
    const b=trial(spec);
    counts.total++;
    if (b.cap>target.cap) {counts.joined++;counts.joinWins+=Number(b.win)}
    if (!b.win) counts.lost++;
    else if (b.hp>target.hp) counts.improved++;
    else {assert.equal(b.hp,target.hp);counts.same++}
  }
  assert.equal(counts.total,21);
  return counts;
}
const ordinary=comparePayout(1,12), elite=comparePayout(8,17);
assert.deepEqual([ordinary.better,ordinary.worse,elite.better],[216,4,120]);
console.log('Best melt vs pass for unordered triples:', {ordinary,elite});
const first=[0,3,7,4].map(shop);
assert.deepEqual(first.map(b=>b.cash),[17,16,19,16]);
assert.deepEqual(first.map(b=>b.hit),[false,false,true,false]);
assert.deepEqual(first.map(b=>b.unspent),[5,4,1,4]);
assert.deepEqual(first.map(b=>b.hp),[12.33,12.33,15.08,12.33]);
console.table(first);
const cash=[0,7,5,8].map(n=>{const r=after2(n);if(n)melt(r);return r.gold});
assert.deepEqual(cash,[34,36,36,35]);
console.log('After 2C [pass, melt 7, melt 5, melt 8]:',cash);
const boards=compareBoards();
console.table(boards);
assert.deepEqual(boards.map(r=>r.wins),[64,64,64,64,26,0,64,64]);
assert.deepEqual(boards.map(r=>r.hp),[2.64,2.64,2.64,2.64,.50,0,5.07,5.07]);
const spaces=[available(A),available(C)];
console.table(spaces);
assert.deepEqual(spaces.map(r=>[r.improved,r.same,r.lost,r.joined,r.joinWins]),
  [[3,9,9,8,0],[4,7,10,9,0]]);

// Exploratory follow-up. Compare only shared cells, with the old pieces fixed.
function pairedCells() {
  const [a,b]=[prepare(A,null),prepare(C,null)];
  const box=B.bottles[a.bottle], pairs=[];
  for(let x=1;x<=box.w;x++) for(let y=1;y<=box.h;y++){
    if (![a,b].every(base=>B.fits({...base.items.find(p=>p.uid===4),x,y},base.items,box))) continue;
    const result=[A,C].map(place=>{
      const spec=prepare(place,[x,y]);
      return plans.map(p=>trial(spec,p));
    });
    const [oldA,oldB]=result;
    const winCount=r=>r.filter(b=>b.win).length;
    pairs.push({x,y,A:winCount(oldA),B:winCount(oldB),
      different:oldA.filter((r,i)=>r.win!==oldB[i].win).length,
      hpDifferent:oldA.filter((r,i)=>r.hp!==oldB[i].hp).length});
  }
  return pairs;
}
const pairTable=pairedCells();
console.table(pairTable);
assert.equal(pairTable.length,20);
assert.deepEqual(pairTable.filter(p=>p.different||p.hpDifferent).map(p=>Object.values(p)),[
  [3,1,0,64,64,64], [4,4,64,0,64,64], [5,3,64,0,64,64]
]);

// After the risky deployment, can one preparatory move still copy either winning board?
function repair(id, destination, reference) {
  const r=after2(8);
  assert(r.enter('3B'));
  move(r,1,A);
  move(r,4,fixed);
  const gold=r.gold, hp=r.hero.hp;
  move(r,id,destination);
  assert.equal(r.gold,gold);
  assert.equal(r.hero.hp,hp);
  assert(r.start());
  assert.deepEqual(r.hero,reference);
  return plans.filter(p=>trial(r.hero,p).win).length;
}
const repairs=[repair(1,C,prepare(C,fixed)),repair(4,[1,1],prepare(A,[1,1]))];
assert.deepEqual(repairs,[64,64]);
console.log('Move blade or move fang after A + fang, before starting 3B:',repairs);
