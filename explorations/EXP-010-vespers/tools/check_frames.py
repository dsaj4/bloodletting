"""Offline verification against T-060. Run from EXP-010 with python -B tools/check_frames.py."""
from argparse import Namespace
from hashlib import sha256
import importlib.util
import json
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright
from proofs import ROOT, PROOFS, SCRATCH, ARG

REPO = ROOT.parents[1]
toolpath = REPO / 'workspaces/engineering-tools/tools/art-frames.py'
spec = importlib.util.spec_from_file_location('t060', toolpath)
art = importlib.util.module_from_spec(spec)
spec.loader.exec_module(art)
files = art.REGISTRY['files']
samples = art.REGISTRY['samples']
source = {name: Path(files[name]['path']).name for name in ('opening','battle','fx')}

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def check_seek(context, name, table=False, mode=0, original=False):
    ref = samples[name].copy()
    if table:
        ref['view'] = 'table'
    ref.update(seek=True, mode=mode)
    src = (ROOT / 'original' if original else SCRATCH) / source[ref['source']]
    a, b = (art.renderer(context, src, ref) for _ in range(2))
    other = {t:b.evaluate("t=>frame(t)", t) for t in reversed(ref['times'])}
    result = []
    for t in ref['times']:
        fresh = a.evaluate("t=>frame(t)", t)
        diff = a.evaluate(art.DIFF,[fresh,other[t]])
        result.append(dict(sample=name,seconds=t,table=table,mode=mode,**diff))
    a.close()
    b.close()
    return result

def run():
    subprocess.run(['node', 'tools/make.mjs','8'],cwd=ROOT,check=True)
    checks = {}
    for name, filename in source.items():
        original = digest(ROOT / 'original' / filename)
        assert original == digest(REPO / files[name]['path']), 'Original changed: ' + name
        checks[name] = dict(original=original, candidate=digest(SCRATCH / filename))
    assert digest(SCRATCH / 'vespers.js')==digest(ROOT / 'play/vespers.js'), 'Run node tools/make.mjs play first'
    rows, seek = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(**ARG)
        browser_version = browser.version
        context = browser.new_context(offline=True,service_workers='block')
        context.route('**/*',lambda req: req.abort())
        for name, table, mode in ([(n,False,0) for n in samples] +
                                  [(n,True,0) for n in ('bone','ward','claw')] +
                                  [('flow',False,k) for k in (1,2)]):
            print('checking',name,table,mode,flush=True)
            candidate = SCRATCH / source[samples[name]['source']]
            args = Namespace(seek=False,candidate=candidate,table=table,mode=mode,out=None)
            frames = art.compare(context,name,args)
            rows.extend([dict(table=table,mode=mode,**f) for f in frames])
            if name not in ('sheet','duel'):
                seq = check_seek(context,name,table,mode)
                seek.extend(seq)
                for f in seq:
                    if f['pixels']: print('seek mismatch',f,flush=True)
        control = check_seek(context,'ward',original=True)
        browser.close()
    report = dict(chrome=browser_version,sha256=checks,comparison=rows,
                  candidateForwardReverse=seek,controlWardForwardReverse=control)
    (PROOFS / 'checks.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n','utf-8')
    plate = [f['platePixels'] for f in rows if 'platePixels' in f]
    print(len(rows),'comparisons, plate pixels',plate,
          'candidate seek',len(seek),'mismatches',sum(bool(f['pixels']) for f in seek),
          'control ward', [f['pixels'] for f in control])
    assert len(plate)==7 and not any(plate), 'Recheck local T-060 plates'
    assert all(f['pixels'] for f in rows), 'Candidate did not render new artwork'
    assert not any(f['pixels'] for f in seek), 'Check candidate seek positions'

if __name__ == '__main__':
    run()
