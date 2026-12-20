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
const keys=new Set();
let touches=0,upgrades=0;
for(const v of cards){
  const html=words.html(v,null,true);
  assert.equal(html.replace(/<[^>]*>/g,''),v.desc,v.id);
  const marked=[...html.matchAll(/data-term="([^"]+)"/g)].map(m=>m[1]);
  touches+=marked.length;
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
assert.equal(keys.size,26);
assert(item(15).terms.find(t=>t.key==='传递').full.includes('小火苗'));
const long=structuredClone(item(16));long.terms[0].key='断流增伤';
assert.throws(()=>check(long),/两个汉字/);
assert.deepEqual(cards.filter(v=>v.desc.includes('传递')).map(v=>v.tide),[15,17,18,19,104,105,116]);
assert.equal(words.clauses(item(16),{hit:2}).join(''),'造成 5 点伤害。断流时，改为造成 11 点伤害。');
assert.equal(words.clauses(item(46),{hit:2}).join(''),'造成 4 点伤害。剥壳时，额外造成 8 点伤害。');
assert.equal(words.clauses(item(17),{shield:2})[1],item(17).lines[1]);
// Each deliberately bad variation must fail the production guard.
const rejected=[
  [16,'改为','额外'],[46,'额外','改为'],[23,'6 点','8 点'],
  [27,'获得 9 点护盾','造成 9 点护盾'],[26,'敌方','己方'],
  [104,'洁净时，',''],[107,'3 点','3'],[38,'额外造成','多打'],
  [16,'伤害','创击'],[19,'自身','对方'],[15,'下游最先发动的器物','下游器物'],
  [104,'两个不同的目标','同一目标'],[105,'水流方向不变。','水也转向。'],
  [116,'已满','任意'],[107,'器物','炉']
];
for(const [tide,from,to] of rejected){
  const v=structuredClone(item(tide));
  v.lines=v.lines.map(s=>s.replace(from,to));
  v.desc=v.lines.join('');
  assert.notEqual(v.desc,item(tide).desc);
  assert.throws(()=>check(v),{code:'ERR_ASSERTION'},v.id);
}
console.log('PASS',cards.length,'cards,',keys.size,'terms,',touches,'links,',upgrades,'refinements,',rejected.length,'rejections');
