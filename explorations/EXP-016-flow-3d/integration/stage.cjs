// Install into a private copy of the latest scene. Never run the generators
// here. The scene builder and the two downstream builders remain authoritative.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const base='20702484a773fa6483ff78aeffe82406d8b9223bc25183e57fccc1b4a4219f93';
const hash=src=>crypto.createHash('sha256').update(src).digest('hex');
const pack='docs/development/tasks/T-066-scene-art/records/2026-12-18-pack';
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8').replace(/\r\n/g,'\n');
const [folder,flag]=process.argv.slice(2);
assert(folder&&(!flag||flag==='--check'),'node stage.cjs <isolated-root> [--check]');
const target=path.resolve(folder,pack);
const build=path.join(target,'build.cjs'),flow=path.join(target,'flow-3d.js');
const src=fs.readFileSync(build,'utf8');
const hooks=read('build-hooks.cjs').trimEnd()+'\n';
const renderer=read('../prototypes/flow.js');
const marker='function stage(file,s){';
if(flag==='--check'){
  assert.equal(src.split(hooks+marker).length,2,'Missing or repeated table hooks');
  assert.equal(hash(src.replace(hooks+marker,marker)),base);
  assert.equal(fs.readFileSync(flow,'utf8').replace(/\r\n/g,'\n'),renderer);
  console.log('Scene hooks and renderer match.');
}else{
  assert.equal(hash(src),base);
  assert.equal(src.split(marker).length,2);
  const updated=src.replace(marker,()=>hooks+marker);
  new Function(updated);
  fs.writeFileSync(flow,renderer,{flag:'wx'});
  fs.writeFileSync(build,updated);
}
