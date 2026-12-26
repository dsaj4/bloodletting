'use strict';
// Study and local exercise snapshots. No state changes to the installed prototype.
const {B,assert,plans,standard,count,run,paths,familiar,state,round,cover}=require('./replay.cjs');
const {result,match}=require('./replay-fight.js');
const fs=require('node:fs'),pathlib=require('node:path');
const pathFor=s=>{const p=paths.find(a=>a.join('')===s);assert(p);return p};
const roads=[familiar,pathFor('1A2B3C4B5B6C7A8A'),pathFor('1A2A3A4A5B6C7A8A'),pathFor('1A2A3B4A5B6C7A8A')];
const damPath=pathFor('1A2A3A4A5B6B7A8A');
function buy(r){while(r.can(6))assert(r.refine(2,'hit'))}
function plan(i,n){
  return {first:n,path:roads[i],heart:i===1?1:0,shop:buy,
    kits:{'5B':i===1&&n?'first':'base','8A':n?'first':'base'}};
}
function shift(key){
  if(!key||key==='now')return;
  return q=>{
    if(key.startsWith('+')){q.hp+=+key;q.max+=+key}
    else Object.assign(q.items[+key[0]-1],{x:+key[1],y:+key[2]});
    B.build(q);
  };
}
const defend=(v,p)=>({path:damPath,variants:{'6B':shift(v)},first:[0,2,8,4,0,0][p],
  kits:{'6B':p>0&&p<4?'first':'base'},policies:{'6B':p===4?'clear':'ready'},
  shop:r=>{if(p===5)assert(r.refine(2,'hit'))}});
function sample(o,key,times=standard){
  const r=run({...o,times}),b=r.battles.find(b=>b.node===key);
  assert(b,key);assert.deepEqual(r.log['1A'],[4,2,8]);
  const q=B.enemy(B.nodes[key].type);
  if(o.variants?.[key])o.variants[key](q);
  const policy=o.policies?.[key]||'ready',f=match(b.spec,q,times,policy);
  assert.deepEqual(f.inputs,b.inputs);assert.equal(f.win,b.win);assert.equal(round(f.me.hp),round(b.left));
  return {q,hero:b.spec,policy,route:r.path.slice(0,r.path.indexOf(key)+1),cash:r.receipts.find(x=>x.id===key).gold,
    previous:r.battles.slice(0,r.battles.indexOf(b)).map(x=>[x.node,round(x.left)]),
    expected:result(f),end:state(r)};
}
function samples(){
  const data={};
  for(const i of [0,1,2,3])for(const n of [0,4,2,8])data['b'+i+n]=sample(plan(i,n),'8A');
  for(const v of ['now','641','+6'])for(let p=0;p<6;p++)data['d'+v+p]=sample(defend(v,p),'6B');
  return data;
}
const mask=rows=>rows.map(x=>x.win?x.shots?'W':'S':'x').join('');
function suite(o){
  const runs=plans.map(times=>run({...o,times}));
  return {rows:runs.map(r=>r.report.node==='8A'?result(r.game):{win:false}),ends:count(runs.map(state))};
}
function compare(){
  for(const [i,n] of [[0,0],[1,4],[1,8],[1,2],[2,0],[3,0],[3,4]]){
    const a=plan(i,n);
    const values=[null,'+6','115','342'].map(v=>count([...mask(suite({...a,variants:{'8A':shift(v)}}).rows)]));
    console.log('boss',i,n,JSON.stringify(values));
    if(i===1&&n===4||i===3&&n===0)assert.equal(values[0].S,64);
  }
  for(const v of ['now','641','722','+6','+12']){
    const n=Array.from({length:6},(_,p)=>suite(defend(v,p)).ends.win||0);
    console.log('dam',v,n);
    if(v==='now')assert.deepEqual(n,[1,57,57,0,64,64]);
    if(v==='641')assert.deepEqual(n,[64,1,48,64,64,64]);
  }
}
function checkCoverage(){
  const data=cover();
  for(const j of [1,2,3,4])console.log(j,count(data.map(x=>x[j][1])),count(data.map(x=>x[j][3])));
  for(const [id,a,b,c,d] of data){
    const risk=id.includes('2C-3B')||id.includes('5B-6B')&&!id.includes('3C');
    assert.equal(a[1]===64,!risk);assert.equal(a[1],b[1]);
    assert.equal(c[1]===64,!id.includes('2C-3B'));assert.equal(d[1]===64,!id.includes('2C-3B'));
  }
  console.log('through 3C',data.filter(r=>r[0].includes('3C')).length);
}
function carry(){
  const examples={};
  const common=run().battles;
  for(let seed=0;seed<8192&&Object.keys(examples).length<12;seed++){
    const r=new B.Run(seed);
    for(const n of r.draw(Array.from({length:12},(_,i)=>i+1),3)){
      if(n in examples)continue;
      const test=run({seed,first:n});
      assert.equal(state(test),'win');assert.equal(test.item(4).x,0);
      for(let i=0;i<common.length;i++){
        assert.deepEqual(test.battles[i].inputs,common[i].inputs);
        assert.deepEqual(test.battles[i].events,common[i].events);
      }
      examples[n]=seed;
    }
  }
  assert.equal(Object.keys(examples).length,12);
  console.log('stored and never used',examples);
}
function moves(enemy){
  const a=[],box=B.bottles[enemy.bottle];
  for(const p of enemy.items)for(let x=1;x<=box.w;x++)for(let y=1;y<=box.h;y++){
    if(x===p.x&&y===p.y||!B.fits({...p,x,y},enemy.items,box))continue;
    const q=structuredClone(enemy),id=''+p.uid+x+y;shift(id)(q);a.push([id,q]);
  }
  return a;
}
function scan(){
  const base={1:[1,1],2:[2,3],3:[5,1]};
  const extra={top:{...base,4:[3,5]},alt:{...base,3:[4,2],4:[3,5]},
    right:{...base,1:[3,5],4:[4,2]},floor:{...base,4:[3,1]}};
  const setups=[['base',0],['direct',0],['join',0],['hold',0],['first',4],['first',2],['first',8],
    ...Object.keys(extra).map(k=>[k,4])];
  const heroes=setups.map(([k,n])=>{
    const r=run({path:damPath,first:n,kits:{'6B':extra[k]||k}});
    return [r.battles.find(b=>b.node==='6B').spec,k==='hold'?'feed':'ready'];
  });
  const cells=moves(B.enemy('elite')).map(([id,q])=>{
    const g=B.build(q).byId[4];
    const results=heroes.map(([h,p])=>Number(match(h,q,standard,p).win)).join('');
    return {id,cap:g.cap,results};
  });
  const shapes=moves(B.enemy('boss')),d=samples();
  const bosses=shapes.map(([id,q])=>['b00','b08','b04','b30'].map(k=>Number(match(d[k].hero,q,standard,'ready').win)).join(''));
  console.log('screen',cells.length,'boss',bosses.length,count(bosses));
  console.log('only bottom bell',cells.filter(x=>x.results==='00000000001'));
  console.log('dam reversal with connected armor',cells.filter(x=>x.cap>=12&&x.results[0]==='1'&&x.results[5]==='0').map(x=>x.id));
}
function robustness(){
  const configs=[plan(1,4),plan(1,8),plan(2,0),plan(3,0),{...plan(1,4),seed:10},{...plan(1,4),seed:5}];
  for(const o of configs){
    const samples=plans.map((times,i)=>{
      const clocks={'3A':plans[(i*11+7)%64],'3B':plans[(i*11+7)%64],
        '5B':plans[(i*19+11)%64],'8A':plans[(i*23+5)%64]};
      const r=run({...o,times,clocks});assert.equal(r.report.node,'8A');return {...result(r.game),max:r.report.spec.max};
    });
    console.log('shuffled',o.first,o.seed||131,samples[0].max,count([...mask(samples)]),['time','left','breaks'].map(k=>{
      const ns=samples.map(x=>x[k]);return [Math.min(...ns),Math.max(...ns)];
    }));
  }
}
if(require.main===module){
  const cmd=process.argv[2];
  if(cmd==='--json')process.stdout.write(JSON.stringify(samples()));
  else if(cmd==='--coverage')checkCoverage();
  else if(cmd==='--compare')compare();
  else if(cmd==='--screen')scan();
  else {
    carry();robustness();
    const page=fs.readFileSync(pathlib.join(__dirname,'replay.html'),'utf8');
    const data=page.match(/<script id="snapshots" type="application\/json">([^<]+)<\/script>/);
    assert(data);assert.equal(data[1]===JSON.stringify(samples()),true,'stale snapshot');
    console.log('All practice starts match the actual routes or labeled variants.');
  }
}
module.exports={roads,damPath,plan,shift,defend,sample,samples,suite,scan,carry,robustness};
