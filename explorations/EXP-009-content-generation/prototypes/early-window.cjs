'use strict';
const C=require('./early-price.cjs');
const {B,assert,log,ids,round,clone,deal,configs,start,buy,spend,num,stats,med,count,overview,delta,view,once,shot,camp,resolve,clean,report}=C;
const pilot=ids(42113,42240),last=ids(42241,42368);
const cue={3:8,4:9.7,5:9.3,6:8.9,7:8.5,8:8,9:8};
const at=t=>(f,g,used)=>!used&&+f.t.toFixed(1)>=t?g:false;
function visit(i,k,s=0,mode='plain'){
  const effective=mode==='safe'?(start(i).hero.hp>=59?'sale':'plain'):mode;
  const main=configs[effective];
  if(mode==='safe'&&effective==='plain')k=7;
  if(!main||k<1||s<0)throw Error('unknown setup');
  const r=deal(i,{...main,levels:k-1});
  if(r.stage!=='end'){
    for(let j=0;j<s;j++)buy(r,'shield');
    r.purse=r.gold;
    assert.equal(r.item(2).hit,k);assert.equal(r.item(3).shield||0,s);
  }
  return r;
}
function frame(i,k,s=0,mode=k>7?'sale':'plain'){
  const r=visit(i,k,s,mode);assert(r.stage==='shop'&&r.leave()&&r.enter('6A'));
  C.arrange(r,C.layout(r,'all'));
  return r;
}
// Start from a legal battle. Sample the first available press at every engine step.
function step(r,tick){
  const f=B.fight(r.hero,r.opponent);
  f.advance(tick/B.HZ);
  const g=f.me.groups[0];
  assert.equal(g.cap,16);assert(B.full(g));
  assert(f.click(g.id));f.advance(60);assert(f.done);
  return {hp:round(f.me.hp),t:round(f.t),hit:round(f.me.ledger.damage),win:f.win,
    foe:shot(f,1).map(x=>[round(x.t),round(x.damage)]),block:round(f.me.ledger.absorbed)};
}
function sweep(i=41439){
  const out=[];
  for(let k=1;k<=8;k++){
    const r=frame(i,k),ticks=[];
    for(let tick=960;tick<=1200;tick++){
      const p=step(r,tick);
      if(p.win&&p.hit===13)ticks.push(tick);
    }
    if(ticks.length)assert.equal(ticks.at(-1)-ticks[0]+1,ticks.length);
    out.push({k,n:ticks.length,lo:ticks[0],hi:ticks.at(-1),edge:step(r,1200).hit});
  }
  return out;
}
const plans={
  instant:[7,0,'plain',8],wait:[7,0,'plain',8.5],buy:[8,0,'sale',8],
  safe:[8,0,'safe',8],forward:[8,0,'dam',8],
  six:[6,0,'plain',8.9],five:[5,0,'plain',9.3],four:[4,0,'plain',9.7],
  swap:[6,1,'plain',8.9],guard:[5,2,'plain',9.3],wall:[4,3,'plain',9.7],
  three:[3,4,'plain',8],fast:[7,0,'plain',0]
};
function action(i,plan){
  const [k,s,mode,t]=plan;
  const r=visit(i,k,s,mode),actual=r.item(2).hit;
  const rushPolicy=t?at(mode==='safe'?cue[actual]:t):'now';
  const v=spend(r,{rushPolicy});
  if(v.node==='6A'&&t)assert.equal(v.taps,1);
  return v;
}
function result(a){
  let wait;
  for(const [name,p] of Object.entries(plans)){
    const v=a.map(i=>action(i,p)),w=v.filter(x=>x.w);
    if(name==='wait')wait=v;
    const x=w.filter(x=>x.taps===1&&x.hit===13-p[1]);
    const q=w.map(x=>x.h);
    log({name,total:a.length,levels:count(v.map(x=>x.levels)),good:x.length,passed:w.length,
      drop:v.filter(x=>!x.w).map(x=>[x.i,x.node]),injury:count(w.map(x=>x.hit)),stored:clean(w,'purse'),
      tap:count(w.map(x=>x.taps)),camp:clean(w,'end'),rest:overview(v.map(x=>x.h)),forge:overview(v.map(x=>x.f)),
      restVs:wait&&delta(v.map(x=>x.h),wait.map(x=>x.h),'hp'),afterVs:wait&&delta(v.map(x=>x.h),wait.map(x=>x.h),'end'),
      campVs:wait&&delta(v,wait)});
  }
}
if(require.main===module){
  if(process.argv.includes('--sweep'))log(sweep());
  else result(process.argv.includes('--last')?last:pilot);
}
module.exports={...C,pilot,last,cue,at,visit,frame,step,sweep,plans,action};
