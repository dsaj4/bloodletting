'use strict';
const C=require('./width-clock.cjs'),S=require('./first-hit-core.js');
const {assert,B,first,test,eligible,ids,clocks,play,plans,count}=C;
const {H,hz,snap,projection,pilot}=S;
const art=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../prototypes/first-playable/src/art.js'),'utf8');
assert(art.includes('[74,67,57]')&&art.includes('frame(g,l,col,lit&&!side||warn||focus?2.6:1.35,3)'));
const T=67;
// Earliest possible trigger for each visible rule in the same idle state.
// A tick threshold is used only after checking it against the real game.
function gates(row){
  const out={},at={},record=(name,cond,k,pool,v)=>{
    if(cond&&out[name]==null){out[name]=k;at[name]=[snap(k/H),snap(pool),snap(v)];}
  };
  const f=S.open(row);
  for(let k=0;k<1140;k++){
    f.advance(k/H);
    const v=projection(f.me);
    if(k<720){assert.equal(v,null);continue}
    assert(v!=null);
    const pool=f.me.pool,h=v*T/row,seen=+pool.toFixed(1);
    record('now',true,k,pool,v);
    record('seven',k>=840,k,pool,v);
    record('fixedLate',k>=900,k,pool,v);
    record('read',seen+12>=row,k,pool,v);
    record('frame',h>=T-3-1e-8,k,pool,v);
    record('pixel',Math.round(h)>=T,k,pool,v);
    record('ruler',h>=T-1e-8,k,pool,v);
    record('above',seen+12>row,k,pool,v);
    record('plusPx',h>=T+1-1e-8,k,pool,v);
    // Only the independent clone fires. Compare to unrounded engine values.
    const g=S.open(row);g.advance(k/H);assert(g.click(1));
    assert(Math.abs(v-S.frames(g)[0].pool)<1e-7);
    assert.equal(g.me.byId[4].sub,v>=row-1e-8);
    assert.equal(projection(g.me),null);
  }
  assert.equal(out.ruler,row*60);
  const f2=S.open(row);f2.advance(9.5);assert.equal(projection(f2.me),null);
  for(const [delay,name] of [[12,'d100'],[30,'d250'],[48,'d400']])out[name]=out.ruler+delay;
  return {row,out,at};
}
function trials(input,gate){
  const picks=eligible(input);
  const trials=picks.map(i=>{
    const r=play(i,plans.wide),s=r.report.spec,row=14+s.extra;
    const times=clocks(i)['8A'].map(hz);
    const cache=new Map(),scores={};
    for(const [k,start] of Object.entries(gate[row].out)){
      const t=times.find(x=>x>=start);
      if(!cache.has(t))cache.set(t,pilot(B.fight(s,B.enemy('boss')),times,t));
      scores[k]=cache.get(t);
    }
    const a=scores.ruler;assert.equal(a.end,snap(r.report.t));assert.equal(a.left,snap(r.report.left));
    assert(a.paired);assert.equal(a.both,a.first+360);
    assert.equal(a.good,times.filter(t=>t>=a.both&&t<S.claw).length>=2);
    return {i,row,scores};
  });
  const modes=Object.keys(gate[14].out);
  const groups=g=>Object.fromEntries(modes.map(k=>{
    const a=g.map(x=>x.scores[k]);
    const n=fn=>a.filter(fn).length;
    return [k,[n(x=>x.win),n(x=>x.paired),n(x=>x.good),n(x=>x.reason==='short'),n(x=>x.reason==='late'),n(x=>x.reason==='follow')]];
  }));
  const flip=k=>trials.filter(x=>x.scores.ruler.good!==x.scores[k].good);
  const ex=k=>flip(k).slice(0,2).map(x=>[x.i,x.row,x.scores[k].first,x.scores.ruler.first,x.scores[k].end,x.scores.ruler.end]);
  return {total:input.length,n:trials.length,rows:count(trials.map(x=>x.row)),stats:groups(trials),
    each:[14,15].map(row=>groups(trials.filter(x=>x.row===row))),examples:{frame:ex('frame'),read:ex('read'),late:ex('d250')},
    ruler:count(trials.map(x=>x.scores.ruler.reason))};
}
function controls(){
  const out=[];
  for(const row of [14,15]){
    const t=row*60,probe=[t-1,t,t+1,1003,1004,1005].map(k=>{
      // One tick between post-charge clicks, then ordinary fallback.
      const a=S.pilot(S.open(row),[k,k+360,k+361,...Array.from({length:110},(_,j)=>k+362+j*12)]);
      assert.equal(a.paired,k>=t);
      assert.equal(a.good,k>=t&&k<=1003);
      return [k,a.first,a.good,a.paired,a.end];
    });
    out.push({row,probe});
  }
  return out;
}
if(require.main===module){
  const gate={14:gates(14),15:gates(15)};
  const log=x=>console.log(JSON.stringify(x));
  log(gate);log(controls());log(S.probes.map((_,i)=>S.test(i)));
  log(trials(process.argv.includes('--test')?ids(1985,2496):[...first,...test],gate));
}
module.exports={gates,trials,controls};
