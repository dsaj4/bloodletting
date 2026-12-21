"""Subset the four yzdnn game display fonts and retain their OFL notices."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import hashlib
import re

root = Path(__file__).resolve().parent
tmp = root.parents[2]/'.tmp'
han = set(re.findall(r'[\u3400-\u9fff]',(tmp/'r1/public/index.html').read_text('utf8')))
assert len(han)==937
files = [
    ('ChangBanDianSong-12','Lamp12','f143b10777812f2b1339734423c4b735ef90e14f1dae42a1c44ce3e242c0c186'),
    ('ChangBanDianSong-16-SC','Lamp16','b36947389aff05fbfed574fe7a7e58dc354c00f107fa616a2fd2b20ca12df4a6'),
    ('BaDingShiWeiTi-16','Finial16','c676befbae2ed743b4b05805896ed8dea80a15031da61efb8a75ee46d8e38088'),
    ('RenOuFangSong-16','Doll16','aa6192abc8fbea8e8e63422d96930922777b4c6876525c2282b55bf9c0f0c7e3')
]
for source, alias, sha in files:
    p=tmp/(source+'.ttf')
    assert hashlib.sha256(p.read_bytes()).hexdigest()==sha
    f=TTFont(p,recalcTimestamp=False)
    opts=subset.Options()
    opts.layout_features=[]
    opts.name_IDs=[0,13,14]
    sub=subset.Subsetter(options=opts)
    sub.populate(text=''.join(sorted(han)))
    sub.subset(f)
    assert set(f.getBestCmap())==set(map(ord,han))
    assert all(f['glyf'][name].numberOfContours for name in f.getBestCmap().values())
    for n in (1,3,4,6):
        f['name'].setName(alias,n,3,1,1033)
    f['name'].setName('Regular',2,3,1,1033)
    f.flavor='woff2'
    f.save(root/'fonts'/(alias+'.woff2'))
    notice=(tmp/(source.removesuffix('-SC')+'.txt')).read_bytes().decode().replace('\r\r\n','\n')
    assert 'SIL OPEN FONT LICENSE Version 1.1' in notice
    (root/'fonts'/(alias+'.txt')).write_bytes(('\n'.join(x.rstrip() for x in notice.splitlines()).strip()+'\n').encode())
