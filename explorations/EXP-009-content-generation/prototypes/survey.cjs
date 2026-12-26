'use strict';
const assert=require('node:assert/strict');
const {B,player,play,visit,rivals,policies,plans,standard,round,compare,count}=require('./trial.cjs');
const all=[...policies,'each','later','park'];
const extras=['warn+clear','hold+clear'];
const labels=rs=>rs.map(r=>Number(r.win)).join('');
const mark=(a,b)=>({beat:count(a.map((v,i)=>compare(v,b[i]))),wins:a.filter(v=>v.win).length});
function analyze(n,k,{mute=false,at=3,heart=1,reverse=false,times=plans,ps=all,spare=[]}={}) {
  const h=player(n,heart,[2,5],[at,3],spare);
  if(reverse)h.items.reverse();
  const rows=times.map(t=>ps.map(p=>play(h,n,k,p,t,mute).report));
  const column=i=>rows.map(row=>row[i]);
  const pick=p=>column(ps.indexOf(p));
  const a=pick('hold'),b=pick('warn');
  const stats={win:ps.map(p=>pick(p).filter(r=>r.win).length),
    divert:a.filter((r,i)=>r.target==='cup'&&b[i].target==='hammer').length,
    earlier:a.filter((r,i)=>r.hammer!=null&&b[i].hammer!=null&&r.hammer<b[i].hammer).length,
    open:mark(a,b).beat,
    vsNow:mark(a,pick('now')).beat,
    triple:count(rows.map(r=>labels(r.slice(0,3)))),
    high:count(rows.map(row=>{
      const top=Math.max(...row.map(v=>v.hp));
      return top?row.filter(r=>r.hp===top).map(r=>r.policy).join('/'):'none';
    }))};
  if(ps.includes('hold+clear')){
    const c=pick('hold+clear'),d=pick('warn+clear');
    Object.assign(stats,{bothWait:mark(c,d).beat,correction:mark(c,a).beat,vsBasic:mark(c,b).beat});
  }
  return {stats,rows};
}
function placements(n,k) {
  const h=player(n);
  const moved=[];
  for(let x=1;x<=5;x++)for(let y=1;y<=5;y++){
    const piece=h.items.find(p=>!p.x);
    if(!B.fits({...piece,x,y},h.items,B.bottles[0]))continue;
    const hero=player(n,1,[2,5],[3,3],[x,y]);
    const s=B.preview(hero),sp=s.byId[piece.uid];
    const link=sp===s.byId[2]?'hammer':sp===s.byId[n===1?1:3]?'cup':'free';
    const results=Object.fromEntries([...policies,...extras].map(p=>[p,play(hero,n,k,p).report]));
    moved.push({x,y,link,results});
  }
  assert.equal(moved.length,22);
  const best=p=>Math.max(...moved.map(a=>a.results[p].hp));
  const base=play(h,n,k,k==='wall'?'hold+clear':'hold').report.hp;
  return {base,links:count(moved.map(x=>x.link)),
    first:count(moved.map(({results:r})=>r.hold.target==='cup'&&r.warn.target==='hammer'?'divert':'other')),
    open:count(moved.map(({results:r})=>compare(r.hold,r.warn))),
    now:count(moved.map(({results:r})=>compare(r.now,{hp:base,win:base>0}))),
    winner:moved.filter(x=>x.results.now.hp===best('now')).map(x=>[x.x,x.y]),
    bestNow:best('now'),bestHold:best(k==='wall'?'hold+clear':'hold')};
}
function shift(kind,wait=false) {
  // Same absolute decision points after the first telegraph. Release at one of six visible slots.
  return Array.from({length:6},(_,i)=>{
    const schedule=standard.filter(t=>t<4 || t>=4+i/5);
    const r=play(player(1),1,kind,wait?'warn+clear':'warn',schedule).report;
    assert.equal(r.cup,4+i/5);
    return [r.cup,r.target,r.hammer,r.hp];
  });
}
function reachable(n) {
  const r=visit();
  const h=player(n);
  for(const p of [...h.items].sort((a,b)=>a.x-b.x))assert(r.move({...p}));
  assert.deepEqual(r.hero,h);
  assert.equal(r.opponent.type,'rush');
  const names=Object.keys(B.enemyInfo).filter(k=>B.build(B.enemy(k)).groups.some(g=>g.quake));
  assert.deepEqual(names,[]);
  assert(r.start());
  const f=r.game;
  for(const t of standard){
    f.advance(t);
    if(f.done)break;
    const g=f.me.groups.filter(B.full).sort((a,b)=>b.hit-a.hit||a.id-b.id)[0];
    if(g)assert(f.click(g.id));
    if(f.done)break;
  }
  assert(f.done&&r.settle());
  return {hp:h.hp,stage:r.node.id,real:r.opponent.type,win:f.win,left:round(f.me.hp),cashBefore:r.receipts.at(-1).gold};
}
function regular(n,k) {
  return all.concat(k==='wall'?extras:[]).map(p=>{
    const r=play(player(n),n,k,p).report;
    return [r.policy,r.target,r.hammer,r.hp,r.enemy];
  });
}
if(require.main===module){
  const mode=process.argv[2]||'base';
  if(mode==='spare'){
    for(const k of ['single','wall'])for(const spare of [[1,1],[5,1],[5,2],[3,2]]){
      const ps=k==='wall'?[...all,...extras]:all;
      const {stats,rows}=analyze(1,k,{spare,ps});
      const vsReady=count(rows.map(r=>compare(r[k==='wall'?7:2],r[0])));
      console.log(k,spare.join(','),JSON.stringify({vsReady,...stats}));
    }
  }
  for(const n of [1,2]){
    if(mode==='space')console.log('reachable',n,reachable(n));
    for(const k of Object.keys(rivals)){
      const print=(label,v)=>console.log(n,k,label,JSON.stringify(v));
      if(mode==='space'){
        print('move',placements(n,k));
        print('single heart',policies.map(p=>play(player(n,0),n,k,p).report.hp));
      }
      if(mode==='base'){
        print('0.2',regular(n,k));
        print('64',analyze(n,k,{ps:k==='wall'?[...all,...extras]:all}).stats);
      }
      if(mode==='controls'&&['single','double','wall'].includes(k)){
        for(const opts of [{at:4},{mute:true},...k==='wall'?[{mute:'shield'}]:[]])
          print(JSON.stringify(opts),analyze(n,k,{...opts,ps:policies}).stats);
        if(n===1)print('delays',[shift(k),shift(k,true)]);
      }
    }
  }
}
module.exports={analyze,placements,shift,reachable,regular,all,extras};
