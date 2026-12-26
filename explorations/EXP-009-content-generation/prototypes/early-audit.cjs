'use strict';
const C=require('./early-window.cjs');
const {B,assert,log,ids,round,clone,deal,configs,start,buy,spend,num,stats,med,count,overview,delta,view,once,shot,camp,resolve,clean,report,station,visit,clocks,batch,score,extraBatch,plans,at,pilot,last}=C;
function way(i,early,opts={}){
  const o={node:'3A',detour:true,how:'guard',...opts};
  const r=station(i,early?'early':'zero',o);
  const z=camp(r,{skip:true,extra:t=>buy(t,7-(t.item(2).hit||0))});
  return {i,h:resolve(z,'heal'),f:resolve(z,'forge')};
}
function branch(a){
  for(const opts of [{},{clean:true},{node:'3B',clean:true}]){
    const e=a.map(i=>way(i,true,opts)),l=a.map(i=>way(i,false,opts));
    const data=x=>({rest:overview(x.map(y=>y.h)),forge:overview(x.map(y=>y.f))});
    log({opts,early:data(e),late:data(l),rest:C.both(e.map(x=>x.h),l.map(x=>x.h)),forge:C.both(e.map(x=>x.f),l.map(x=>x.f))});
  }
}
function check(i,k,shift=0){
  const [n,s,mode,t]=plans[k],r=visit(i,n,s,mode);
  const rushPolicy=at(t);
  const ts6=clocks(i+shift)['6A'];
  const v=camp(r,{rushPolicy,ts6}),q=report(v.report);
  return {i,k,shift,...q,good:q.node==='6A'&&q.w&&q.hit===13-s,first:q.node==='6A'?round(v.report.inputs[0]?.t||0):0};
}
function compareDefense(a){
  const difference=a.map(i=>{
    const g=C.action(i,plans.guard),p=C.action(i,plans.wait);
    assert(g.h.pass&&p.h.pass);
    return [round(g.h.hp-p.h.hp),round(g.h.end-p.h.end),round(g.end-p.end)];
  });
  log({n:a.length,hp:count(difference.map(x=>x[0])),after:count(difference.map(x=>Math.sign(x[1]))),
    camp:count(difference.map(x=>x[2]))});
}
function cross(){
  const a=[41439,42008,42256];
  for(const i of a){
    const z=Array.from({length:8},(_,j)=>{
      const r=station(i,'early',{time:clocks(i+j)['3A']});
      const v=report(r.third);return [v.w,v.end];
    });
    const w=visit(i,1,0,'sale'),x=camp(w);
    const end=x.stage==='end'?[]:Array.from({length:8},(_,j)=>resolve(x,'forge',{ts8:clocks(i+j)['8A']}).pass);
    log({i,z,end});
  }
  for(const key of ['instant','wait','swap','guard','wall']){
    const g=Array.from({length:8},(_,j)=>check(41439,key,j));log({key,x:g.map(x=>[x.first,x.hit,x.w])});
  }
}
function defense(a){
  for(const [id,q] of Object.entries({
    near:{k:7,shield:0,t:8.5},middle:{k:5,shield:2,t:9.3},ahead:{k:5,shield:2,t:9.2},
    near4:{k:4,shield:3,t:9.7},ahead4:{k:4,shield:3,t:9.6},late4:{k:4,shield:3,t:9.8}
  })){
    const out=a.map(i=>{
      const r=visit(i,q.k,q.shield),z=camp(r,{rushPolicy:at(q.t)}),v=report(z.report);
      return {...v,i,good:v.w&&v.hit===13-q.shield,first:round(z.report.inputs[0].t)};
    });
    log({id,n:a.length,good:num(out,x=>x.good),lost:out.filter(x=>!x.w).map(x=>x.i),
      timing:count(out.filter(x=>!x.good).map(x=>x.first>=10?'late':'early'))});
  }
}
if(require.main===module){
  if(process.argv.includes('--branch'))branch(extraBatch());
  else if(process.argv.includes('--defense'))compareDefense([...pilot,...last]);
  else {cross();defense([...pilot,...last])}
}
module.exports={...C,way,check};
