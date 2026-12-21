"""Subset the upstream v1.93 TTFs to r1 Han characters. Preserve the original notices."""
from pathlib import Path
import hashlib
import re
from fontTools import subset
from fontTools.ttLib import TTFont

out = Path(__file__).resolve().parent / 'fonts'
temp = out.parents[3] / '.tmp'
han = sorted(set(re.findall(r'[\u3400-\u9fff]', (temp/'r1/public/index.html').read_text('utf8'))))
assert len(han) == 937
for suffix, alias, digest in [
    ('', 'TileBook', '7210391e4252471fbd9b62f65d86f1f7bcdc7f8beb4fc1feeb3ad8b65a0e85e8'),
    ('_Bold', 'TileHeavy', 'ba67f9138d43d5bc8ce6f59a74088d44973c99edeeadbebaf9541fc983bcb7ba')
]:
    path = temp / f'BoutiqueBitmap9x9-BoutiqueBitmap9x9{suffix}_1.93.ttf'
    assert hashlib.sha256(path.read_bytes()).hexdigest() == digest
    f = TTFont(path, recalcTimestamp=False)
    notice = f['name'].getDebugName(0)
    opts = subset.Options()
    opts.layout_features = []
    opts.name_IDs = [0, 13, 14]
    sub = subset.Subsetter(options=opts)
    sub.populate(text=''.join(han))
    sub.subset(f)
    assert set(f.getBestCmap()) == set(map(ord, han))
    for n in (1,3,4,6):
        f['name'].setName(alias,n,3,1,1033)
    f['name'].setName('Regular',2,3,1,1033)
    f.flavor = 'woff2'
    f.save(out/(alias+'.woff2'))
license_text = (temp/'BoutiqueBitmap9x9-OFL.txt').read_text('utf8')
(out/'LICENSE.txt').write_bytes(('\n'.join(x.rstrip() for x in (notice+'\n'+license_text).splitlines()).strip()+'\n').encode())
