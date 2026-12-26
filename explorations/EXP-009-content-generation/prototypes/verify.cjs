'use strict';
// Run with --all to repeat every headline comparison. No writes or external requests.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {B,player,play,policies,plans,standard,round}=require('./trial.cjs');
const {analyze,placements,shift,reachable,all,extras}=require('./survey.cjs');
const scenes=require('./scenes.cjs');
const transfer=require('./transfer.cjs');
const eq=assert.deepEqual;
const page=fs.readFileSync(path.join(__dirname,'bell.html'),'utf8');
const rows=JSON.parse(page.split('<script id="data" type="application/json">')[1].split('</script>')[0]);
eq(rows,scenes());
eq(Object.values(rows).flatMap(Object.keys).length,36);
eq(plans.length,64);
eq(standard,plans[16]);
eq(plans[40][0],0.4);
eq(reachable(1),{hp:54,stage:'5B',real:'rush',win:true,left:4,cashBefore:25});
eq(reachable(2).left,3.84);
for(const n of [1,2])for(const p of [[1,1],[3,2],[]]){
  const r=play(player(n,1,[2,5],[3,3],p),n,'single','hold');
  eq(round(r.atWarn.big),5.2);
  eq(round(r.atWarn.cup),4);
}
eq(rows['low-single-200'].hold.hp,17.24);
eq(rows['join-single-200'].hold.enemy,2.667);
eq(rows['out-wall-200']['hold+clear'].hp,14.48);
eq(rows['out-single-200'].hold.levels,[1,7.36]);
eq(rows['out-single-200'].warn.levels,[1.44,3.64]);
console.log('OK — 36 branches, map entry, original opponent and first hit.');
if(!process.argv.includes('--all'))process.exit(0);
function stat(n,k,extra={}){return analyze(n,k,{ps:policies,...extra}).stats}
function data(n,k,ps){return stat(n,k,{ps})}
const low=[1,1],join=[3,2];
for(const [spare,wins] of [[low,64],[join,0]]){
  const s=stat(1,'single',{spare});
  eq([s.win,s.earlier,s.divert],[[64,64,wins],64,64]);
  eq(s.open,spare===low?{better:64}:{worse:64});
}
for(const [mute,wins] of [[[1],64],[[2],62],[[3],0],[true,64]]){
  const r=stat(1,'single',{spare:join,mute});
  eq(r.win,[64,64,wins]);
}
eq(stat(1,'single',{spare:low}).vsNow,{better:63,worse:1});
eq(stat(1,'single',{mute:true}).open,{better:60,same:4});
eq(stat(1,'single',{at:4}).open,{better:64});
eq(stat(1,'wall',{mute:'shield'}).open,{better:64});
eq(stat(1,'single').open,{better:64});
eq(stat(2,'single').open,{better:1,same:4,worse:59});
eq(stat(2,'double').open,{better:48,worse:16});
eq(data(2,'double',all).win,[33,23,64,64,64,64]);
eq(data(2,'draft',all).win,[1,12,3,63,0,0]);
eq(data(1,'draft',all).win,[0,0,0,0,0,0]);
eq(data(1,'lighter',all).win,[33,17,30,63,0,0]);
eq(data(2,'lighter',all).win,[22,17,6,63,48,0]);
const wall=data(1,'wall',[...all,...extras]);
eq(wall.open,{better:2,same:6,worse:56});
eq(wall.bothWait,{better:39,same:24,worse:1});
eq(wall.correction,{better:63,worse:1});
eq(wall.high.later,47);
for(const kind of ['single','wall']){
  const sp=placements(1,kind);
  eq([sp.first.divert,sp.now.better],[18,11]);
  eq(sp.bestNow,kind==='single'?14.36:14.8);
  assert(shift(kind).every(r=>r[1]==='hammer'));
  const ps=kind==='single'?policies:[...policies,...extras];
  for(const spare of [[],low,join]){
    const before=analyze(1,kind,{spare,ps}).rows;
    const after=analyze(1,kind,{spare,ps,reverse:true}).rows;
    const changes=[];
    before.forEach((row,i)=>row.forEach((r,j)=>{
      const other=after[i][j];
      eq([r.target,r.win],[other.target,other.win]);
      if(r.hp!==other.hp)changes.push([i,r.policy]);
    }));
    eq(changes,spare===low?(kind==='single'?[[61,'now']]:[[49,'warn'],[61,'now']]):[]);
  }
}
eq(B.cards.length,18);
const actual=Object.fromEntries(Object.keys(B.enemyInfo).map(k=>[k,transfer.results(k)]));
eq(actual.elite.map(r=>r.wins),[[35,0],[19,64],[64,1],[64,64],[64,64]]);
eq(actual.elite[3].standard,[15.9,13.2]);
eq(Object.values(actual).map(r=>r[4].join),[
  {worse:33,same:31},{worse:58,same:6},{worse:33,better:30,same:1},
  {worse:64},{worse:11,lost:53}
]);
console.log('OK — five existing opponents, two placements, four policies, 2560 fights.');
console.log('OK — 64 schedules, 22 placements per pair, repeated policies, ablations and order checks.');
