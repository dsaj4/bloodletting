'use strict';
// T-053. Post-hoc control: do the same thing on both routes, even when
// both examples made a change in equipment look reasonable.
const {all,plans,fresh,journey,assert,B,battle,end,n,count,round}=require('./return.cjs');
function control(seed,times,temple='dual'){
  const stop=[],cases=[];
  for(const p of all)for(const t of times){
    const opts={kit:'pair',seed,rest:'heal',temple};
    const a=journey(p,opts,t),b=battle(a,'boss');
    if(!b){stop.push(end(a));continue}
    const shield=journey(p,{...opts,poses:{'8A':'three'}},t),v=battle(shield,'boss');
    assert.deepEqual(a.receipts,shield.receipts);
    assert.equal(b.start,v.start);
    const g=B.build(b.spec),h=B.build(v.spec);
    const hit=B.effects(g,g.byId[1]).hit;
    assert.equal(hit,B.effects(h,h.byId[1]).hit);
    const blade=end(a),three=end(shield);
    // The threshold uses the original boss's starting life and 8 seconds
    // of uninterrupted loss for a two-part double-heart setup. Never
    // infer damage from fight events. Don't apply this to the other heart.
    cases.push({blade,three,hit,choose:temple==='dual'&&hit>=25?blade:three,
      dt:round(v.t-b.t),dhp:round(b.left-v.left),taps:v.inputs.length-b.inputs.length});
  }
  const by=k=>count(cases.map(x=>x[k]));
  const both=cases.filter(x=>x.three!=='8A'&&x.blade!=='8A');
  const cmp=(rows,key)=>[n(rows,x=>x[key]>0),n(rows,x=>x[key]===0),n(rows,x=>x[key]<0)];
  return {seed,temple,stopped:count(stop),reach:cases.length,blade:by('blade'),three:by('three'),
    paired:count(cases.map(v=>v.blade+'/'+v.three)),byDamage:count(cases.map(v=>v.hit+'/'+v.blade)),
    both:both.length,bladeFaster:cmp(both,'dt'),bladeMore:cmp(both,'dhp'),bladeFewerTaps:cmp(both,'taps'),
    rule:temple==='dual'?by('choose'):null};
}
function swapControl(seed){
  const rows=[];
  for(const p of all)for(const t of plans){
    const opts={kit:'pair',seed,rest:'heal',poses:{'8A':'three'}};
    const a=journey(p,opts,t),b=journey(p,{...opts,swap:true},t);
    rows.push({a:end(a),b:end(b),chain:p[4]+p[5],rush:b.battles.filter(f=>f.foe==='rush').length});
  }
  const changes=r=>count(r.map(x=>(x.a==='win'?'W':'L')+(x.b==='win'?'W':'L')));
  assert(!rows.some(x=>x.a==='zero'||x.b==='zero'));
  return {seed,changed:changes(rows),stops:count(rows.map(x=>x.b)),
    byLine:Object.fromEntries([...new Set(rows.map(x=>x.chain))].map(k=>[k,changes(rows.filter(x=>x.chain===k))])),
    twice:n(rows,x=>x.rush===2)};
}
if(require.main===module&&process.argv.includes('--swap')){
  for(const seed of [71001,71000])console.log(JSON.stringify(swapControl(seed)));
}else if(require.main===module){
  for(const seed of [71001,71000,71002,71003]){
    console.log(JSON.stringify(control(seed,seed<=71001?plans:fresh())));
  }
  console.log(JSON.stringify(control(71001,plans,'improve')));
}
module.exports={control,swapControl};
