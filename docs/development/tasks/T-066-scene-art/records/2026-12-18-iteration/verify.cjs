// From any directory: node verify.cjs. Only compare, never publish the trial builds.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {createRequire}=require('node:module');
const records=path.resolve(__dirname,'..');
const steps=[
  '2026-12-17-combat-ui','2026-12-17-vessels','2026-12-17-in-glass',
  '2026-12-17-heart-forms','2026-12-17-heart-scale','2026-12-17-preparation',
  '2026-12-18-pack'
];
const outputs=new Map();
const expected=new Set(steps.map(step=>path.join(records,step,'index.html')));
expected.add(path.join(records,steps.at(-1),'demo.html'));

// Use the existing builders in order. A downstream page reads any regenerated
// upstream page from memory, so a stale intermediate cannot hide a missed change.
const io={
  readFileSync(file,enc){
    const data=outputs.get(path.resolve(file));
    if(!data)return fs.readFileSync(file,enc);
    return enc?data.toString(enc):data;
  },
  writeFileSync(file,data){
    const dest=path.resolve(file);
    if(!expected.has(dest)||outputs.has(dest))throw Error('请核对组装输出 '+dest);
    outputs.set(dest,Buffer.from(data));
  }
};
for(const step of steps){
  const dir=path.join(records,step),source=path.join(dir,'build.cjs');
  const local=createRequire(source);
  function load(id){
    if(id==='node:fs')return io;
    if(id==='node:path'||id.endsWith('ritual-build.cjs'))return local(id);
    throw Error('组装器新增依赖，请核对 '+id);
  }
  Function('require','__dirname','console',fs.readFileSync(source,'utf8'))(load,dir,{log(){}});
}
for(const file of expected){
  const data=outputs.get(file);
  if(!data)throw Error('未能组装 '+file);
  const status=!fs.existsSync(file)?'MISSING':data.equals(fs.readFileSync(file))?'OK':'DIFF';
  const digest=createHash('sha256').update(data).digest('hex').slice(0,16);
  console.log(status,digest,path.relative(records,file));
  if(status!=='OK')process.exitCode=1;
}
if(process.exitCode)console.error('存在差异。请从首个不一致的源件或中间页核查。未覆盖工作区文件。');
