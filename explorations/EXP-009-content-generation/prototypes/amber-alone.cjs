'use strict';
const C=require('./amber-routes.cjs');
const {assert,log,round,slot,cases,prepare,trip,score,rows,stats,cmp,med,high,count,shot,sell,late,mix,eligible,extra,trading}=C;
function plans(normal,n){
  const dam=normal?'BHG':late;
  const base={shop:true,pay:normal?4:6};
  return {
    old:{dam,boss:'BHR'},oldF:{dam,boss:'BHR',rest:'forge'},put:{dam:'BHR',boss:'BHR',rest:'forge'},
    reserve:{dam,boss:'BHG'},hold:{dam,boss:'HGR'},bonus:{...extra,dam},
    main:{...base,boss:n===8?'HGR':'BHR'},all:{...base,boss:'BHGR'},same:{...base,boss:'HGR'},
    sole:{...base,boss:'HR'},blade:{...base,boss:'BHR'},split:{...base,boss:'HR/B:r'},shield:{...base,boss:'HR/G:r'},
    buy:trading(),shop:trading({cap:4}),hunt:trading({cap:9,liquidate:true}),cash:trading({cap:4,cash:true}),
    spare:{shop:true,boss:'HGR',pay:3},forge:{...base,boss:'HGR',rest:'forge'}
  };
}
function study(a,prefix,full=false){
  const collect={};
  for(const n of [8,11]){
    const bag={};
    for(const [name,o] of Object.entries(plans(prefix.normal,n))){
      if(!full&&!['main','hold','old','buy','shop','bonus','put','split'].includes(name))continue;
      bag[name]=rows(a,n,{...prefix,...o});
    }
    const best=Object.values(bag).reduce(high);
    collect[n]={bag,best};
    if(full)log({n,v:stats(best),early:Object.entries(bag).map(([id,v])=>[id,stats(v)[1],cmp(v,best)['=']||0])});
  }
  const x=collect[8],y=collect[11],ops=['old','main','buy','shop','bonus','put'];
  const divide=(a,b,k)=>cmp(a.filter((_,i)=>k(i)),b.filter((_,i)=>k(i)));
  const g=a.map(i=>prepare(i,prefix));
  log({prefix,full,total:a.length,out:Object.fromEntries(ops.map(k=>[k,cmp(x.bag[k],y.bag[k])])),
    best:cmp(x.best,y.best),sale:cmp(x.bag.main,y.best),
    tag:[0,1].map(k=>divide(x.best,y.best,j=>g[j].hero.extra===k)),hp:[true,false].map(k=>divide(x.best,y.best,j=>(g[j].hero.hp<60)===k)),
    hplow:Math.min(...g.map(v=>round(v.hero.hp))),hphigh:Math.max(...g.map(v=>round(v.hero.hp)))});
  return {x,y};
}
if(require.main===module){
  const a=cases();
  const z=study(a,{},true);
  for(const opt of [{pre:'pair'},{pre:'guard'},{normal:true}]){
    const t=study(a,opt);
    const win=d=>a.map((_,j)=>Math.sign(d.x.best[j].left-d.y.best[j].left));
    const prev=studyBase();
    function studyBase(){
      const choose=u=>Object.entries(u.bag).filter(([k])=>['main','hold','old','buy','shop','bonus','put','split'].includes(k)).map(v=>v[1]).reduce(high);
      return win({x:{best:choose(z.x)},y:{best:choose(z.y)}});
    }
    log({opt,sameTrial:count(win(t).map((v,j)=>[prev[j],v]))});
  }
}
module.exports={...C,plans,study};
