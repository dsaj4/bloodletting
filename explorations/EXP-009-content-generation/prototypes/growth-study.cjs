'use strict';
const fs=require('node:fs'),path=require('node:path');
const {B,assert,run,many,results,score,clock,brief,plans,round,focus,windowAt,shots,end}=require('./growth.cjs');
const six={hammer:6},split={hammer:4,blade:2};
function transfer(){
  const byHP={},rows=[],stats={};
  for(const [i,past] of plans.entries()){
    const before=run({past});
    if(!before.battles[2]){assert.equal(end(before),'3B');continue}
    const hp=before.battles[2].start;
    const a=many({...six,past}),b=many({...split,past});
    const acc=byHP[hp]??=[0,0,0];
    acc[0]++;acc[1]+=score(a)[0];acc[2]+=score(b)[0];
    rows.push([i,score(a),score(b)]);
  }
  for(const [key,o] of Object.entries({original:{},otherEnemy:{enemy:'6B'},keepFang:{boss:'fang'},
    newMark:{seed:1265},extraInput:{policy:30}})){
    stats[key]=[six,split].map(p=>results(many({...p,...o})));
  }
  // A second, independent pairing of the later clock to test the boss swap.
  stats.offset=[six,split].map(p=>results(many(p,true)));
  return {reached:rows.length,byHP,stats};
}
function cells(){
  const base=run(),spec=base.battles[2].spec;
  const data={};
  for(let h=0;h<=6;h++)for(let s=0;s<=6-h;s++){
    const o={hammer:h,blade:s},runs=many(o),r=runs[focus];
    assert.equal(r.log.wallet,38);assert.equal(r.log.walletAfter,38-6*(h+s));
    const b=r.battles[2];
    assert.equal(b.spec.items.find(p=>p.uid===2).hit||0,h);
    assert.equal(b.spec.items.find(p=>p.uid===1).hit||0,s);
    const sum=score(runs);
    if(r.battles[3])assert.equal(shots(r.battles[3]).find(x=>x[1]===0)?.[3],20+h+s);
    const keep=many({...o,boss:'fang'});
    for(const [i,k] of keep.entries()){
      assert.deepEqual(shots(k.battles[2]),shots(runs[i].battles[2]));
    }
    data[h+'-'+s]={s:sum,a:runs.filter(x=>x.battles[2].win).length,play:clock(r),
      keep:{s:score(keep),play:clock(keep[focus])}};
  }
  for(const [k,w] of [['4-2',64],['5-1',63],['6-0',59]])assert.deepEqual(data[k].s,[w,w]);
  assert.deepEqual(data['4-2'].keep.s,[0,0]);
  assert.deepEqual(data['6-0'].keep.s,[59,0]);
  const bounds={};
  for(const n of [4,5,6]){
    bounds[n]=[];
    for(let t=600;t<=660;t++)bounds[n].push(windowAt(n,t).n);
  }
  return {spec,data,bounds};
}
// Follow-up tests after the initial grid. Do not assume that selling two items is necessary.
function audit(){
  const saved={},bossDelta={},sixDelta={},facts={};
  let pairs=0;
  for(const boss of ['blade','fang']){
    for(let hammer=0;hammer<=5;hammer++)for(let blade=0;blade<=5-hammer;blade++){
      const o={hammer,blade,boss},sold=many(o),unsold=many({...o,off:''});
      for(const [i,r] of unsold.entries()){
        assert.equal(r.log.wallet,30);
        assert.equal(r.log.walletAfter,30-6*(hammer+blade));
        assert.deepEqual(clock(r),clock(sold[i]));
        assert.deepEqual(brief(r),brief(sold[i]));pairs++;
      }
      if(hammer>=4)saved[boss+hammer+blade]=score(unsold);
    }
  }
  function sameEnd(x,y){
    let n=0;
    for(const [i,a] of x.entries()){
      const b=y[i];
      assert.equal(end(a),end(b));
      if(!a.report.win)continue;
      assert.equal(a.battles[3].t,b.battles[3].t);
      assert.equal(a.battles[3].left,b.battles[3].left);
      n++;
    }
    return n;
  }
  const four=many({off:'',hammer:4,blade:1}),five=many({off:'',hammer:5}),all=many(six),both=many(split);
  facts.same41=sameEnd(four,both);
  facts.same50=sameEnd(five,many({hammer:5,blade:1}));
  const fast=many({...six,boss:'fang'}),flex=many({off:'',hammer:5,boss:'fang'});
  const plus=(dict,v)=>dict[v]=(dict[v]||0)+1;
  for(const [i,r] of all.entries()){
    if(!r.report.win)continue;
    const x=r.battles[2],y=both[i].battles[2];
    const final=b=>b.events.filter(e=>e.type==='fire'&&!e.side).at(-1);
    assert.equal(final(x).t,final(y).t);
    assert.equal(round(final(y).damage-final(x).damage),2);
    assert.equal(final(y).healed-final(x).healed,1);
    assert.equal(round(y.left-x.left),1);
    plus(sixDelta,round(both[i].battles[3].left-r.battles[3].left));
    const a=fast[i].battles[3],b=flex[i].battles[3];
    assert(a.win&&b.win);
    assert.equal(round(b.t-a.t),1);
    plus(bossDelta,round(a.left-b.left));
  }
  const b=five[49].battles[2],f=B.fight(b.spec,B.enemy('rush'));
  f.advance(650/B.HZ);assert(f.click(2));
  const snap=()=>[round(f.foe.hp),f.foe.hp.toFixed(1),f.events.some(e=>e.side&&e.type==='fire'&&e.uid===2)];
  const before=snap();f.advance(651/B.HZ);
  facts.hud=[before,snap()];
  assert.deepEqual(facts.hud,[[20,'20.0',false],[19.98,'20.0',true]]);
  facts.pairs=pairs;
  facts.noSell=saved;
  facts.bossFang6vs5=bossDelta;
  facts.bossBlade42vs6=sixDelta;
  facts.risk50=clock(five[49]);
  const pace=many({off:'',hammer:4});
  facts.bossTimes=[pace,four].map(list=>{
    const t=list.map(r=>r.battles[3].t);
    return [Math.min(...t),Math.max(...t),round(t.reduce((a,b)=>a+b)/t.length)];
  });
  return facts;
}
function main(){
  if(process.argv.includes('--blood'))return console.log(JSON.stringify(bloodCheck()));
  if(process.argv.includes('--audit'))return console.log(JSON.stringify(audit()));
  if(process.argv.includes('--transfer'))return console.log(JSON.stringify(transfer()));
  const bundle=cells();
  const js='// Generated from the local first playable by growth-study.cjs --write\nconst history51='+JSON.stringify(bundle)+';\n';
  const target=path.join(__dirname,'growth-data.js');
  if(process.argv.includes('--write'))fs.writeFileSync(target,js,'utf8');
  else assert.equal(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n'),js);
  console.log('Checked 28 investments x 64 schedules and 183 timing boundaries.');
  console.log(JSON.stringify(Object.fromEntries(Object.entries(bundle.data).map(([k,r])=>[k,[r.a,...r.s,r.play.finish,...r.keep.s]]))));
}
// Predict which of five missed releases can survive until a late input.
// At those inputs the two blades have dealt 4 x 5 and the first hammer restored 10.
function bloodCheck(){
  const late=many(six).flatMap((r,i)=>{
    if(r.report.win)return [];
    const c=clock(r),at=plans[i].find(t=>Math.round(t*B.HZ)>=c.ready[1]);
    assert.equal(c.actions.filter(a=>a[1]===1).length,4);
    assert.equal(c.actions[1][4],10);
    return [[i+1,c.ready[1],c.stop,Math.round(at*B.HZ),round(2.4*at+10)]];
  });
  const histories={},stats=[];
  for(const [i,past] of plans.entries()){
    const hp=run({seed:1265,past}).battles[2]?.start;
    if(hp)(histories[hp]??=[]).push(i+1);
  }
  for(const [hp,indices] of Object.entries(histories)){
    const opt={seed:1265,past:plans[indices[0]-1]};
    const a=many({...opt,...six}),b=many({...opt,...split});
    const failed=a.flatMap((r,i)=>r.report.win?[]:[i+1]);
    assert.deepEqual(failed,late.filter(v=>Number(hp)<=v[4]).map(v=>v[0]));
    assert.equal(score(b)[0],64);
    stats.push({hp:Number(hp),histories:indices.length,example:indices[0],six:score(a),split:score(b),failed});
  }
  return {late,stats};
}
if(require.main===module)main();
module.exports={transfer,cells};
