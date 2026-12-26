"""Render offline canvas proofs. Run python tools/proofs.py ROUND PREVIOUS_BEST [--full]."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
from hashlib import sha256
import base64
import json
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SCRATCH = ROOT / 'scratch'
PROOFS = ROOT / 'proofs'
CHROME = Path("C:/Program Files/Google/Chrome/Application/chrome.exe")
BROWSER = str(CHROME) if CHROME.exists() else shutil.which("google-chrome")
ARG = {"executable_path": BROWSER, "headless": True}
PREVIOUS = (0,0,1,2,3,4,4,6,7)
SHOTS = {
    "duel": ["ward", 0, "table"],
    "full": ["flow", 6.21, "detail"],
    "start": ["flow", 0.94, "detail"],
    "fork": ["flow", 1.64, "detail"],
    "bead": ["flow", 4.92, "detail"],
    "hook": ["hands", 4.04, "table"],
    "set": ["hands", 1.7, "table"],
    "quiet": ["hands", 6.4, "table"],
    "hit": ["bone", 1.65, "table"],
    "bone": ["bone", 1.65, "detail"],
    "cast": ["ward", 0.71, "table"],
    "ward": ["ward", 1.94, "detail"],
    "block": ["ward", 2.51, "detail"],
    "call": ["claw", 2.11, "table"],
    "claw": ["claw", 3.77, "detail"],
    "sheet": ["sheet", 0, "sheet"]
}

def unpack(url):
    return base64.b64decode(url.split(',',1)[1])

def capture(browser, version):
    subprocess.run(['node', 'tools/make.mjs', str(version)], cwd=ROOT, check=True)
    context = browser.new_context(offline=True, service_workers="block")
    page = context.new_page()
    page.add_script_tag(content=(SCRATCH / "vespers.js").read_text("utf-8"))
    page.add_script_tag(content=(ROOT / "tools/plates.js").read_text("utf-8"))
    for key, spec in SHOTS.items():
        # Fresh canvas and model at every cue, including early shield frames.
        frame = page.evaluate("s=>proof.frame(s)", spec)
        (SCRATCH / f'{version}-{key}.png').write_bytes(unpack(frame))
    if version >= 4:
        for i in range(2):
            image = page.evaluate("s=>proof.frame(s)", ['rack',i,'inspect'])
            (SCRATCH / f'{version}-rack{i}.png').write_bytes(unpack(image))
    if version >= 5:
        image = page.evaluate("s=>proof.frame(s)", ['cups',0,'inspect'])
        (SCRATCH / f'{version}-cups.png').write_bytes(unpack(image))
    context.close()

def board(browser, name, versions, folders, dest):
    page = browser.new_page(offline=True)
    page.add_script_tag(content=(ROOT / "tools/plates.js").read_text("utf-8"))
    images = {}
    for v in set(versions):
        images[str(v)] = {}
        for key in folders:
            image = (SCRATCH / f'{v}-{key}.png').read_bytes()
            images[str(v)][key] = 'data:image/png;base64,'+base64.b64encode(image).decode('ascii')
    frame = page.evaluate('args=>proof.board(...args)', [name,versions,images])
    dest.write_bytes(unpack(frame))
    page.close()

def render(n, prev, full, root=PROOFS, ready=None):
    dest = root / f'r{n}'
    dest.mkdir(parents=True,exist_ok=True)
    if ready is None:
        ready = set()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(**ARG)
        for v in sorted({0,prev,n}):
            if v not in ready:
                capture(browser,v)
                ready.add(v)
        if n >= 5:
            shutil.copyfile(SCRATCH / f'{n}-cups.png',dest / 'cups.png')
        if n >= 4:
            for i in range(2):
                shutil.copyfile(SCRATCH / f'{n}-rack{i}.png',dest / f'rack{i}.png')
        for key in (SHOTS if full or not n else ['duel']):
            shutil.copyfile(SCRATCH / f'{n}-{key}.png',dest / f'{key}.png')
        if n:
            board(browser,'read',[0,prev,n],['duel','full','hook','bone','ward','claw'],dest / 'read.png')
            board(browser,'action',[0,prev,n],['start','fork','bead','hit','cast','block','call'],dest / 'action.png')
        if full and n:
            for name in ['duel','full','hit','hook','ward','claw','sheet','bone','call','block']:
                board(browser,name,[0,n],[name],dest / f'pair-{name}.png')
        browser.close()
    (dest / 'cues.json').write_text(json.dumps({"round":n,"previous":prev,"samples":SHOTS},indent=2)+'\n','utf-8')
    print(dest,flush=True)

def audit():
    # Re-render everything away from the delivery. Never compare to cached scratch frames.
    root = SCRATCH/'audit'
    known = set()
    digests = {}
    failures = []
    for n, prev in enumerate(PREVIOUS):
        render(n,prev,n in (0,8),root,known)
        for path in sorted((PROOFS/f'r{n}').glob('*')):
            key = path.relative_to(PROOFS).as_posix()
            digests[key] = sha256(path.read_bytes()).hexdigest()
            if digests[key]!=sha256((root/key).read_bytes()).hexdigest():
                failures.append(key)
    assert not failures, 'Check the following outputs: '+str(failures)
    (PROOFS/'sha256.json').write_text(json.dumps(digests,indent=2)+'\n','utf-8')
    print('Verified',len(digests),'files, including',sum(k.endswith('.png') for k in digests),'plates.')

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('round',type=int,nargs='?',choices=range(9))
    p.add_argument('previous',type=int,nargs='?',choices=range(9))
    p.add_argument('--audit',action='store_true')
    p.add_argument('--full',action='store_true')
    args = p.parse_args()
    if args.audit:
        audit()
    elif args.round is None:
        p.error('choose 0..8 or --audit')
    elif args.previous is not None and args.previous!=PREVIOUS[args.round]:
        p.error('wrong comparison version for this round')
    else:
        render(args.round,PREVIOUS[args.round],args.full or args.round==8)
