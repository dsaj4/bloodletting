"""Reuse the handoff inventory. Default is read-only. Never extract over the workspace."""
from pathlib import Path
import hashlib, json, subprocess, sys, zipfile

here=Path(__file__).resolve().parent
root=here.parents[5]
prev=here.parent/'2026-12-18-iteration'
target=here/'before.zip'
sha=lambda b:hashlib.sha256(b).hexdigest()

with zipfile.ZipFile(prev/'iteration-source.zip') as old:
    start=json.loads(old.read('manifest.json'))
    for path,digest in start['inputs'].items():
        assert sha(old.read(path))==digest,path

if '--create' in sys.argv:
    snapshot=dict(start)
    snapshot['purpose']='T-066 ebb tide before. 112 build inputs and SHA-256 for 9 upstream files and 8 outputs. Art references and test evidence are separate.'
    for key in ['inputs','results']:
        snapshot[key]={name:sha((root/name).read_bytes()) for name in start[key]}
    for name,digest in start['upstream'].items():
        assert sha((root/name).read_bytes())==digest,name
    with zipfile.ZipFile(target,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as new:
        new.writestr('manifest.json',json.dumps(snapshot,indent=2,ensure_ascii=False)+'\n')
        for name in snapshot['inputs']:
            new.write(root/name,name)

with zipfile.ZipFile(target) as z:
    data=json.loads(z.read('manifest.json'))
    assert data['build_order']==start['build_order'] and data['upstream']==start['upstream']
    assert set(z.namelist())=={'manifest.json',*start['inputs']}
    for key in ['inputs','upstream','results']:
        assert start[key].keys()==data[key].keys()
        changed=[]
        for name,digest in data[key].items():
            if key=='inputs':
                assert sha(z.read(name))==digest,name
            if key=='upstream':
                assert sha((root/name).read_bytes())==digest,name
            if sha((root/name).read_bytes())!=digest:changed.append(name)
        print(key,len(data[key]),'changed since snapshot',changed,flush=True)
    sources={f:z.read(f).decode('utf8') for f in data['inputs']}
sources.update({f:(root/f).read_bytes().decode('utf8') for f in data['upstream']})

# The handoff assembler reads only the archive and nine hash-checked external inputs.
# Recreate the one local require() module in memory as well.
replay=r"""
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {sources,results,keep}=JSON.parse(fs.readFileSync(0,'utf8'));
const ver=path.resolve('../2026-12-18-iteration'),root=path.resolve('../../../../../..');
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const io={readFileSync(f,enc){
  const name=rel(f);if(!Object.hasOwn(sources,name))throw Error(name);
  return enc?sources[name]:Buffer.from(sources[name])
}};
const pre=fs.readFileSync(path.join(ver,'verify.cjs'),'utf8').split('for(const file of expected){')[0];
function load(id){
  if(id==='node:fs')return io;
  if(id==='node:module')return {createRequire:f=>name=>{
    if(name==='node:path')return path;
    if(!name.endsWith('ritual-build.cjs'))throw Error(name);
    const m={};Function('module',io.readFileSync(path.resolve(path.dirname(f),name),'utf8'))(m);return m.exports
  }};
  return require(id)
}
const out=Function('require','__dirname',pre+'\nreturn outputs')(load,ver);
if(out.size!==8)throw Error('incomplete');
for(const [file,bytes] of out){
  const sum=crypto.createHash('sha256').update(bytes).digest('hex');
  if(results[rel(file)]!==sum)throw Error(rel(file));
  console.log('OK',sum.slice(0,16),path.relative(ver,file));
  if(keep&&file.endsWith('demo.html')){
    fs.mkdirSync('scratch',{recursive:true});
    fs.writeFileSync('scratch/before.html',bytes)
  }
}
"""
subprocess.run(['node','-e',replay],input=json.dumps(dict(sources=sources,results=data['results'],keep='--page' in sys.argv)).encode(),cwd=here,check=True)
