'use strict';
// T-037. No arguments checks the authored cases against the unmodified game.
// One path prints observed choices and alternative predictions without assigning a persona.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const B=require('../../../prototypes/first-playable/src/cards.js');
const {boards,robustness,replay}=require('./player.cjs');
const {boardKeys}=require('./choices.cjs');
const html=fs.readFileSync(path.join(__dirname,'diagnosis.html'),'utf8');
function data(id){
  return JSON.parse(html.split('<script id="'+id+'" type="application/json">')[1].split('</script>')[0]);
}
const deck=data('cases'),hints=data('hints');
const labels=['左阵','右阵','都能过','都过不了','说不准'];
const names=['深渊骨爪','圣坝壁垒缸','嗜血獠牙杯','直接放弃','说不准'];
function verify(){
  const all=boards().filter(b=>b.n===8);
  const get=(i,b)=>all.find(x=>x.item===i && x.blade===b);
  for(const [id,hint] of Object.entries(hints)){
    const t=get(id.slice(0,2),id.slice(2));
    const s=B.preview(t.spec),g=s.byId[2];
    assert.deepEqual([g.cap,s.flow.incoming[g.id],g.shield,!!g.vamp],hint);
  }
  for(const row of deck)for(const i of [1,2]){
    const s=get(row[0],row[i]),v=robustness(s);
    assert.deepEqual([v.seconds,v.hit,v.wins64],[row[i+2],row[i+4],row[i+6]]);
    assert.equal(v.win,Number(row[i+6]>0));
  }
  const single=get('11','35');
  assert.equal(single.obs.hit,14);
  assert.equal(single.result.times.length,0);
  assert(replay(single.spec,undefined,1).win);
  assert.equal(boardKeys(single.obs).twice,null);
  const {visit}=require('./memory.cjs');
  const seed=3337565752;
  for(const [i,n] of [12,6,8].entries()){
    const card=B.cards[n];
    assert.equal(card.name,names[i]);
    const v=visit(seed,new Map([[card.name,card.price/2]]),'two');
    assert.deepEqual([v.cards,v.reward,v.before],['12,6,8',n,[18,19,18][i]]);
  }
  console.log('Validated 4 pairs x 64 schedules, 9 hints, upstream timing and reward quotes.');
}
function review(file){
  const {version,scope,form,feedback,prior,log}=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.equal(version,'T037-1');
  assert.equal(scope,'guided');
  assert(['a','b'].includes(form));
  assert(['report','timing'].includes(feedback));
  assert.deepEqual(log.map(t=>t.code),form==='a'?[0,1,2,3,4,5,6]:[0,1,3,2,4,5,6]);
  console.log(JSON.stringify({form,feedback,prior,afterFeedback:log[0].afterFeedback,scope}));
  for(const t of log){
    const choices=t.code<4?labels:t.code===4?['0 次','1 次','至少 2 次','说不准']:names;
    assert(t.choices.length>0 && t.choices.every(i=>Number.isInteger(i)&&i>=0&&i<choices.length));
    assert.equal(choices[t.choices.at(-1)],t.answer);
    for(const x of t.previews){
      assert(t.code<=4 && t.positions.includes(x.blade));
      assert(Number.isInteger(x.afterCount)&&x.afterCount>=0&&x.afterCount<=t.choices.length);
      assert.equal(x.afterChoice,x.afterCount?t.choices[x.afterCount-1]:null);
    }
    const line={code:t.code,first:choices[t.choices[0]],last:t.answer,views:t.previews,reason:t.reason};
    if(t.code<4){
      const row=deck[t.code],pos=row.slice(1,3);
      if((form==='b')!==(t.code===3))pos.reverse();
      assert.equal(t.item,row[0]);assert.deepEqual(t.positions,pos);
      const keys=pos.map(a=>{
        const i=row.indexOf(a,1);
        return boardKeys({joined:hints[t.item+a][3],hit:row[i+4],seconds:row[i+2]},
          t.code===0?undefined:17.25);
      });
      line.positions=pos;
      line.ifBothRead={};
      for(const k of Object.keys(keys[0])){
        const a=keys[0][k],b=keys[1][k];
        line.ifBothRead[k]=a===null?'尚未给战报':a===b?'不区分':labels[Number(b>a)];
      }
    }else if(t.code===4){
      assert.equal(t.item,'11');assert.deepEqual(t.positions,['35']);
    }
    console.log(JSON.stringify(line));
  }
  console.log('定向题记录。假设两侧信息已知时的条件预测不能证明注意、理解或喜欢。');
}
if(process.argv[2])review(process.argv[2]);else verify();
