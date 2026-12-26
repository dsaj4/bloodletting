"""Build the local 5C candidate and a direct-entry comparison player from r4."""
import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from review import build as review

VERSION = 'act1-20261226-r4-tide-rc1'


def compose(raw):
    if hashlib.sha256(raw).hexdigest() != review.SHA:
        raise ValueError('Expected the released r4')
    page = raw.decode()
    src = HERE / 'src'
    # Pin the two native drawing sources from T-082 2cc681f. In this build the
    # accepted composition is unconditional. Only the review player can switch.
    old = (review.BASE / 'src/stag.js').read_text(encoding='utf-8-sig')
    stag = (src / 'stag.js').read_text(encoding='utf-8-sig')
    stag = review.once(stag, '    // INSERT CAUSEWAY', (src / 'causeway.js').read_text(encoding='utf8'))
    stag = review.once(stag, "new URLSearchParams(location.search).get('tide')==='causeway'?paintCauseway:null",
                       'paintCauseway')
    page = review.once(page, old, stag)

    # Only the drawing and item flight origins in Tide.paint differ. Retain
    # r4's original buttons, timeline, payment, inventory and map transitions.
    tide = page.index('const Tide=(()=>{')
    start = page.index('    const wave=round(3*sin(t*1.16)', tide)
    end = page.index('    const ok=enough(s),dx=', start)
    if end >= page.index('  return {arrive,press,paint,buttons}', tide):
        raise ValueError('Unexpected Tide.paint boundary')
    page = page[:start] + (src / 'projection.js').read_text(encoding='utf8') + page[end:]
    return review.once(page, review.VERSION, VERSION).encode()


def build(out):
    lock = json.loads((HERE / 'sha256.json').read_bytes())
    game = compose(review.read_r4())
    desk = review.build(game, version=VERSION, expected=lock['public/index.html'],
                        label='r4 · 听潮候选 1', tide=True)
    files = {'public/index.html': game, 'review/index.html': desk}
    hashes = {key: hashlib.sha256(data).hexdigest() for key, data in files.items()}
    if hashes != lock:
        raise ValueError(f'Unexpected candidate output {hashes}')
    for key, data in files.items():
        target = out / key
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        print(target, len(data), hashes[key])


if __name__ == '__main__':
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'dist')
