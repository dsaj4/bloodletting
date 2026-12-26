"""Verify a scene snapshot. No writes to the working files of other packages.
--before rebuilds the previous Demo in scratch for shots.py and bridge.py.
--create is a one-time operation. --rebuild reconstructs in an isolated folder."""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib, json, subprocess, sys, zipfile

here=Path(__file__).resolve().parent
root=here.parents[5]
prev=here.parent/'2026-12-18-scene-controls'/'controls-source.zip'
target=here/'handling-source.zip'
scratch=here/'.tmp'
scene='explorations/EXP-011-scenes/'
pack=(here.parent/'2026-12-18-pack').relative_to(root).as_posix()+'/'
sha=lambda b:hashlib.sha256(b).hexdigest()
def manifest(source):
    with zipfile.ZipFile(source) as z:
        m=json.loads(z.read('manifest.json'))
        assert set(z.namelist())=={'manifest.json',*m['inputs']}
        for name,digest in m['inputs'].items():
            assert sha(z.read(name))==digest,name
    return m

def rebuild(source,m,keep=False):
    scratch.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=scratch) as tmp, zipfile.ZipFile(source) as z:
        folder=Path(tmp).resolve()
        def local(name):
            out=(folder/name).resolve()
            assert folder in out.parents,name
            return out
        for k in ['inputs','upstream']:
            for name,digest in m[k].items():
                dest=local(name)
                dest.parent.mkdir(parents=True,exist_ok=True)
                data=z.read(name) if k=='inputs' else (root/name).read_bytes()
                assert sha(data)==digest,name
                dest.write_bytes(data)
        for script in m['build_order']:
            assert script in m['inputs'],script
            subprocess.run(['node',str(local(script))],cwd=folder,check=True,stdout=subprocess.DEVNULL)
        for name,digest in m['results'].items():
            assert sha(local(name).read_bytes())==digest,name
        print('isolated rebuild OK',len(m['results']),m['results'][pack+'demo.html'])
        if keep:(scratch/'start.html').write_bytes(local(pack+'demo.html').read_bytes())

start=manifest(prev)
if '--before' in sys.argv:
    rebuild(prev,start,True)
    sys.exit()
inputs=dict(start['inputs'])
inputs.update({scene+f:None for f in ['pack/handling.js','src/foley.js','src/item-text.js','src/item-text.css','loot/fracture.js']})
inputs.update({pack+f:None for f in ['elite.js','impact.js']})
reference={**start,'inputs':inputs}
if '--create' in sys.argv:
    snapshot=dict(reference)
    snapshot['purpose']='T-066 handling, original effect text, elite entrance, contact shadows, victory continuity and fracture. Build inputs only, with upstream and output SHA-256.'
    for k in ['inputs','results']:
        snapshot[k]={n:sha((root/n).read_bytes()) for n in reference[k]}
    for n,d in start['upstream'].items():
        assert sha((root/n).read_bytes())==d,n
    subprocess.run(['node',str(here.parent/'2026-12-18-iteration/verify.cjs')],cwd=root,check=True)
    with zipfile.ZipFile(target,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        z.writestr('manifest.json',json.dumps(snapshot,indent=2,ensure_ascii=False)+'\n')
        for n in snapshot['inputs']:z.write(root/n,n)

data=manifest(target)
assert data['build_order']==start['build_order'] and data['upstream']==start['upstream']
for k in ['inputs','upstream','results']:
    assert data[k].keys()==reference[k].keys()
    for n,d in data[k].items():
        assert sha((root/n).read_bytes())==d,n
    print(k,len(data[k]),'changed',sum(d!=reference[k][n] for n,d in data[k].items()),flush=True)
if '--rebuild' in sys.argv:rebuild(target,data)
if '--create' not in sys.argv:
    subprocess.run(['node',str(here.parent/'2026-12-18-iteration/verify.cjs')],cwd=root,check=True)
