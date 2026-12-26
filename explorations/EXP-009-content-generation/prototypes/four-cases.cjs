'use strict';
const C=require('./four-camp.cjs');
const {B,assert,trip,prize,late,score,clocks,round,shot,tick,low,post}=C;
const fs=require('node:fs'),path=require('node:path');
const table={};
const H=B.HZ;
function trim(r){
  const v=score(r);
  return {win:v.win,at:v.loss,dam:v.dam,atDam:v.atDam,seconds:v.dtime,camp:v.camp&&round(v.camp),start:v.start,left:v.left,
    taps:v.taps,gold:v.gold,boss:v.atBoss};
}
const both=(i,opt)=>['heal','forge'].map(rest=>trim(trip(i,{...opt,rest})));
function barrier(i){
  const r=trip(i,{dam:late}),b=r.battles[2];
  const first=b.inputs[0].t,ready=b.events.find(e=>e.type==='ready'&&!e.side&&e.t>first).t;
  const keys=clocks(i)['6B'].filter(t=>t>=ready-1e-8&&t<=18.6);
  const choice=keys.map(at=>{
    const opt={dam:{id:'all',fn:(f,g,used)=>!used||f.inputs.length===1&&f.t>=at-1e-8||f.inputs.length>1&&f.foe.shield<=0?g:false}};
    const a=trip(i,{...opt,rest:'heal'}),d=a.battles[2];
    const duel=B.fight(b.spec,B.enemy('elite'));
    duel.advance(first);assert(duel.click(1));duel.advance(at);
    const vessel=duel.foe.byId[4];
    assert.equal(tick(at),tick(d.inputs[1].t));assert(B.full(duel.me.byId[1]));
    const result=[trim(a),trim(trip(i,{...opt,rest:'forge'}))];
    return {at:tick(at),shield:duel.foe.shield,fill:+vessel.v.toFixed(1),block:d.me.absorbed,hit:shot(d)[1].blocked,result};
  });
  const plain=trip(i),alt={shop:both(i,{shop:true}),paid:both(i,{shop:true,pay:7}),skip:both(i,{}),
    late:both(i,{dam:late}),spread:both(i,{dam:late,boss:'guard'}),whenLow:both(i,low),post:both(i,post)};
  for(const [n,t] of [['skip',plain.battles[2].inputs[1].t],['late',b.inputs[1].t]]){
    const entry=choice.find(v=>v.at===tick(t));assert.deepEqual(entry.result,alt[n]);
  }
  return {i,first:tick(first),choice,spec:b.spec,alt,loot:r.offers[1][1]};
}
function pick(i){
  const a={};
  for(const n of [8,9,11]){
    a[n]=['heal','forge'].map(rest=>{
      const r=trip(i,{...prize(n,'shield',false,true),rest}),b=r.report;
      assert.equal(r.offers[1][2],n);
      const j=trim(r);
      const at=b.inputs.map(x=>tick(x.t));
      const f=B.fight(b.spec,B.enemy('boss'));
      for(const k of at){f.advance(k/H);assert(f.click(1))}
      f.advance(60);assert.equal(round(f.me.hp),j.left);
      return {...j,spec:b.spec,at};
    });
  }
  return a;
}
const data={cases:[3278,3824].map(barrier),cards:pick(3369)};
assert.equal(data.cases[0].alt.late[1].left,7.21);assert(!data.cases[0].alt.skip[1].win);
assert(!data.cases[1].alt.late[1].win&&data.cases[1].alt.whenLow[1].win);
const cut=[];
for(const k of [1364,1365]){
  const probe=data.cards[8].map(({spec})=>{
    const f=B.fight(spec,B.enemy('boss'));
    f.advance(8);assert(f.click(1));f.advance(k/H);assert(f.click(1));f.advance(60);
    return round(f.me.hp);
  });
  assert.equal(probe[0],39);assert.equal(probe[1]>probe[0],k===1364);cut.push(probe);
}
const js="'use strict';\n// Generated with four-cases.cjs --write\nconst FOUR="+JSON.stringify(data)+';\n';
const f=path.join(__dirname,'four-data.js');
if(process.argv.includes('--write'))fs.writeFileSync(f,js);
assert.equal(fs.readFileSync(f,'utf8').replaceAll('\r\n','\n'),js);
console.log(JSON.stringify({cases:data.cases.map(v=>[v.i,v.choice.length,v.alt.whenLow[1]]),cut}));
