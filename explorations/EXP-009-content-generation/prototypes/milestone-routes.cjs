'use strict';
// Additional falsification. Compare a known branching option after the
// same first fight. No script can inspect both outcomes before choosing.
const J=require('./milestone.cjs');
const {assert,first,again,source,sheets,simulate,score,group,pairs,play,count,dist,round,sum}=J;
const options={
  steady:{kit:'shield',policy:'wait'},
  blade:{kit:'blade',policy:'ready'},
  lateBlade:{kit:'blade',policy:'wait'},
  react:{kits:[0,1].map(()=>((r,k)=>k==='elite'?'shield':'blade')),policy:'wait'},
  reverse:{kits:[0,1].map(()=>((r,k)=>k==='elite'?'blade':'shield')),policy:'wait'}
};
function branch(rows,m){
  // Fixed first enemy, then a choice of the elite or a named ordinary.
  const alt={left:'right',right:'rush',rush:'left'};
  const a=rows.filter(r=>r.risk===2);
  const db=new Map(rows.map(r=>[r.i+'/'+r.p,r]));
  const rows2=a.map(r=>{
    const k=r.p.split('+')[0],other=db.get(r.i+'/'+k+'+'+alt[k]);
    const pick=r.picks[m],hard=r[pick],easy=other[pick];
    assert.equal(hard.first,easy.first);
    return {i:r.i,sign:(hard.ok?'W':'L')+(easy.ok?'W':'L'),time:hard.time-easy.time,hp:hard.hp-easy.hp};
  });
  const together=rows2.filter(r=>r.sign==='WW');
  return {win:count(rows2.map(x=>x.sign)),time:dist(together,'time'),hp:dist(together,'hp')};
}
function route(slips){
  const marked=slips.filter(s=>s.k==='bank'&&s.match);
  for(const [label,rule] of Object.entries(options)){
    const output={label,n:marked.length};
    const rows=simulate(marked,rule);
    for(const m of ['wide','dual','rule','danger']){
      const s=score(rows,m);
      output[m]=[s.lost,s.exposed,s.slow,round(s.wait)];
    }
    if(label==='steady')for(const m of ['wide','dual','rule'])output['route-'+m]=branch(rows,m);
    console.log(JSON.stringify(output));
  }
}
function bases(slips){
  const marked=slips.filter(s=>s.k==='bank'&&s.match);
  for(const change of ['slow','narrow'])for(const label of ['steady','blade']){
    const all=marked.flatMap(slip=>pairs.map(p=>{
      const s=source(slip.i,'bank');
      const r=play(s,p,change,options[label]);
      return {i:s.i,...r};
    }));
    const w=all.filter(r=>r.ok);
    console.log(JSON.stringify({change,label,n:all.length,w:w.length,time:dist(w,'time'),hp:dist(w,'hp')}));
  }
}
if(require.main===module){
  const slips=sheets(process.argv.includes('--test')?again:first,.55,'duo');
  if(!process.argv.includes('--bases'))route(slips);
  if(!process.argv.includes('--route'))bases(slips);
}
module.exports={branch,bases,route,options};
