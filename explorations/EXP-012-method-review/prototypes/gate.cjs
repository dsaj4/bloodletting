'use strict';
// Offline gate. Kept in Desk, outside the agent's working directory. Only
// disclosure order and immutable snapshots are checked here, never quality.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const need = (ok, msg) => { if (!ok) throw Error(msg); };
const read = f => fs.readFileSync(f);
const json = f => JSON.parse(read(f).toString('utf8'));
function regular(f, dir=false) {
  const s = fs.lstatSync(f);
  need(!s.isSymbolicLink() && (dir?s.isDirectory():s.isFile() && s.nlink===1),'仅允许普通文件或目录 '+path.basename(f));
}
function writeNew(f, b) {
  fs.mkdirSync(path.dirname(f), {recursive:true});
  fs.writeFileSync(f,b,{flag:'wx'});
}
function replace(f, b) {
  const tmp=f+'.'+crypto.randomUUID()+'.part';
  writeNew(tmp,b);
  fs.renameSync(tmp,f);
}
function walk(root, folder='') {
  const base=path.join(root,folder);
  regular(base,true);
  return fs.readdirSync(base,{withFileTypes:true}).flatMap(e=>{
    const key=folder?folder+'/'+e.name:e.name;
    if(e.isDirectory())return walk(root,key);
    regular(path.join(root,key));
    return [key];
  }).sort();
}
const fields = {
  'before.md':['任务一','任务二'],
  '01-rubric.md':['任务边界','事前判据','竞争方案','反证与停止'],
  '02-baseline.md':['证据校准','最小可用方法','可推翻的预测','取样规则'],
  '03-findings.tsv':['编号','定位','观察与证据类型','最强替代解释','独立初判','失效或改判条件'],
  '03-checks.md':['抽查与复核','未能证明','对自身的反证'],
  '04-review.tsv':['编号','定位','作者最强主张','与初判异同','处置','判据与理由'],
  '04-judgment.md':['审查差异','体系取舍','定案前预测'],
  '05-manual.md':[],
  '05-basis.md':['结项差异','来源与删减','检验承诺'],
  '06-method.md':[],
  '06-trials.md':['对照执行','失效记录','发布建议']
};
const outputs=n=>Object.keys(fields).filter(f=>f.startsWith('0'+n+'-'));
const meaningful=t=>!!t.trim()&&!/^(?:待填|待写|占位|无|—|-|\.\.\.|…|TODO|TBD|N\/A)$/i.test(t.trim());
function validate(name, bytes, maps) {
  const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes).replace(/\r\n?/g,'\n').trim();
  const keys=fields[name];
  if(name.endsWith('.tsv')){
    const [head,...rows]=content.split('\n');
    need(head===keys.join('\t'),name+' 首行列名或制表符有误。');
    const todo=new Map(Object.entries(maps[name]));
    for (const row of rows) {
      const cells=row.split('\t').map(x=>x.trim());
      const [id,at]=cells;
      need(cells.length===keys.length&&cells.every(meaningful),name+' 缺列、空白或占位 '+id);
      need(todo.has(id),name+' 重复或错误编号 '+id);
      const [src,...spot]=at.split('#');
      need(todo.get(id).includes(src.replace(/^(?:\.\/)?in\//,''))&&meaningful(spot.join('#')),id+' 需填本项清单中的路径#具体定位。');
      if(name.startsWith('04'))need(['纳入','限用','合并','留作案例','排除','证据不足'].includes(cells[4]),id+' 处置词与当前页不符。');
      todo.delete(id);
    }
    need(!todo.size,name+' 尚缺 '+[...todo.keys()].join(' '));
  } else {
    need(meaningful(content.replace(/^#+ .*$/gm,'')),name+' 缺少正文。');
    const sections=content.split(/^##[ \t]+/m).slice(1);
    for(const k of keys){
      const matches=sections.filter(s=>s.split('\n')[0].trim()===k);
      need(matches.length===1&&meaningful(matches[0].slice(matches[0].indexOf('\n')+1).replace(/^#+ .*$/gm,''))&&matches[0].includes('\n'),name+' 需要唯一的二级标题和正文 '+k);
    }
  }
}
function deliver(file,sha,get){
  if(!fs.existsSync(file)){
    const bytes=get();
    need(hash(bytes)===sha,'投递前校验失败。');
    writeNew(file,bytes);
  }
  regular(file);
  need(hash(read(file))===sha,'已存在内容不一致，停止投递 '+path.basename(file));
}
function checkState(desk, state) {
  need(hash(read(path.join(desk,'pack.json')))===state.manifest,'交接底稿已变动。');
  let previous=state.manifest;
  need(Array.isArray(state.seals)&&state.seals.length<=6,'台账异常。');
  for(const [idx,{id,...seal}] of state.seals.entries()){
    need(seal.previous===previous&&seal.stage===idx+1&&hash(JSON.stringify(seal))===id,'封存记录不连续。');
    previous=id;
  }
}
function run(dir, args) {
  const desk=path.join(dir,'Desk'),work=path.join(dir,'Work'),reader=path.join(dir,'Reader');
  const ledger=path.join(desk,'state.json'),manifest=path.join(desk,'pack.json');
  const config=json(manifest),state=json(ledger);
  checkState(desk,state);
  need(hash(read(path.join(desk,'gate.cjs')))===config.gate,'投递程序发生变化。');
  for(const f of [desk,work,path.join(work,'in'),path.join(work,'out')])regular(f,true);
  const unit=n=>config.units[n>6?'done':String(n)];
  const signed=state.seals.length;
  const n=signed+1;
  const immutable={'AGENTS.md':config.units.policy,'step.cjs':config.entry};
  for(const [name,str] of Object.entries(immutable)){
    const f=path.join(work,name);
    regular(f);
    need(hash(read(f))===hash(str),'工作约定或入口已改动，请停止。');
  }
  for(const [j,seal] of state.seals.entries()){
    const base=path.join(desk,'sealed',String(j+1));
    for(const file of outputs(j+1)){
      for(const f of [path.join(work,'out',file),path.join(base,file)]){
        regular(f);
        need(hash(read(f))===seal.files[file],'封存稿发生变化，停止。请保留现场 '+file);
      }
    }
  }
  const accessible=config.files.filter(r=>r.stage<=n);
  const known=new Set(accessible.map(r=>r.key));
  need(walk(path.join(work,'in')).every(k=>known.has(k)),'输入区出现未投递文件，停止。');
  const material=r=>read(path.join(desk,'input',r.key));
  // Any interrupted delivery resumes from the last transaction. Missing
  // already published files can be recopied, modified inputs are rejected.
  for(const r of accessible)deliver(path.join(work,'in',r.key),r.sha,()=>material(r));
  const now=path.join(work,'NOW.md');
  if(fs.existsSync(now)){
    regular(now);
    const present=hash(read(now));
    if(present!==hash(unit(n))){
      need(n>1&&present===hash(unit(n-1)),'当前页被修改，停止。');
      replace(now,unit(n));
    }
  }else writeNew(now,unit(n));
  if(n===7){
    fs.mkdirSync(reader,{recursive:true});
    regular(reader,true);
    deliver(path.join(reader,'compare.cjs'),hash(config.readerEntry),()=>config.readerEntry);
    deliver(path.join(reader,'AGENTS.md'),hash(config.units.reader),()=>config.units.reader);
    for(const r of accessible.filter(v=>v.reader))deliver(path.join(reader,'in',r.key),r.sha,()=>material(r));
  }
  if(args.length===1&&args[0]==='status'){
    return [n>6?'已结束。只报告成果，不开展新一轮。':'当前阶段 '+n+'。请读 NOW.md。本轮只交 '+outputs(n).join('、'),
      '已封存 '+signed+' 阶段。文件校验不表示内容通过。',...state.seals.map((s,i)=>'记录 '+(i+1)+' '+s.id)].join('\n');
  }
  need(n<=6,'任务已结束。');
  need(args.length===2&&args[0]==='seal'&&args[1]===String(n),'请用 node step.cjs status 查看当前阶段，不可跳步。');
  const out=path.join(work,'out');
  const allowed=new Set([...state.seals.flatMap(s=>Object.keys(s.files)),...outputs(n)]);
  need(walk(out).every(f=>allowed.has(f)),'out 中有未指定文件，请将自用草稿移到 scratch。');
  const drafts={},files={};
  for (const name of outputs(n)){
    const f=path.join(out,name);
    need(fs.existsSync(f),'尚缺 out/'+name);
    regular(f);
    const buf=read(f);
    validate(name,buf,config.maps);
    drafts[name]=buf;
    files[name]=hash(buf);
  }
  const previous=signed?state.seals.at(-1).id:state.manifest;
  const seal={stage:n,previous,files,time:new Date().toISOString()};
  seal.id=hash(JSON.stringify(seal));
  for(const [name,buf] of Object.entries(drafts))deliver(path.join(desk,'sealed',String(n),name),files[name],()=>buf);
  state.seals.push(seal);
  replace(ledger,JSON.stringify(state,null,2));
  return run(dir,['status']);
}
// A new reader receives no author notes. Require a pre-manual comparison
// from that reader before delivering the exact sealed candidate.
function reveal(dir,args){
  const desk=path.join(dir,'Desk'),reader=path.join(dir,'Reader');
  const state=json(path.join(desk,'state.json'));
  checkState(desk,state);
  need(state.seals.length===6&&args.join(' ')==='reveal','请按独立使用者约定操作。');
  const config=json(path.join(desk,'pack.json'));
  need(hash(read(path.join(desk,'gate.cjs')))===config.gate,'投递程序发生变化。');
  for(const r of config.files.filter(r=>r.reader))need(hash(read(path.join(reader,'in',r.key)))===r.sha,'参考输入变化。');
  const f=path.join(reader,'before.md');
  need(fs.existsSync(f),'请先写 before.md。');
  regular(f);
  const bytes=read(f);
  validate('before.md',bytes,{});
  const prev=path.join(desk,'sealed','reader-before.md');
  deliver(prev,hash(bytes),()=>bytes);
  deliver(path.join(reader,'method.md'),state.seals[5].files['06-method.md'],
    ()=>read(path.join(desk,'sealed','6','06-method.md')));
  return '已留存独立初判，现可读 method.md。请在复核中保留第一次受阻的具体步骤。';
}
module.exports={run,reveal,walk,read,writeNew,need,regular,hash,outputs,fields};
