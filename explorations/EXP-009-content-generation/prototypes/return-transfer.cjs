'use strict';
const I=require('./return.cjs');
const {B,assert,all,plans,fresh,journey,battle,hook,shots,round,tick,end,count,n,compare}=I;
const short=all[32],rich=all[25];
assert.equal(short.join(''),'1B2C3C4B5B6B7A8A');
assert.equal(rich.join(''),'1B2C3B4A5A6A7A8A');
const setting=(k,seed=71001)=>({kit:'pair',rest:k===short?'heal':'forge',seed});
function attempt(k,ts,o={},seed=71001){
  return journey(k,{...setting(k,seed),...o},ts);
}
// Add a single inspection only AFTER seeing one's own refill. If the fight
// ends first, or that release was handled by the baseline, no change is made.
function extra(k,ts,r,which,d){
  const b=battle(r,'boss');
  if(!b)return r;
  const ready=b.events.filter(e=>e.type==='ready'&&!e.side)[which-1];
  if(!ready)return r;
  const t=(Math.ceil(ready.t*B.HZ-1e-8)+d)/B.HZ;
  const last=b.inputs[which-1];
  if((last&&last.t<=t+1e-9)||b.t<t-1e-9)return r;
  const clocks={'8A':[...new Set([...ts,t])].sort((a,b)=>a-b)};
  return attempt(k,ts,{clocks},r.seed);
}
function variants(k,seed,ts){
  const base=attempt(k,ts,{},seed);
  const shield=attempt(k,ts,{poses:{'8A':'three'}},seed);
  const change=attempt(k,ts,{rest:k===short?'forge':'heal'},seed);
  const altShield=attempt(k,ts,{rest:k===short?'forge':'heal',poses:{'8A':'three'}},seed);
  assert.deepEqual(battle(base,'boss')?.start,battle(shield,'boss')?.start);
  const first=attempt(k,ts,k===short?{firstRest:'heal'}:{late:'blade'},seed);
  return {base,shield,change,altShield,first};
}
function series(k,seed,times){
  const cases=times.map(t=>variants(k,seed,t));
  const score=Object.fromEntries(Object.keys(cases[0]).map(name=>[name,count(cases.map(o=>end(o[name])))]));
  const boss=cases.map(a=>battle(a.base,'boss')).filter(Boolean);
  const report={score,reach:boss.length,hooks:count(boss.map(b=>hook(b).kind))};
  if(k===short&&seed===71001){
    const press={};
    for(let i=1;i<=3;i++)for(let d of [0,12,30]){
      press[i+'+'+d]=compare(cases.map(a=>end(a.base)),cases.map((o,j)=>end(extra(k,times[j],o.base,i,d))));
    }
    report.press=press;
    const f=boss.filter(b=>!b.win);
    report.failed=f.length;
    report.ready=f.filter(b=>b.events.filter(e=>!e.side&&e.type==='ready').length>=3).length;
    report.both=f.filter(b=>hook(b).kind==='other').length;
  }
  return report;
}
function cross(){
  // Same final choice on a different set of clocks at 8A.
  const other=fresh(),res={};
  for(const k of [short,rich]){
    const sample=plans.map((t,i)=>{
      const clocks={'8A':other[(i*23+5)%64]};
      const a=attempt(k,t,{clocks}),b=attempt(k,t,{clocks,poses:{'8A':'three'}});
      return [end(a),end(b)];
    });
    res[k===short?'short':'rich']=count(sample.map(a=>a.join('/')));
  }
  return res;
}
function inspect(){
  const ts=plans[35],a=attempt(short,ts),b=battle(a,'boss'),v=battle(a,'rush');
  const snap=(b,k,uid)=>{
    const f=B.fight(b.spec,B.enemy(b.foe));
    for(const inp of b.inputs)if(tick(inp.t)<k){f.advance(inp.t);assert(f.click(inp.uid))}
    f.advance((k-1)/B.HZ);
    assert(B.full(f.foe.byId[uid]));
    const before=[round(f.me.hp+f.me.shield),round(f.foe.hp)];
    f.advance(k/B.HZ);
    assert(f.events.some(e=>e.uid===uid&&e.side&&e.type==='fire'&&tick(e.t)===k));
    return [before,round(f.me.hp),round(f.foe.hp)];
  };
  const at5=snap(v,951,2),at8=snap(b,1442,1);
  assert.equal(at5[0][1],20);assert.equal(at5[2],19.98);
  assert.equal(at8[0][0],5.02);assert.equal(at8[1],0);
  const once=extra(short,ts,a,3,12);
  const low=attempt(rich,ts,{poses:{'8A':'three'}});
  return {at5,at8,first:shots(v),last:shots(b),timely:shots(battle(once,'boss')),low:shots(battle(low,'boss')),
    ready:b.events.filter(e=>e.type==='ready'&&!e.side).map(e=>tick(e.t))};
}
if(require.main===module){
  console.log(JSON.stringify(inspect()));
  for(const t of [plans,fresh()])for(const k of [short,rich])for(const seed of [71001,71000]){
    console.log([k===short?'short':'rich',seed,t===plans?'old':'new',JSON.stringify(series(k,seed,t))].join(' '));
  }
  console.log(JSON.stringify(cross()));
}
module.exports={short,rich,setting,attempt,extra,variants,series,cross,inspect};
