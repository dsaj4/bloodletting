'use strict';
const C=require('./early-path.cjs');
const {B,assert,clocks,begin,round,view,policy,clone,sell,num,batch,log,buy,report,med,count,stats,tail,finish,score,overview,clean,delta}=C;
function station(i,side='early',o={}){
  const k=side==='late'?0:side==='early'?1:side==='two'?2:0;
  const pay=policy(k,o.clean?null:4,!o.clean&&!o.keep);
  const r=begin(i,{node:'3A',how:'guard',pay,late:side==='late'?1:0,...o});
  if(r.stage==='shop'&&o.keep==='sell')sell(r,4);
  return r;
}
function same(a,b){
  const key=r=>{
    const {hp,...hero}=r.hero;
    return [r.random,hero,r.initial,r.gold,r.prize,r.mark,r.shelf,r.open,r.path,r.uid,r.stage];
  };
  assert.deepEqual(key(a),key(b));
}
function strip(r){
  delete r.game;delete r.opponent;
  return r;
}
function camp(r,o={}){
  if(r.stage==='end')return r;
  return strip(tail(r,{...o,stop7:true}));
}
function resolve(r,m='forge',o={}){
  if(r.stage==='end')return score(r);
  const z=clone(r);
  const go=m==='forge'||m==='shield';
  if(m==='shield'){
    assert(z.refine(3,'shield'));C.fight(z,'8A',o.boss||'all','now',o.ts8);
  }else finish(z,{...o,forge:go,max:m==='max'});
  return score(z);
}
const any=(x,y)=>x.pass!==y.pass?(x.pass?x:y):x.hp>=y.hp?x:y;
const both=(x,y)=>count(x.map((v,j)=>v.pass?(y[j].pass?'both':'first'):(y[j].pass?'second':'none')));
function match(a,o={},full=true){
  const l=[],r=[],rows=[];
  for(const i of a){
    const x=station(i,'early',o),y=station(i,'late',o);
    if(x.stage==='shop'&&y.stage==='shop')same(x,y);
    const take=r=>{
      const t=report(r.third),m=camp(strip(r),o),f=resolve(m,'forge',o);
      const d={t,f};
      if(full){
        const h=resolve(m,'heal',o),s=resolve(m,'shield',o);
        Object.assign(d,{h,s,top:any(f,h)});
      }
      return d;
    };
    const pre=round(x.orig),b=take(x),c=take(y);
    l.push(b);r.push(c);
    rows.push({i,pre,shelf:x.initial[4],b,c});
  }
  return {l,r,rows};
}
const show=(l,r)=>{
  const a=l.map(x=>x.f),b=r.map(x=>x.f),x=l.map(z=>z.t),y=r.map(z=>z.t);
  const dif=k=>count(a.map((v,j)=>!v[k]||!b[j][k]?'NA':Math.sign(v[k]-b[j][k])));
  const pair=k=>both(l.map(z=>z[k]),r.map(z=>z[k]));
  const campChoice=z=>count(z.map(o=>!o.f.pass&&!o.h.pass?'dead':o.f.pass!==o.h.pass?(o.f.pass?'forge':'rest'):
    o.f.hp>o.h.hp?'forgeHP':o.f.hp===o.h.hp?'=':'restHP'));
  const better=z=>num(z,d=>d.f.pass&&d.f.hp>d.h.hp);
  const q={n:a.length,third:[stats(x),stats(y)],cash:count(a.map(v=>v.gold)),camp:dif('camp'),after:dif('end'),forge:pair('f'),pass:[overview(a),overview(b)]};
  if(l[0].h)Object.assign(q,{heal:pair('h'),shield:pair('s'),top:pair('top'),choice:[campChoice(l),campChoice(r)],lead:[better(l),better(r)]});
  return q;
};
function main(a){
  const menus={main:{},ordinary:{clean:true},elite:{node:'3B'},eliteFree:{node:'3B',clean:true},blade:{how:'blade'},all:{how:'all'}};
  for(const [k,o] of Object.entries(menus)){
    const {l,r,rows}=match(a,o,k==='main'||k==='elite');
    const z=show(l,r);
    const plus=rows.filter(x=>x.b.f.pass&&!x.c.f.pass);
    const flips=rows.filter(x=>x.b.f.pass&&x.b.f.hp>x.b.h?.hp&&!x.c.f.pass&&x.c.h.pass);
    log({k,...z,vis:count(rows.map(x=>[x.pre===60,x.b.t.end===60,x.c.t.end===60])),
      extra:plus.slice(0,8).map(x=>x.i),flips:flips.map(x=>x.i)});
  }
}
if(require.main===module)main(batch());
module.exports={...C,station,same,strip,camp,resolve,any,both,match,show};
