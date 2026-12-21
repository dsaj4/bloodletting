'use strict';
// Browser evidence and isolated engine assertions stay separate in the register.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const here=__dirname,cards=require('./catalog.cjs');
const read=name=>fs.readFileSync(path.join(here,name),'utf8');
const words=Function(read('wording.js')+'\nreturn EbbWords')();
const json=name=>JSON.parse(read(name+'.json'));
const checks=json('checks'),depth=json('depth'),walk=json('all-1280'),pair=json('compare'),run=json('run-1280-battle');
assert.deepEqual(pair.before,pair.after);
assert.equal(run.battles.length,4);assert(run.battles.every(f=>f.win&&f.catalog.length===f.spec.items.length));
const trials=[
  ['nest','活水与传递','1A 约 9.5 秒发动旱鲨牙。活水停止后的 9 点加上镜子转来的 4 点，共造成 13 点伤害。约 12 秒发动母鹈鹕，回心 4 L。','nest-960-thirteen','15 16 21 105'],
  ['split','传递给两件','同一摆法，首战约 11.1 秒先发动小丧钟，再发动旱鲨牙。两件各多打 4 点，依次造成 7 点和 13 点伤害。','split-960-second','104 105 15 16 34 24'],
  ['ember','破盾再传','首战 10.5 秒发动袖叉。13.33 秒护盾被击破，扑灯蛾重置割影灯的传递次数。袖叉再次造成 12 点伤害。','ember-960-wick','19 22 28 116'],
  ['pump','实抽悬钟','把捞尸钩拖到浮标钟左侧合并。7.5 秒后发动，实抽 11 L，造成 8 点伤害，强灌 15 L，悬钟 3 口。','pump-960-ring','35 41 42'],
  ['bloom','水退花开','首战约 11 秒，发动龙骨风箱抽干底水，回心 3 L。白蟹兰开花后，发动海蝎弩获得 11 点护盾。','bloom-960-flower','40 46 112 114'],
  ['shell','弩蟹破壳','底水达到 10 L 后发动海蝎弩。软壳胎让你用本次获得的 6 点护盾破壳，造成 10 点伤害并悬钟 3 口。','shell-960-peel','46 47 115'],
  ['last','最后一拍','两件都满时，遗嘱把绝唱门槛提高到 14 L。心血降至 14 L 时发动鲸落，造成 25 点伤害。','last-960-last','53 54 118'],
  ['bell','添钟断炮','勾印直战重炮。敌方器物亮环时点小丧钟，先悬钟 2 口，再震荡打断预警。钟声造成 2 点伤害，剩 1 口。','bell-960-result','34 24'],
  ['hook','截水与预警','勾印直战重炮。亮环时点接舷钩，重炮照常攻击，截取 8 L 排水注入己瓶。','hook-960-result','43'],
  ['needle','两心罗盘','勾印直战重炮。约 5.5 秒先点催命马刺，再点左侧的袖叉。己方流速升到 2.8 L/s，袖叉提供 6 点护盾。','needle-960-speed','51 22 117']
].map(([key,name,how,pic,ids])=>{
  const log=key+'-960';
  assert.equal(json(log).at(-1)[0],'offline');
  return {name,how,pic:pic+'.png',log:log+'.json',ids:ids.split(' ').map(Number),
    url:'demo.html?seed=24&desk=1&kit='+(key==='split'?'nest':key)+(['bell','hook','needle'].includes(key)?'&trial=1':'')}
});
const segments=json('effects/actions').takes;
const focus=require('./effects/names.cjs');
const rows=cards.map((v,i)=>{
  const filmed=segments.filter(t=>t.fired.includes(v.id)||t.used.includes(v.id));
  assert(filmed.length,'无实录像 '+v.id);
  const segment=(filmed.find(t=>focus[t.key][0]===v.tide)||filmed[0]).key;
  const test=checks[i],model=depth[i],input=walk[i];
  assert.equal(v.id,test.id);assert.equal(model.id,v.id);assert.equal(input[0],v.id);
  assert(input[1].startsWith(v.id+'~')&&input[2].includes(v.name));
  assert(test.assertions.length&&model.states.every(m=>!m.spent&&(v.relic||m.half&&m.full&&m.sub)));
  const live=trials.filter(t=>t.ids.includes(v.tide)).map(t=>[t.name,t.log]);
  if([15,16,22].includes(v.tide))live.unshift(['通关战报','run-1280-battle.json']);
  if(v.tide===113)live.push(['购入落位','buy-960.json']);
  if(v.tide===53)live.push(['旋转','shelf-960.json']);
  return {segment,id:v.id,name:v.name,desc:v.desc,terms:words.glossary(v).map(({key,full})=>({key,full})),note:v.note,w:v.w,h:v.h,cap:v.cap,port:v.port,source:v.source,uid:input[1],
    assertions:test.assertions,live,states:model.states.map(m=>[m.half,m.full,m.sub,m.spent])}
});
assert.equal(walk.at(-1)[0],'offline');
const html=read('review.html').replace('/*ROWS*/null',JSON.stringify(rows)).replace('/*TRIALS*/null',JSON.stringify(trials));
const file=path.join(here,'index.html');
if(process.argv.includes('--check'))assert.equal(html,read('index.html'));
else fs.writeFileSync(file,html);
console.log(rows.length,'ids,',rows.filter(r=>r.live.length).length,'with additional interaction evidence,',trials.length,'trials');
