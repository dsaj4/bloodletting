'use strict';
const assert=require('node:assert/strict');
// Guard the rendering against the model, never derive game behaviour from a sentence.
module.exports=function check(v){
  const {id,lines,desc,terms,note}=v;
  const expect=(value,why)=>assert(value,id+' '+why);
  expect(lines.length<=3&&lines.every(s=>/^[^<>*|\n]+。$/.test(s)),'每段写成完整短句');
  expect(!/[<>*|\n]/.test(note),'补充文字仅允许纯文本');
  expect(!/点下|本手|照常打|多打|改打|打出|一根芯|印痕|我方|再回心|点盾|另外|也能换/.test(desc),'检查非标准动作');
  expect(terms.length,'未关联词条');
  const prose=[desc,note,v.use,v.port,v.idea,...terms.flatMap(t=>[t.short,t.full])].join('\n');
  expect(!/炉|创击|嗜血转化|漫溢倒灌|传灯|取火|接火|灯芯|借火|换芯|折火|开灯|点灯|原印|浸没抽满|含卤|实伤回心|断流|剥壳/.test(prose),'仍有旧用语');
  expect(terms.every(t=>/^[\u3400-\u9fff]{2}$/.test(t.key)),'词条须为两个汉字');
  if([15,17,18,19].includes(v.tide)){
    expect(lines[1].startsWith('传递　')&&desc.includes('下游最先发动的器物'),'传递须写清受益顺序');
    expect(desc.includes(({15:'4 点伤害',17:'5 点护盾',18:'7 L',19:'50%'})[v.tide]),'传递量');
  }
  if(v.tide===19)expect(desc.includes('自身基础伤害')&&desc.includes('8 点伤害'),'传递的计算方向与上限');
  if(v.tide===104)expect(desc.includes('两个不同的目标'),'两个目标各领一次');
  if(v.tide===105)expect(desc.includes('左右')&&desc.includes('水流方向不变'),'不能改变水流');
  if(v.tide===116)expect(desc.includes('击破')&&desc.includes('已满')&&desc.includes('再次传递'),'重置条件');
  expect(!/\d(?![\d.%]| (?:点|秒|L|次|口))/.test(desc),'数值缺单位或空格');
  expect(!/改为额外|额外改为|改为再|改为多/.test(desc),'区分替换与追加');
  expect(!/获得 \d+ 点伤害|造成 \d+ 点护盾|回心 \d+ 点/.test(desc),'动作和单位不匹配');
  expect(terms.every(t=>desc.includes(t.key)&&t.full&&t.short),'词条未出现在卡面或没有解释');
  if([16,20,106].includes(v.tide))expect(desc.includes('靠活水蓄满')&&desc.includes('来水已停'),'活水来源和停水条件缺一不可');
  if(v.tide===35)expect(desc.includes('本次每强灌满 4 L，在敌瓶悬钟 1 口。'),'悬钟按合计强灌量算');
  if(v.tide===38)expect(desc.includes('摘下敌瓶所有铜钟，不触发钟声。每口额外造成 2 点伤害。'),'摘下铜钟不敲钟');
  if(v.tide===47)expect(desc.includes('破壳时，在敌瓶悬钟 3 口。'),'核对破壳悬钟');
  if(v.tide===55)expect(desc.includes('绝唱时，悬钟后敲钟 2 次。'),'先挂后敲，次数不能写成口数');
  if(v.tide===109)expect(desc.includes('因震荡而敲钟')&&desc.includes('不移除铜钟'),'只有震荡敲钟才保留铜钟');
  if(v.tide===110)expect(desc.includes('敌方发动器物触发的钟声可穿盾'),'仅敌方发动触发的钟声穿盾');
  if(v.relic){
    if(v.port==='开花'){
      expect(lines[0]==='底水淹没时含苞，完全离水时开花。','先含苞再开花');
      const bonus={111:'额外造成 6 点伤害',112:'额外获得 11 点护盾',113:'在敌瓶悬钟 3 口'}[v.tide];
      expect(lines[1]==='最先发动的受照器物'+bonus+'。','同一朵花只给最先发动的一件');
    }
    if(['洁净','浸血'].includes(v.port))expect(desc.startsWith(v.port),'漏写生效条件');
    return;
  }
  const forms={
    hit:n=>'造成 '+n+' 点伤害。',shield:n=>'获得 '+n+' 点护盾。',mend:n=>'回心 '+n+' L。',
    flood:n=>'向敌瓶强灌 '+n+' L。',quake:n=>'震荡敌方器物 '+n+' L。',drain:n=>'抽水 '+n+' L。',
    bells:n=>'在敌瓶悬钟 '+n+' 口。'
  };
  const actions=Object.keys(forms).filter(key=>v[key]).map(key=>forms[key](v[key]));
  if(v.tide===37)actions.push('敲钟 1 次。'); // Active toll is resolved by combat.js.
  expect(actions.length&&actions.sort().join('')===lines[0].match(/[^。]+。/g).sort().join(''),'基础段与试玩参数不一致');
  if(v.own||v.flow){
    const n=v.own||v.flow;
    expect(lines[1]==='对'+(v.own?'己':'敌')+'方施加'+(n>0?'割裂，流速提高 ':'凝血，流速降低 ')+Math.abs(n)+' L/s，持续 4 秒。','核对流速、目标和持续时间');
  }
  for(const [field,label] of [['spill','倒灌'],['vamp','吸血']])if(v[field])expect(desc.includes('本次'+label+' '+100*v[field]+'%'),label);
  if(v.surge)expect(desc.includes('提高 '+100*v.surge+'%'), '浸没增幅');
  if(v.pierce)expect(desc.includes('本次造成的伤害全部穿盾'),'作用范围');
  const condition={
    16:'靠活水蓄满后，若来水已停，改为造成 9 点伤害。',21:'择食时，改为回心 4 L。',27:'预警时，改为回心 4 L。',
    45:'改为造成 8 点伤害。',46:'破壳时，额外造成 8 点伤害。',53:'绝唱时，改为造成 25 点伤害。'
  }[v.tide];
  if(condition)expect(desc.includes(condition),'条件数值或叠加方式有误');
};
