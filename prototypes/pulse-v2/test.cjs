const assert=require('node:assert/strict');
const {test}=require('node:test');
const {create,layout,step,full,fire,route}=require('./flow.js');
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,String(a)+' ≠ '+b)}
function conservation(s){
 near(s.hp+s.pool+s.burned+s.penalty+s.overflow+s.groups.reduce((a,g)=>a+g.vol,0),60);
 assert.ok(s.hp>=0&&s.pool>=0&&s.pool<=50);
 s.groups.forEach(g=>assert.ok(g.vol>=0&&g.vol<=g.cap+1e-8))
}
test('截流、双劈与单侧分流',()=>{
 let s=create();near(route(s).floor,0);assert.equal(fire(s,0),null);step(s,2);
 assert.ok(full(s.groups[0]));near(s.hp,56);near(route(s).input.get(s.groups[1]),1);
 step(s,4);assert.ok(s.groups.every(full));near(route(s).floor,2);
 assert.deepEqual(route(s).lines.filter(l=>!l.dest).map(l=>[l.x,l.q]),[[0,.5],[2,.5],[4,1]]);
 step(s,4);near(s.pool,8);near(s.hp,40);conservation(s);
});
test('活水排底与断流，护盾计时',()=>{
 let s=create();step(s,6.1);assert.equal(fire(s,0).d,5);near(s.pool,4.2);
 assert.equal(route(s).input.size,1);assert.equal(fire(s,0),null);
 fire(s,1);near(s.shieldUntil,9.1);step(s,1);near(s.groups[1].vol,0);
 step(s,2);near(s.groups[1].vol,1);conservation(s)
});
test('斜嘴换侧与贴壁',()=>{
 const a=layout();a[2].dir=-1;
 let p=route(create(a),true);near(p.floor,2);
 near(p.lines.filter(l=>l.x===2&&!l.dest).reduce((n,l)=>n+l.q,0),1.5);
 a[0].x=0;a[1].x=1;a[2].x=2;a.forEach(x=>x.y=0);
 const s=create(a);assert.equal(s.groups.length,1);near(s.groups[0].cap,12);
 step(s,6);const last=route(s).lines.at(-1);assert.equal(last.x,-1);near(last.q,2);
 const r=fire(s,2);near(r.d,7);near(s.pool,12);near(s.clotUntil,10);near(s.shieldUntil,9);conservation(s)
});
test('淹顶后消耗、退水回差与并发快充',()=>{
 const s=create();step(s,16);near(s.pool,20);
 assert.ok(s.groups[1].sub&&s.groups[2].sub);
 fire(s,1);fire(s,2);near(s.pool,20);near(s.burned,8);step(s,1.5);
 near(s.pool,19);assert.ok(s.groups[1].sub);near(s.groups[2].vol,2);
 step(s,1.5);assert.ok(s.groups.every(full));near(s.pool,18);conservation(s)
});
test('死角、底水不足按比例分配',()=>{
 const b=layout();b[0].x=0;b[1].x=2;b[2].x=4;b.forEach(p=>p.y=4);
 const s=create(b);s.pool=.001;s.hp-=.001;s.groups.forEach(g=>g.sub=true);
 step(s,1/120);near(s.pool,0);for(const g of s.groups)near(g.vol,(.001+2/120)/3);conservation(s)
});
test('满瓶过载及心血耗尽',()=>{
 const s=create();step(s,30);assert.ok(s.ended);assert.equal(fire(s,0),null);conservation(s);
 const b=layout();b.forEach((p,i)=>{p.x=[0,1,4][i];p.y=0});
 const o=create(b);step(o,25.5);assert.ok(o.groups.every(g=>g.sub));conservation(o)
});
test('抽查 240 种布局与触发序列的质量守恒',()=>{
 let seed=737;
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let j=0;j<240;j++){
  let b=layout(),positions=Array.from({length:25},(_,i)=>i);
  b.forEach(p=>{const z=positions.splice(rand(positions.length),1)[0];p.x=z%5;p.y=Math.floor(z/5)});
  if(rand(2))b[2].dir*=-1;
  const s=create(b);
  for(let k=0;k<65&&!s.ended;k++){
   step(s,.23+rand(80)/100);conservation(s);
   if(rand(4)===0)fire(s,rand(3));conservation(s)
  }
 }
});
