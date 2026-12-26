import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createServer} from '../workbench/server.mjs';
import {loadConfig,plan,prepare,status,verify,collect,handoff,unpack,hash,shelf,project} from './batch.mjs';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const image=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+s9WQAAAAASUVORK5CYII=','base64');
function fixture(t){
 const parent=fs.mkdtempSync(path.join(os.tmpdir(),'bloodletting-lab-'));
 const root=path.join(parent,'repo'),runs=path.join(parent,'runs');
 t.after(()=>{
  assert.equal(path.dirname(parent),path.resolve(os.tmpdir()));
  assert.ok(path.basename(parent).startsWith('bloodletting-lab-'));
  fs.rmSync(parent,{recursive:true,force:true,maxRetries:3});
 });
 // Use the example's path contract, without assigning approval to any live draft.
 for(const {path:f,audience} of read(path.join(project,'docs/proposals/parallel-development/inputs.example.json')).entries){
  const file=path.join(root,f);
  fs.mkdirSync(path.dirname(file),{recursive:true});
  if(/^S\d+$/.test(audience)){
   fs.copyFileSync(path.join(project,f),file);
  }else{
   fs.writeFileSync(file,[
    '---','title: 试验样本 '+path.basename(f),'review: 已通过','---',
    '测试用输入，保留[正文](rules.md)，去掉外链 https://example.com 和 ![示例](image.png)。'
   ].join('\n'));
  }
 }
 const config=loadConfig();
 return {root,runs,config,build:()=>prepare(config,runs,root)};
}
test('pending rule and card drafts each block dispatch before any output',t=>{
 const {config,root,runs,build}=fixture(t);
 const {sources}=plan(config,root);
 for(const id of ['rule-02','VSL-0002']){
  const file=path.join(root,sources.find(s=>s.id===id).source);
  const sample=fs.readFileSync(file,'utf8');
  fs.writeFileSync(file,sample.replace('review: 已通过','review: 待审阅'));
  assert.throws(build,/来源未获审阅/);
  assert.equal(fs.existsSync(runs),false);
  fs.writeFileSync(file,sample);
 }
});
function mock(dir,j){
 const work=path.join(dir,j.route,j.id);
 const file=path.join(work,'receipt.json'),r=read(file);
 const save=()=>fs.writeFileSync(file,JSON.stringify(r));
 Object.assign(r,{owner:'tester103',actualInputs:'task package only',commands:'node src/main.js',environment:'node 24',limitations:'fixture only',minutes:2,status:'submitted',entry:'src/main.js',files:['src/main.js','evidence/shot.png'],preview:'evidence/shot.png'});
 r.observations.forEach(o=>o.result='fixture observation');
 fs.writeFileSync(path.join(work,r.entry),'// fixture\n');fs.writeFileSync(path.join(work,r.preview),image);
 save();return {r,save,work};
}
test('dispatch-only allows a minimal receipt and skips lead review materials',t=>{
 const {root,config,build}=fixture(t);
 config.routes.length=1;config.variants.length=1;config.dispatchOnly=true;
 const dir=build(),[j]=verify(dir,root).jobs;
 const {r,save}=mock(dir,j);
 assert.equal(fs.existsSync(path.join(dir,j.route,'control','handoff.json')),false);
 for(const key of ['actualInputs','commands','environment','limitations','observations'])delete r[key];
 r.files.pop();save();assert.throws(()=>collect(dir,j.id,root),/预览/);
 r.files.push(r.preview);save();assert.equal(collect(dir,j.id,root).files,2);
});
test('dry run, typed sources, unique jobs, independent waves and bounded ports',t=>{
 const {root,runs,config}=fixture(t);
 const p=plan(config,root);
 assert.equal(p.jobs.length,9);assert.equal(p.sources.length,16);
 assert.equal(p.jobs[3].wave,2);assert.equal(new Set(p.jobs.map(j=>j.port)).size,9);
 assert.equal(fs.existsSync(runs),false);assert.equal(fs.existsSync(path.join(root,shelf)),false);
 assert.throws(()=>prepare(config,path.join(root,'self'),root),/项目外/);
 assert.throws(()=>plan({...config,content:['../../../']},root),/编号/);
 assert.throws(()=>plan({...config,variants:config.variants.concat(config.variants[0])},root),/重复/);
 assert.throws(()=>plan({...config,budget:{...config.budget,firstPort:65535}},root),/端口/);
});
test('freeze exports only the assigned prose, protects input and manifest, retry gets independent identity',t=>{
 const {root,config,build}=fixture(t);
 config.variants[0].routes=['R01'];config.variants[1].routes=['R02'];
 config.variants[2]={...config.variants[2],routes:['R03'],style:'FREE'};
 const dir=build(),p=verify(dir,root);
 assert.throws(build,/已存在/);
 assert.equal(status(dir,root).length,3);
 for(const j of p.jobs)for(const sub of [j.id,'control']){
  const base=path.join(dir,j.route,sub,'input'),names=fs.readdirSync(base);
  assert.deepEqual(names.filter(n=>n.startsWith('S0')),j.style==='FREE'?[]:[j.style+'.txt']);
  assert.ok(names.every(n=>n.endsWith('.txt')||n==='events.json'));
  for(const n of names)assert.doesNotMatch(fs.readFileSync(path.join(base,n),'utf8'),/https?:\/\/|!\[|\.png\b|workspaces\//i);
 }
 const f=path.join(dir,'R01/control/input/extra.txt');
 fs.writeFileSync(f,'foreign');
 assert.throws(()=>verify(dir,root),/额外/);fs.unlinkSync(f);
 const g=path.join(dir,'R01/control/input/GDD.txt');
 fs.chmodSync(g,0o644);fs.appendFileSync(g,'bad');assert.throws(()=>verify(dir,root),/已变化/);
 const [a,b]=p.jobs;
 mock(dir,a);mock(dir,b);
 assert.throws(()=>collect(dir,a.id,root),/已变化/);
 assert.equal(collect(dir,b.id,root).status,'submitted');
 config.batch='B02';config.variants[0].attempt=2;
 const next=build();assert.match(verify(next,root).jobs[0].id,/^B02-.*-A02$/);
 const manifest=path.join(next,'batch.json');fs.chmodSync(manifest,0o644);fs.appendFileSync(manifest,' ');
 assert.throws(()=>verify(next,root),/清单/);
});
test('receipts reject swaps, gaps, traversal and fake media, keep terminal failures, restore by digest',t=>{
 const {root,runs,build}=fixture(t);
 const dir=build(),{jobs:[a,b]}=verify(dir,root);
 assert.throws(()=>collect(dir,a.id,root),/未提交/);
 const {work,r,save}=mock(dir,a);
 r.id=b.id;save();assert.throws(()=>collect(dir,a.id,root),/身份/);r.id=a.id;
 r.files.push('src/../receipt.json');save();assert.throws(()=>collect(dir,a.id,root),/越界/);r.files.pop();
 const obs=r.observations.pop();save();assert.throws(()=>collect(dir,a.id,root),/观察点/);r.observations.push(obs);save();
 fs.writeFileSync(path.join(work,r.preview),'fake');assert.throws(()=>collect(dir,a.id,root),/预览内容/);
 fs.writeFileSync(path.join(work,r.preview),image);
 assert.equal(collect(dir,a.id,root).files,2);assert.throws(()=>collect(dir,a.id,root),/已收件/);
 const dest=unpack('B01',a.id,path.join(runs,'restored'),root);
 assert.deepEqual(fs.readFileSync(path.join(dest,r.preview)),image);
 assert.throws(()=>unpack('B01',a.id,dest,root),/新目录/);
 const obj=path.join(root,shelf,'B01',a.id,'objects',hash(image)+'.bin');
 fs.chmodSync(obj,0o644);fs.appendFileSync(obj,'bad');
 assert.throws(()=>unpack('B01',a.id,path.join(runs,'bad'),root),/校验失败/);
 const fail=mock(dir,b);Object.assign(fail.r,{status:'failed',files:[]});fail.save();
 assert.throws(()=>collect(dir,b.id,root),/失败原因/);
 fail.r.failure='timeout';fail.save();assert.equal(collect(dir,b.id,root).status,'failed');
 assert.equal(status(dir,root)[1].status,'archived');
});
test('handoff requires filed results and per-job evidence, cannot recommend another route',t=>{
 const {config,root,build}=fixture(t);config.variants.length=1;
 const dir=build(),p=verify(dir,root),[a,b]=p.jobs;
 const f=path.join(dir,'R01/control/handoff.json'),h=read(f);
 Object.assign(h,{owner:'lead',understanding:'player tradeoffs',next:'repeat',recommended:b.id,component:'glass'});
 const save=()=>fs.writeFileSync(f,JSON.stringify(h));save();
 assert.throws(()=>handoff(dir,'R01',root),/未收件/);
 mock(dir,a);collect(dir,a.id,root);
 assert.throws(()=>handoff(dir,'R01',root),/复验/);
 Object.assign(h.evidence[0],{rebuild:'ok',behavior:'unchecked',sources:'own'});save();
 assert.throws(()=>handoff(dir,'R01',root),/推荐/);
 h.recommended=a.id;save();assert.equal(handoff(dir,'R01',root).recommended,a.id);
 assert.throws(()=>handoff(dir,'R01',root),/EEXIST/);
 assert.equal(read(path.join(root,shelf,'B01','freeze.json')).texts['GDD.txt'],p.texts['GDD.txt']);
});
test('local API hides identity, supports media ranges, rejects cross-origin and stale revisions, retains prior notes',async t=>{
 const {root,build}=fixture(t),dir=build(),{jobs:[a]}=verify(dir,root);
 mock(dir,a);collect(dir,a.id,root);
 const server=createServer(root);await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 t.after(()=>server.close());
 const origin='http://127.0.0.1:'+server.address().port;
 const api=(url,opt)=>fetch(origin+'/lab/api/'+url,opt);
 assert.equal((await fetch(origin+'/lab/')).status,200);
 const board=async(open=false)=>(await api('board?batch=B01'+(open?'&reveal=yes':''))).json();
 const blind=await board();assert.doesNotMatch(JSON.stringify(blind),/tester103|R01|receipt|\.js/);
 assert.equal((await board(true)).items.find(i=>i.key===a.key).details.receipt.owner,'tester103');
 const url='media?batch=B01&key='+a.key;
 const part=await api(url,{headers:{Range:'bytes=1-4'}});assert.equal(part.status,206);assert.deepEqual(Buffer.from(await part.arrayBuffer()),image.subarray(1,5));
 assert.equal((await api(url,{headers:{Range:'bytes=900-'}})).status,416);
 assert.equal((await api('media?batch=B01&key=../oops')).status,404);
 const write=(version,site=origin,revealed=false)=>api('review',{method:'POST',headers:{Origin:site,'Content-Type':'application/json'},body:JSON.stringify({version,batch:'B01',key:a.key,time:0,choice:'复测',component:'glass',note:revealed?'tester103':'original',revealed})});
 assert.equal((await write(0,'https://example.org')).status,403);
 assert.equal((await write(0)).status,200);assert.equal((await write(0)).status,409);
 assert.equal((await write(1,origin,true)).status,200);
 assert.equal((await board(true)).history.length,2);
 assert.equal((await board()).history.length,1);assert.equal((await board()).version,2);
 assert.doesNotMatch(JSON.stringify(await board()),/tester103/);
});
