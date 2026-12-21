'use strict';
// Pure text checks. Do not load or modify a scene, a save or an input file.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const items=path.join(__dirname,'../T-066-scene-art/records/2026-12-18-ebb-tide-items');
const cards=require(path.join(items,'catalog.cjs'));
const check=require(path.join(items,'wording-check.cjs'));
const words=Function(fs.readFileSync(path.join(items,'wording.js'),'utf8')+'\nreturn EbbWords')();
const item=tide=>cards.find(v=>v.tide===tide);
const keys=new Set(),catalogue=new Map();
let touches=0,upgrades=0;
for(const v of cards){
  const html=words.html(v,null,true);
  assert.equal(html.replace(/<[^>]*>/g,''),v.desc,v.id);
  const marked=[...html.matchAll(/data-term="([^"]+)"/g)].map(m=>m[1]);
  touches+=marked.length;
  for(const term of v.terms){
    for(const entry of [term,...(term.see||[])]){
      assert(/^[\u3400-\u9fff]{2}$/.test(entry.key)&&entry.full&&!/[*<>]|断流|剥壳/.test(entry.full),entry.key);
      assert.equal(catalogue.get(entry.key)??entry.full,entry.full);
      catalogue.set(entry.key,entry.full);
    }
    const related=words.glossary(v,term.key).map(t=>t.key);
    assert.equal(new Set(related).size,related.length);
    assert.equal(related[0],term.key);
  }
  assert.deepEqual(new Set(marked),new Set(v.terms.map(t=>t.key)),v.id);
  marked.forEach(k=>keys.add(k));
  for(const [field,text] of [['hit',n=>'造成 '+n+' 点伤害。'],['shield',n=>'获得 '+n+' 点护盾。']]){
    if(!v[field])continue;
    const next=words.clauses(v,{[field]:2});
    assert(next[0].includes(text(v[field]+2)),v.id);
    assert.equal(v.lines.join(''),v.desc,v.id);
    upgrades++;
  }
}
assert.equal(catalogue.size,29);
const related=(n,key)=>words.glossary(item(n),key).map(t=>t.key);
assert.deepEqual(related(34,'悬钟').slice(0,3),['悬钟','铜钟','钟声']);
assert.deepEqual(related(37,'敲钟').slice(0,3),['敲钟','铜钟','钟声']);
assert.deepEqual(related(24,'震荡').slice(0,2),['震荡','钟声']);
assert.deepEqual(related(113,'开花').slice(0,2),['开花','含苞']);
assert.deepEqual(related(113,'悬钟').slice(0,3),['悬钟','铜钟','钟声']);
assert.match(catalogue.get('铜钟'),/每瓶最多 5 口.*发动一次.*钟声/);
assert.match(catalogue.get('钟声'),/伤害。随后移除 1 口钟/);
assert.match(catalogue.get('开花'),/合拢.*重开.*一次.*凋谢/);
assert.match(catalogue.get('含苞'),/底水.*顶端.*只从上方淋水无效/);
assert.deepEqual(cards.filter(v=>v.desc.includes('活水')).map(v=>v.tide),[16,20,106]);
assert.deepEqual(cards.filter(v=>v.desc.includes('破壳')).map(v=>v.tide),[46,47,48,49,115]);
assert(!cards.some(v=>/断流|剥壳/.test(JSON.stringify(v))));
assert(item(15).terms.find(t=>t.key==='传递').full.includes('小火苗'));
const long=structuredClone(item(16));long.terms[0].key='活水增伤';
assert.throws(()=>check(long),/两个汉字/);
assert.deepEqual(cards.filter(v=>v.desc.includes('传递')).map(v=>v.tide),[15,17,18,19,104,105,116]);
assert.equal(words.clauses(item(16),{hit:2}).join(''),'造成 5 点伤害。靠活水蓄满后，若来水已停，改为造成 11 点伤害。');
assert.equal(words.clauses(item(46),{hit:2}).join(''),'造成 4 点伤害。破壳时，额外造成 8 点伤害。');
assert.equal(words.clauses(item(17),{shield:2})[1],item(17).lines[1]);
// Each deliberately bad variation must fail the production guard.
const rejected=[
  [16,'改为','额外'],[46,'额外','改为'],[23,'6 点','8 点'],
  [27,'获得 9 点护盾','造成 9 点护盾'],[26,'敌方','己方'],
  [104,'洁净时，',''],[107,'3 点','3'],[38,'额外造成','多打'],
  [16,'伤害','创击'],[19,'自身','对方'],[15,'下游最先发动的器物','下游器物'],
  [104,'两个不同的目标','同一目标'],[105,'水流方向不变。','水也转向。'],
  [116,'已满','任意'],[107,'器物','炉'],
  [34,'敌瓶','己瓶'],[35,'每强灌满 4 L','每强灌满 3 L'],[37,'敲钟 1 次','悬钟 1 口'],
  [38,'不触发钟声','触发钟声'],[55,'悬钟后敲钟','敲钟后悬钟'],
  [109,'因震荡','主动'],[110,'敌方发动','己方发动'],[113,'最先发动','所有发动'],
  [111,'完全离水','触水'],[112,'11 点','6 点'],[20,'来水已停','还有来水'],
  [106,'靠活水蓄满','靠底水蓄满'],[47,'破壳','剥壳']
];
for(const [tide,from,to] of rejected){
  const v=structuredClone(item(tide));
  v.lines=v.lines.map(s=>s.replace(from,to));
  v.desc=v.lines.join('');
  assert.notEqual(v.desc,item(tide).desc);
  assert.throws(()=>check(v),{code:'ERR_ASSERTION'},v.id);
}
console.log('PASS',cards.length,'cards,',catalogue.size,'terms,',keys.size,'on cards,',touches,'links,',upgrades,'refinements,',rejected.length,'rejections');
