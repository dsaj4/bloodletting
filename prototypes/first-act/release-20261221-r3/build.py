"""Apply the T-079 legacy sheets to the reproducible r2 sound page."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
R2 = HERE.parent / 'release-20261221-r2'
BASE = 'def20e25cea007e59688a4a27918375c720ca52dc9b2d47a084963663747877e'


def once(text, old, new):
    if text.count(old) != 1:
        raise ValueError('Unexpected anchor ' + old[:80])
    return text.replace(old, new)


def compose(raw, plates):
    if hashlib.sha256(raw).hexdigest() != BASE:
        raise ValueError('Expected r2')
    ids = [f'VSL-{i:04}' for i in range(1, 15)] + [f'RLC-{i:04}' for i in range(1, 4)]
    if sorted(plates) != sorted(ids):
        raise ValueError('Expected 14 vessels and 3 relics')
    for n, key in enumerate(ids, 1):
        item = plates[key]
        if len(item['rack']) != 1 + (n in (5, 6, 7, 13, 14)) or not item['orbit']:
            raise ValueError(key)
    if not plates['VSL-0009']['full']:
        raise ValueError('Missing paid pact')
    html = raw.decode()
    # The embedded battle owns the flow endpoints. Legacy geometry lacks
    # offsets for several cards. The new plates have grid-centred inlets.
    html = once(html, 'if(BL.cards[n].tide)return [x+side*24*k',
                'if(BL.cards[n].tide||bridge.forms.legacy(n))return [x+side*24*k')
    html = once(html, 'for(const m of obj.parts)vesselModel(m.n);',
                'for(const m of obj.parts)if(!revised(m.n))vesselModel(m.n);')
    html = once(html, 'for(const r of s.relics)vesselModel(r.p.n)',
                'for(const r of s.relics)if(!revised(r.p.n))vesselModel(r.p.n)')
    # Old bell and claw meshes had moving parts. Keep the fire cue
    # on the entire plate, pivoting about the inlet. DuelSheet is JSON.
    cue = '''if(fire&&bridge.forms.legacy(m.n)&&!bridge.quiet){
        const t=now-fire.start;
        if(t>0&&t<.96){
          g.translate(0,-11);
          if(m.n===4)g.rotate(.13*Math.sin(24*t)*Math.exp(-4.5*t));
          else {
            const grip=Math.sin(Math.PI/2*Math.min(1,t/.145))**2*Math.exp(-7*Math.max(0,t-.18));
            g.scale(1-.09*grip,1-.045*grip);
          }
          g.translate(0,11);
        }
      }'''
    draw = 'g.drawImage(stamp,-size/2,-size/2,size,size);spot(stamp,size)'
    html = once(html, draw, ' '.join(cue.split()) + draw)
    html = once(html, 'const gifts=s=>s.victory.gifts.map(id=>packSample[id]);',
                '''const pad=n=>Voyage.forms.legacy(n)?Voyage.forms.legacyFoot(n):foot[n];
  const gifts=s=>s.victory.gifts.map(id=>packSample[id]);''')
    html = once(html, 'line-w*foot[base.n]', 'line-w*pad(base.n)')
    html = once(html, 'return {pad:n=>foot[n],active', 'return {pad,active')
    html = once(html, '''const grips=new Map(Object.entries({'VSL-0003':.376,'VSL-0008':.357,'VSL-0005':.405,
    'VSL-0011':.319,'VSL-0004':.373,'RLC-0003':.26}));''', 'const grips=new Map();')
    # Use the existing chamber sampler, including its wet edge and fill steps.
    data = json.dumps(plates, separators=(',', ':'), sort_keys=True)
    install = (HERE / 'legacy.js').read_text(encoding='utf8')
    anchor = '})({"15":{"rack":'
    html = once(html, anchor, '\n(' + install + ')(' + data + ');\n' + anchor)
    html = once(html, 'if(BL.cards[n].tide){const span=Math.max(...BL.dimensions(p));',
                'if(BL.cards[n].tide||Voyage.forms.legacy(n)){const span=Math.max(...BL.dimensions(p));')
    return once(html, 'act1-20261221-r2', 'act1-20261221-r3').encode()


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3):
        sys.exit('python -B build.py <output directory> [r2 index.html]')
    with tempfile.TemporaryDirectory() as tmp:
        if len(sys.argv) == 3:
            src = Path(sys.argv[2])
        else:
            subprocess.run([sys.executable, '-B', R2 / 'build.py', Path(tmp)], check=True)
            src = Path(tmp) / 'public/index.html'
        data = compose(src.read_bytes(), json.loads((HERE / 'legacy-plates.json').read_bytes()))
    target = Path(sys.argv[1]) / 'public/index.html'
    hashes = {'public/index.html': hashlib.sha256(data).hexdigest()}
    lock = HERE / 'sha256.json'
    if lock.exists() and hashes != json.loads(lock.read_bytes()):
        raise ValueError('Unexpected r3 output')
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    print(len(data), hashes)
