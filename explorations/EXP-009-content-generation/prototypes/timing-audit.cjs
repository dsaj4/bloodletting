'use strict';
const C=require('./timing-pair.cjs');
const {B,first,test,assert,clocks,act,reach,eligible,sample,rule,replay,summary,cmp,stats,count,dist,round,shot}=C;
const log=x=>console.log(JSON.stringify(x));
function dam(batch){
  const a=eligible(batch);
  for(const k of ['split','guard']){
    const g=(wait,anti)=>a.map(i=>summary(sample(i,k,rule(wait,anti),'elite'),i));
    const fast=g(false,false),late=g(true,false),hold=g(false,true),wait=g(true,true);
    log({k,fast:stats(fast),late:stats(late),hold:stats(hold),wait:stats(wait),
      blind:cmp(fast,late),saved:cmp(fast,wait),both:cmp(hold,wait)});
  }
}
// Strict control. Reject a missing input, a different group, or an early ending.
function transplant(a,b){
  const f=B.fight(a.spec,B.enemy(a.type));
  for(const {t,uid} of [b.inputs[0],...a.inputs.slice(1)]){
    if(f.done||t<f.t)return 'end';
    f.advance(t);if(f.done)return 'end';
    if(!f.click(uid))return 'miss';
  }
  if(!f.done)f.advance(80);
  assert(f.done);assert.equal(a.inputs.length,f.inputs.length);
  return f.win!==a.win?(f.win?'gain':'loss'):!f.win?'dead':round(f.me.hp)>round(a.left)?'gain':round(f.me.hp)<round(a.left)?'loss':'equal';
}
function flip(batch){
  const list=batch.map(reach);
  for(const k of ['pre','boss']){
    const a=list.map(x=>replay(x,k,'now')),b=list.map(x=>replay(x,k,'line'));
    log({k,swapFirstToLate:count(a.map((x,j)=>transplant(x,b[j]))),
      swapFirstToFast:count(b.map((x,j)=>transplant(x,a[j]))),click1:count(a.map(x=>x.inputs[0].uid))});
    const lead=k==='pre'?a:b,base=lead.map((x,j)=>summary(x,batch[j]));
    for(const t of [5,6,6.5,7,7.5]){
      const d=list.map(x=>summary(replay(x,k,t),x.i));log({k,t,stats:stats(d),vs:cmp(d,base)});
    }
    const z=dir=>list.map(x=>summary(replay(x,k,dir,'shield'),x.i));
    const get=dir=>list.map(x=>summary(replay(x,k,dir),x.i));
    const strong=dir=>{const alt=z(dir);return get(dir).map((v,j)=>v.left>alt[j].left?v:alt[j])};
    const l=strong('line'),n=strong('now');
    log({k,byGap:Array.from({length:8},(_,j)=>cmp(n.filter((_,i)=>i%8===j),l.filter((_,i)=>i%8===j))),
      reversed:list.filter((_,i)=>k==='pre'?n[i].left<l[i].left:n[i].left>l[i].left).map(x=>x.i).slice(0,10)});
  }
}
function through(batch){
  for(const rest of ['heal','forge']){
    let base,late;
    for(const [name,p,z=p,k='pair',s='hit'] of [
      ['see','seen'],['line','line'],['now','now'],['shield','line','line','pair','shield'],
      ['fixed7',7],['guard','now','now','guard'],['all','now','now','all'],['arm','line','line','arm'],
      ['hshield','line','line','hshield']]){
      const data=batch.map(i=>{
        const r=act(i,p,z,k,k,s,s,{rest:{'7A':rest}}),[,x,y]=r.battles;
        assert.equal(y.node,'8A');assert.equal(y.moves,0);assert.equal(r.gold,42);
        const a=summary(x,i),b=summary(y,i);
        return {a,b,taps:a.taps+b.taps,max:y.spec.max,full:Math.abs(x.left+x.restore-x.spec.max)<1e-6};
      });
      const A=data.map(x=>x.a),D=data.map(x=>x.b);
      if(!base)base=data;
      if(name==='line')late=data;
      const rel=d=>[cmp(A,d.map(x=>x.a)),...['start','left','end'].map(k=>cmp(D,d.map(x=>x.b),k))];
      log({rest,name,n:batch.length,pre:stats(A).slice(1,6),full:data.filter(x=>x.full).length,
        bossStart:dist(D,'start'),max:count(data.map(x=>x.max)),boss:stats(D).slice(1,6),taps:dist(data,'taps'),
        vsSee:rel(base),vsLine:late&&rel(late)});
    }
  }
}
if(require.main===module){
  const batch=process.argv.includes('--test')?test:first;
  const methods={through,flip,dam};
  (methods[process.argv[2]]||((a)=>{dam(a);flip(a);through(a)}))(batch);
}
module.exports={...C,transplant,dam,flip,through};
