// Coordinates are zero based. All flow and storage use litres and seconds.
(function(root){
'use strict';
const items=[
 {name:'分流血刃杯',power:5,desc:'创击 5',x:2,y:1},
 {name:'凝血护盾杯',power:0,desc:'护盾 7 · 3 秒',x:1,y:3},
 {name:'斜嘴导流皿',power:2,desc:'创击 2 · 凝血 4 秒',x:3,y:3}
];
const Q=2, top=50, row=10, eps=1e-8;
const layout=()=>items.map(({x,y},id)=>({id,x,y,dir:id===2?1:0}));
function groups(board){
 const result=[],left=new Set(board);
 for(const seed of board){
  if(!left.delete(seed)) continue;
  const cells=[seed];
  for(const p of cells) for(const q of left)if(Math.abs(p.x-q.x)+Math.abs(p.y-q.y)===1){
   left.delete(q);cells.push(q);
  }
  const xs=cells.map(p=>p.x),ys=cells.map(p=>p.y);
  result.push({cells,dir:cells.find(p=>p.dir)?.dir||0,cap:cells.length*4,vol:0,sub:false,
   L:Math.min(...xs),R:Math.max(...xs),high:(5-Math.min(...ys))*row,low:(4-Math.max(...ys))*row});
 }
 return result;
}
function create(board=layout()){
 const copy=board.map(p=>({...p}));
 return {board:copy,groups:groups(copy),time:0,hp:60,pool:0,burned:0,overflow:0,penalty:0,damage:0,shieldUntil:0,clotUntil:0,ended:false};
}
function updateWater(s){
 for(const g of s.groups){
  if(s.pool>=g.high-eps)g.sub=true;
  if(s.pool<g.low-eps || s.pool<=eps)g.sub=false;
 }
}
function full(g){return g.vol>=g.cap-eps}
// Each branch only probes columns strictly outside the source component.
// A row advance is guaranteed even when a merged shape has an overhang.
function route(s,preview=false){
 const lines=[],input=new Map();let floor=0;
 function fall(from,x,start,q){
  let next=5,dest=null;
  for(const g of s.groups)for(const p of g.cells){
   if(p.x===x&&p.y>=start&&p.y<next){dest=g;next=p.y}
  }
  lines.push({from,x,start,y:next,q,dest});
  if(!dest||dest.sub){floor+=q;return}
  input.set(dest,(input.get(dest)||0)+q);
  if(!preview&&!full(dest))return;
  const out=dest.dir?q:q/2;
  if(dest.dir<=0)fall(dest,dest.L-1,next+1,out);
  if(dest.dir>=0)fall(dest,dest.R+1,next+1,out);
 }
 fall(null,2,0,s.pool>=top?4:Q);
 return {lines,input,floor};
}
function spill(s){
 if(s.pool>top){
  const extra=s.pool-top;
  s.overflow+=extra;s.pool=top;
  const cost=Math.min(s.hp,extra);
  s.penalty+=cost;s.hp-=cost;
  if(s.hp<eps){s.hp=0;s.ended=true}
 }
}
function step(s,dt){
 // Integrate to the next dry fill event so no partial frame creates liquid.
 while(dt>1e-10&&!s.ended){
  updateWater(s);
  const path=route(s);
  const rate=s.pool>=top?4:Q;
  let t=Math.min(dt,1/120,s.hp/rate);
  for(const [g,q] of path.input)if(!full(g)) t=Math.min(t,(g.cap-g.vol)/q);
  s.time+=t;s.hp-=rate*t;s.pool+=path.floor*t;
  for(const [g,q] of path.input)if(!full(g))g.vol=Math.min(g.cap,g.vol+t*q);
  const needs=s.groups.map(g=>g.sub&&!full(g)?Math.min(g.cap-g.vol,t*g.cap/3):0);
  const sum=needs.reduce((a,b)=>a+b,0),f=sum?Math.min(1,s.pool/sum):0;
  needs.forEach((n,i)=>{s.groups[i].vol+=n*f});
  s.pool=Math.max(0,s.pool-sum*f);
  spill(s);
  updateWater(s);dt-=t;
  if(s.hp<eps){s.hp=0;s.ended=true}
 }
}
function fire(s,id){
 const g=s.groups.find(h=>h.cells.some(c=>c.id===id));
 if(!g||s.ended||!full(g))return null;
 const sub=g.sub,amount=g.vol;
 if(sub)s.burned+=amount;else s.pool+=amount;
 const ids=g.cells.map(p=>p.id),d=ids.reduce((a,i)=>a+items[i].power,0);
 s.damage+=d;
 if(ids.includes(1))s.shieldUntil=s.time+3;
 if(ids.includes(2))s.clotUntil=s.time+4;
 g.vol=0;g.sub=false;spill(s);updateWater(s);
 return {ids,d,amount,sub};
}
const api={items,layout,create,step,route,fire,full,groups,Q};
if(typeof module!=='undefined')module.exports=api;else root.Flow=api;
})(globalThis);
