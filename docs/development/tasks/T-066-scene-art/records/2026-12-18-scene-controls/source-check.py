"""Reuse the handoff inventory. Default is read-only. Never extract over the workspace."""
from pathlib import Path
import hashlib, json, subprocess, sys, zipfile

here=Path(__file__).resolve().parent
root=here.parents[5]
prev=here.parent/'2026-12-18-arrival'
target=here/'controls-source.zip'
sha=lambda b:hashlib.sha256(b).hexdigest()

with zipfile.ZipFile(prev/'arrival-source.zip') as old:
    start=json.loads(old.read('manifest.json'))
    for path,digest in start['inputs'].items():
        assert sha(old.read(path))==digest,path

if '--create' in sys.argv:
    snapshot=dict(start)
    snapshot['purpose']='T-066 title fittings, loot motion, map and shop controls. 112 build inputs and SHA-256 for 9 upstream files and 8 outputs. Art references and test evidence are separate.'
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
            assert sha((root/name).read_bytes())==digest,name
            if digest!=start[key][name]:changed.append(name)
        print(key,len(data[key]),'changed',len(changed),flush=True)

subprocess.run(['node',str(here.parent/'2026-12-18-iteration/verify.cjs')],cwd=root,check=True)
