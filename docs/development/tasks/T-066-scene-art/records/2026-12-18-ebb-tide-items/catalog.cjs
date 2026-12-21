'use strict';
// Card display is authored once. The engine no longer parses Chinese sentences.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=require('./base.cjs');
const content=path.resolve(__dirname,'../../../../../../workspaces/gameplay-content/content');
const read=file=>fs.readFileSync(path.resolve(content,file),'utf8').replace(/\r/g,'');
const index=read('locations/ebb-tide.md'),lex=read('lexicon/03-ebb-tide.md');
const glossary=new Map(),links=new Map();
for(const [,key,short,full] of lex.matchAll(/^\| \*\*([^*]+)\*\* \| ([^|\n]+) \| ([^|\n]+) \|$/gm)){
  assert(!glossary.has(key),'词条重复 '+key);
  assert(/^[\u3400-\u9fff]{2}$/.test(key)&&!/[<>]/.test(short+full),'词条用两个汉字，释义用纯文本 '+key);
  // A bold reference in a definition also opens its explanation, in reading order.
  const related=[];
  const plain=full.replace(/\*\*([^*]+)\*\*/g,(_,name)=>{related.push(name);return name});
  assert(!/[*]/.test(plain+short),'词条标记未配对 '+key);
  glossary.set(key,{key,short,full:plain});
  links.set(key,related);
}
for(const t of glossary.values()){
  const see=new Map();
  function collect(key,stack){
    assert(!stack.includes(key),'词条循环 '+[...stack,key].join(' → '));
    assert(glossary.has(key),'缺少关联词条 '+key);
    if(see.has(key))return;
    const {full}=glossary.get(key);
    see.set(key,{key,full});
    for(const next of links.get(key))collect(next,[...stack,key]);
  }
  for(const key of links.get(t.key))collect(key,[t.key]);
  if(see.size)t.see=[...see.values()];
}
const items=[];
for(const [,id,name,link,use,pool,tickets] of index.matchAll(/^\| \[((?:VSL|RLC)-\d+) · (.+?)\]\((.+?)\) \| (.*?) \| ([CDS]) \| (\d+) \|/gm)){
  const file=path.join('locations',link),s=read(file);
  assert(s.includes('| 稳定编号 | '+String.fromCharCode(96)+id+String.fromCharCode(96))&&s.includes('\n# '+name+'\n'),id);
  const detail=s.split('## 深度设计')[1].split('## 关系')[0];
  const [,w,h,volume,port]=detail.replaceAll('**','').match(/占格 (\d)×(\d)　(?:需水 (\d+) L　满溢|生效条件) (.+)/);
  const relic=pool==='S',tide=Number(id.slice(4))+(relic?100:0),cap=+volume||0;
  // Only the first quote belongs to the player. Review notes are separate quotes.
  const raw=detail.split('\n\n').find(t=>t.startsWith('> '));
  assert(raw&&!raw.includes('****'),id+' 检查首段引用和词条标记');
  const lines=raw.split('\n>\n').map(t=>t.slice(2).replaceAll('**',''));
  const desc=lines.join(''),note=detail.match(/^\*\*补充\*\*　(.+)$/m)?.[1]||'';
  const keys=new Set([...raw.matchAll(/\*\*([^*\n]+)\*\*/g)].map(m=>m[1]));
  for(const key of keys)assert(glossary.has(key),id+' 缺词条 '+key);
  for(const key of glossary.keys())if(desc.includes(key))assert(keys.has(key),id+' 未标出 '+key);
  const terms=[...glossary.values()].filter(t=>keys.has(t.key));
  const idea=s.split('## 基础设计')[1].split('## 深度设计')[0].trim().replaceAll('**','').replace(/\[([^\]]+)\]\(.+?\)/g,'$1');
  const card={id,name,tide,w:+w,h:+h,cap,relic,port,use,desc,lines,note,terms,idea,pool,tickets:+tickets,
    wide:w*h>1,price:({C:8,D:14,S:16})[pool],source:file.replaceAll('\\','/')};
  if(!relic){
    const b=base[tide];
    assert(b,id+' 缺少试玩参数');
    Object.assign(card,b);
    assert.equal(!!b.spout,port.includes('斜'),id);
    assert.equal(!!b.locked,port.includes('固定'),id);
    if(b.spout)assert.equal(b.spout,port.includes('左')?-1:1,id);
  }
  assert.equal(!cap,relic);
  require('./wording-check.cjs')(card);
  items.push(card);
}
items.sort((a,b)=>a.tide-b.tide);
assert.deepEqual(items.map(v=>v.tide),Array.from({length:56},(_,i)=>i<41?i+15:i+63));
module.exports=items;
