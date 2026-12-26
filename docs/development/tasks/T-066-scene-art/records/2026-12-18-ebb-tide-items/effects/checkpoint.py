"""Immutable pre-effects materials of this item edition. Never restore on top of ongoing work."""
from pathlib import Path
import zipfile,sys,hashlib,json
here=Path(__file__).resolve().parent
src=here.parent
old=here/'before-effects.zip'
def digest(b):return hashlib.sha256(b).hexdigest()
if '--create' in sys.argv:
 names=sorted(p.name for p in src.iterdir() if p.is_file() and p.suffix in ('.cjs','.css','.js','.html','.md','.py','.json'))
 with zipfile.ZipFile(old,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as pack:
  sums={}
  for name in names:
   data=(src/name).read_bytes()
   sums[name]=digest(data)
   pack.writestr(name,data)
  assert sums['demo.html'].startswith('23f6f3a94bccb577')
  pack.writestr('manifest.json',json.dumps(sums,indent=1))
with zipfile.ZipFile(old) as pack:
 sums=json.loads(pack.read('manifest.json'))
 for key,h in sums.items():
  assert digest(pack.read(key))==h,key
 print('Verified',len(sums),'entries. Before:',sums['demo.html'])
 if '--page' in sys.argv:
  tmp=src/'scratch'
  tmp.mkdir(exist_ok=True)
  (tmp/'no-effects.html').write_bytes(pack.read('demo.html'))
