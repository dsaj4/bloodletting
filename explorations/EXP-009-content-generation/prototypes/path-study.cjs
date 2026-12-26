'use strict';
const {B,assert,plans,standard,round,route,show,build,audit,brief,end,offered,count}=require('./path.cjs');
const {example,collect}=require('./path-batch.cjs');
const fs=require('node:fs'),path=require('node:path');
function card(c){
  const r=route(c),b=r.battles[2],f=route(c,plans[41]),snap=f.battles[2];
  assert.deepEqual(r.log.mark,[2,2]);
  assert.equal(round(r.battles[1].left+r.battles[1].restore),33.1);
  return {s:audit(c).score,g:r.shop?.wallet??null,left:r.shop?.left??null,mid:b.node,
    end:end(f),time:round(snap.t),hp:round(snap.left),
    shots:snap.events.filter(e=>e.type==='fire').map(e=>[e.side,round(e.t),e.hit,e.blocked,e.healed,round(e.enemy)])};
}
function page(){
  const rows={};
  for(const seed of [345,12059]){
    rows[seed]={};
    for(const n of [...offered(seed)[1],0]){
      const v=k=>example(k,n,seed);
      const row=rows[seed][n]={};
      for(const key of ['original','three','oldBase','recover'])row[key]=card(v(key));
      if(n)row.stay=card(v('stay'));
      for(const k of ['early','hunt'])for(const limit of [4,5,6]){
        const c=v(k);c.limit=limit;
        if(!n)c.dam=c.rush='blade';
        row[k+limit]=card(c);
      }
      assert.deepEqual(row.original.s,[64,64,0]);
      assert.deepEqual(row.three.s,[0,0,0]);
      // Directly passing leaves 35, one short of a sixth refinement.
      assert.deepEqual(row.oldBase.s,n?[64,56,64]:[57,56,64]);
      assert.equal(route(v('recover')).purchase,undefined);
    }
  }
  const a=rows[345];
  assert.deepEqual(a[8].early6.s,[59,59,0]);assert.deepEqual(a[8].early4.s,[64,64,0]);
  assert.deepEqual(a[11].early6.s,[64,64,0]);assert.deepEqual(a[11].hunt6.s,[0,0,0]);
  assert.deepEqual(a[8].hunt6.s,[64,64,64]);
  assert.equal(a[8].early6.time,8.433);assert.equal(a[8].early4.time,8.483);
  return rows;
}
function check(){
  const report=[];
  for(const [key,n,opt] of [['three',0,{}],['three',11,{}],['three',16,{}],['recover',8,{}],
    ['three',8,{first:9}],['three',8,{first:1}],['hunt',8,{}],['stay',8,{}]]){
    const c=example(key,n,64,opt);report.push([key,n,opt.first||1,audit(c).score,show(c)]);
  }
  const clocks=plans.map((_,i)=>i),histories=[];
  for(const first of [1,9])for(const n of [0,11,16]){
    const a=clocks.map(i=>{
      const c=example('three',n,64,{first,past:plans[i]});
      const r=route(c);
      return [r.shop?.hp,end(r)];
    });
    histories.push([first,n,count(a.map(x=>x[0])),count(a.map(x=>x[1]))]);
  }
  const shifts=[];
  for(const [k,n] of [['early',8],['hunt',8],['early',11],['hunt',11]])for(const limit of [4,5,6]){
    const c=example(k,n,345,{limit});
    shifts.push([k,n,limit,audit(c,true).score]);
  }
  const shops=[64,269,1129,1265,1328,2529,3738].map(seed=>{
    const c=build('recover',8,true,{seed}),r=route(c);
    return [seed,r.shop.shelves.length-1,r.shop.bought||0,audit(c).score];
  });
  console.log(JSON.stringify({report,histories,shifts,shops}));
}
function rivals(seed=12059,n=0,sale='now',path='elite',hurt=true){
const found=[],tried=[];
const tags={a:1,c:3,d:4,g:5};
const kinds=['','a','c','d','ac','ad','cd'];
if(n&&sale!=='now')kinds.push('g','ag','cg','dg');
function kit(s){return r=>{
 const x=(r.box.w+1)/2;let p={2:[x-1,s?1:r.box.h-1]};if(s)p[tags[s[0]]]=[x+1,1];if(s.length>1)p[tags[s[1]]]=[x-2,1];return p
}}
let seen=0;
for(let mode of ['normal','double','slow','wide'])for(const fight of kinds)for(const boss of (kinds.includes('g')?[...kinds.slice(0,4),'g']:kinds.slice(0,4)))for(let pay of [0,1]){
 const off=['a','c','d'].filter(j=>!(fight+boss).includes(j)).map(j=>tags[j]).join('');
 const o={first:1,history:"hold",past:plans[57],seed,n,sale,path,hurt,pay,off,heart:mode==='double'?1:mode==='slow'?2:0,box:mode==='wide'?1:0,dam:kit(fight),rush:kit(fight),boss:kit(boss),wait:true};
 let r=route(o);
 seen++;
 if(end(r)!=='zero')continue;
 const row=[mode,fight,boss,pay,off];tried.push(row);
 if([plans[63],plans[62],plans[60],plans[58]].some(t=>end(route(o,t))!=='zero'))continue;
 const v=audit(o);if(v.score[1]===64)found.push(row)
}
return {seen,tried:tried.length,found};
}
function search(){
  for(const [seed,n,sale] of [[12059,0,'now'],[12059,11,'now'],[12059,11,'hold'],
    [12059,9,'hold'],[12059,12,'hold'],[345,8,'hold']]){
    for(const path of ['elite','early']){
      const {seen,tried,found}=rivals(seed,n,sale,path);
      console.log(seed,n,sale,path,seen,tried,found.length);
    }
  }
}
function probe(){
  const rows=collect().filter(r=>r.mark===2&&r.hand.includes(8)&&r.hand.every(n=>n<=14));
  const results=rows.map(({seed})=>{
    const c=example('recover',8,seed),r=route(c);
    return [seed,r.shop.shelves.map(a=>a.indexOf(8)),audit(c).score];
  });
  const more=[];
  for(const k of ['original','three','hunt','early']){
    const n=k==='early'?11:8;
    const outcomes=[];
    for(const t of plans){
      const c=example(k,n,345,{past:t});
      const r=route(c);
      const score=end(r)==='3B'?'3B':audit(c).score.join('/');
      outcomes.push(score);
    }
    more.push([k,n,count(outcomes)]);
  }
  console.log(JSON.stringify({results,more}));
}
function main(){
  if(process.argv.includes('--probe'))return probe();
  if(process.argv.includes('--search'))return search();
  if(!process.argv.includes('--page'))check();
  const rows=page(),target=path.join(__dirname,'path-data.js');
  const js="// Generated by path-study.cjs --write from first-playable.\nconst replay="+JSON.stringify(rows)+";\n";
  if(process.argv.includes('--write'))fs.writeFileSync(target,js,'utf8');
  else assert.equal(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n'),js);
  console.log('Checked',Object.values(rows).flatMap(x=>Object.values(x)).reduce((a,r)=>a+Object.keys(r).length,0),'cells.');
}
if(require.main===module)main();
module.exports={check,search,page,rivals};
