'use strict';
// T-049. No run starts at the reward. Every route is replayed from 1A.
const {B,assert,decision,original,trial,plans,brief,end,round,summary,sample,groups,offered,triplet,normal,elite,baseline,matrix,count,standard}=require('./offer.cjs');
const fs=require('node:fs'),path=require('node:path');
const fee=n=>n?B.cards[n].price/2:B.config.pass;
const options=[8,11,16,0],both=(fn)=>[false,true].map(fn);
const lessons={
  push:{},safe:{x:0},sell:{sell:true},reuse:{x:0,off:'',before:'shield',boss:'sword',sell:true},
  detour:{road:7,x:0,off:'14',before:'shield',sell:true}
};
function exercise(){
  const sheet={};
  for(const [k,opt] of Object.entries(lessons)){
    sheet[k]=both(h=>Object.fromEntries(options.map(n=>{
      const o=decision(n,h,opt),r=trial(o);
      assert.deepEqual(r.log['3B'],[8,11,16]);
      assert.equal(round(r.battles[1].left+r.battles[1].restore),h?35.533:46.833);
      const result={score:sample(o),gold:r.log.wallet,stage:end(r),
        fights:brief(r).slice(2).map(f=>f.slice(0,4))};
      return [n,result];
    })));
  }
  for(const [n,w] of [[8,[[64,56],[60,55]]],[11,[[64,0],[60,0]]],[16,[[64,64],[0,0]]],[0,[[60,0],[0,0]]]]){
    assert.deepEqual(sheet.push.map(a=>a[n].score),w);
  }
  for(const n of options)for(let i=0;i<2;i++){
    assert.deepEqual(sheet.reuse[i][n].score,[64,56]);
    assert.deepEqual(sheet.detour[i][n].score,[64,64]);
  }
  return sheet;
}
function controls(){
  const logs=[];
  for(const [n,args] of [[16,{before:'park'}],[16,{before:'shield',off:'14',boss:'solo'}],
    [16,{start:'attack'}],[0,{start:'attack'}],[8,{rest:true}],[16,{rest:true}],[8,{cross:true}],
    [16,{cross:true}],[8,{before:'link'}],[11,{late:10}],[8,{road:7,x:0,before:'bonus',sell:true,off:'14'}],
    [16,{road:7,x:0,before:'shield',off:'1'}],[0,{road:7,x:0,before:'shield',off:'1'}],
    [0,{road:7,x:0,before:'shield',off:'',boss:'sword'}]]){
    logs.push([n,args,...both(h=>sample(decision(n,h,args),args.cross))]);
  }
  for(const times of plans){
    const [a,b]=['ghost','old'].map(h=>trial({...original(12,h),times}));
    assert.deepEqual(brief(a),brief(b));
    const shots=r=>r.battles.slice(2).map(b=>b.events.filter(e=>e.type==='fire'));
    assert.deepEqual(shots(a),shots(b));
    assert(!shots(a).flat().some(e=>!e.side&&e.uid===a.acquired['3B']));
  }
  return logs;
}
// Exploratory follow-up after checking the same-clock totals. Fix the rule before
// crossing the pre- and post-reward schedules. Do not choose using the later clock.
function ordinary(){
  const stats={};
  for(const setup of ['first','join','base']){
    const rows=plans.map(early=>{
      const one=(n,times)=>{
        const o=decision(n);
        o.kits['3B']=setup;
        return trial({...o,times,clocks:{'1A':standard,'3B':early}});
      };
      const probe=one(8,early),hp=probe.log['5A']?.hp;
      if(hp===undefined){assert.equal(end(probe),'3B');return null}
      assert.equal(hp,round(probe.battles[1].left+probe.battles[1].restore));
      const pick=hp>=46?16:8;
      const a=end(probe),b=end(one(16,early));
      return {hp,pick,a,b,smart:pick===8?a:b};
    }).filter(Boolean);
    const blood=rows.map(x=>x.hp);
    stats[setup]=[rows.length,Math.min(...blood),Math.max(...blood),count(rows.map(x=>x.pick)),
      ...['a','b','smart'].map(k=>count(rows.map(x=>x[k])))];
  }
  const outcomes={fang:[],seal:[],byHP:[],fit:[]},low=[],rows=[];
  for(const early of plans){
    const opts=[8,16].map(n=>{
      const o=decision(n);
      o.kits['3B']='base';o.clocks['3B']=early;
      return o;
    });
    const prev=trial(opts[0]).battles[1];
    const hp=round(prev.left+prev.restore);
    const shown=Number(prev.left.toFixed(1))+Number(prev.restore.toFixed(1));
    assert.equal(shown>=46,hp>=46);
    const which=shown>=46?1:0;
    const [a,b]=opts.map(matrix);
    const score=v=>[v.filter(x=>x==='zero'||x==='win').length,v.filter(x=>x==='zero').length];
    const sa=score(a),sb=score(b);
    // Hindsight ceiling among these two picks. Respect wins first, then compare shots.
    const fit=sb[0]>sa[0]||(sb[0]===sa[0]&&sb[1]>sa[1])?1:0;
    rows.push([hp,fit,sb[0]]);
    outcomes.fit.push(...(fit?b:a));
    outcomes.fang.push(...a);outcomes.seal.push(...b);outcomes.byHP.push(...(which?b:a));
    if(!which)low.push(hp);
  }
  const fitted=rows.filter(a=>a[1]).map(a=>a[0]);
  return {stats,under46:low.length,fitCount:fitted.length,minFitted:Math.min(...fitted),
    paired:Object.fromEntries(Object.entries(outcomes).map(([k,v])=>[k,count(v)]))};
}
function combinations(pool){
  const a=[];
  for(const x of pool)for(const y of pool)for(const z of pool)if(x<y&&y<z)a.push([x,y,z]);
  return a;
}
function payoffs(hands){
  const costs=hands.map(row=>Math.max(...row.map(fee))-fee(0));
  return {total:hands.length,worse:costs.filter(x=>x<0).length,tied:costs.filter(x=>x===0).length,
    better:costs.filter(x=>x>0).length};
}
function offers(){
  const hands=combinations(elite);
  const data={},reference={};
  for(const n of elite){
    const os=both(h=>decision(n,h,{seed:groups.seedFor[n]}));
    data[n]=os.map(o=>sample(o));
    reference[n]=os.map(o=>summary(o));
  }
  // 120 actual offers x 3 picks x 2 histories. Recheck the transfer at the standard clock.
  for(const row of hands)for(const n of row)both((h,i)=>{
    const seed=groups.groups.get(triplet(row)),o=decision(n,h,{seed});
    const r=trial(o);
    assert.equal(triplet(r.log['3B']),triplet(row));
    assert.equal(r.log.wallet,42);
    assert.deepEqual(summary(o),reference[n][i]);
  });
  // The projection below compares only the optional objective with one prescribed follow-up.
  function label(row){
    const best=both((_,i)=>Math.max(...row.map(n=>data[n][i][1])));
    const bothBest=row.some(n=>best.every((v,i)=>data[n][i][1]===v));
    const regret=best[0]+best[1]-Math.max(...row.map(n=>data[n][0][1]+data[n][1][1]));
    return {any:best[0]>0||best[1]>0,high:best[0]>0,low:best[1]>0,flip:!bothBest,regret};
  }
  const summarize=xs=>{
    const a=xs.map(label),k=s=>a.filter(b=>b[s]).length;
    return {count:xs.length,distinct:new Set(xs.map(triplet)).size,none:xs.length-k('any'),
      high:k('high'),low:k('low'),flip:k('flip'),benefit:a.reduce((s,r)=>s+r.regret,0)};
  };
  const read=[];
  for(let seed=0;seed<4096;seed++){
    const [a,b]=offered(seed);
    if(a.includes(9))read.push(b);
  }
  const ix=hands.map((_,i)=>i);
  const split=ix.filter(i=>label(hands[i]).flip),empty=ix.filter(i=>!label(hands[i]).any);
  const alike=ix.filter(i=>hands[i].includes(9)&&hands[i].includes(12));
  assert.deepEqual(data[9],data[12]);
  const seed=groups.groups.get('9/11/12');
  both(h=>assert.deepEqual(matrix(decision(9,h,{seed})),matrix(decision(12,h,{seed}))));
  assert.equal(alike.length,8);
  assert.equal(split.length,8);assert.equal(empty.length,10);
  const prices=t=>t.map(fee).sort(),exposure=xs=>xs.flat().sort((a,b)=>a-b);
  function move(from,what){
    const xs=structuredClone(hands),pairs=[],history=[summarize(xs)];
    for(const [index,i] of from.entries()){
      const j=empty[index],a=xs[i],b=xs[j];
      const ia=a.indexOf(what),ib=b.findIndex(n=>fee(n)===fee(what)&&!a.includes(n));
      assert(ia>=0&&ib>=0&&!b.includes(what));
      [a[ia],b[ib]]=[b[ib],a[ia]];
      assert.equal(new Set(a).size,3);assert.equal(new Set(b).size,3);
      assert.deepEqual(prices(a),prices(hands[i]));assert.deepEqual(prices(b),prices(hands[j]));
      assert.deepEqual(exposure(xs),exposure(hands));
      pairs.push([hands[i],hands[j],a,b]);
      history.push(summarize(xs));
    }
    return {history:history.filter((_,i)=>i%4===0),series:history,pairs};
  }
  const apart=move(split,8),together=move(alike,9);
  assert.deepEqual(apart.history.map(a=>a.flip),[8,4,0]);
  assert.deepEqual(together.history.map(a=>a.flip),[8,8,8]);
  for(const {history} of [apart,together]){
    assert.deepEqual(history.map(a=>a.distinct),[120,112,104]);
    assert.deepEqual(history.map(a=>a.none),[10,6,2]);
  }
  return {costs:[normal,elite].map(p=>payoffs(combinations(p))),data,
    last:Math.max(...groups.groups.values()),read:summarize(read),exact:read.filter(t=>triplet(t)==='8/11/16').length,
    apart,together};
}
function main(){
  if(process.argv.includes('--ordinary')){
    const report=ordinary();
    console.log('ordinary',JSON.stringify(report));
    assert.deepEqual([report.paired.fang.zero,report.paired.byHP.zero,report.paired.fit.zero],[3584,3592,3656]);
    return;
  }
  const {apart,together,...batch}=offers();
  const distribution=[apart.series,together.series];
  if(!process.argv.includes('--only-page')){
    console.log('offers',JSON.stringify({...batch,apart:{history:apart.history,pairs:apart.pairs},
      together:{history:together.history,pairs:together.pairs}}));
    console.log('original',JSON.stringify(baseline()));
    console.log('controls',JSON.stringify(controls()));
    if(process.argv.includes('--only-study'))return;
  }
  const target=path.join(__dirname,'offer-data.js'),sheet=exercise();
  const data="// Generated by offer-check.cjs --write from the local first playable.\n"+
    "const distribution="+JSON.stringify(distribution)+";\nconst results="+JSON.stringify(sheet)+";\n";
  if(process.argv.includes('--write'))fs.writeFileSync(target,data,'utf8');
  else assert.equal(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n'),data);
  console.log('Checked 40 cells of 64 runs, 40 standard-clock traces and 18 offer schedules.');
}
if(require.main===module)main();
module.exports={lessons,exercise,offers,controls,ordinary};
