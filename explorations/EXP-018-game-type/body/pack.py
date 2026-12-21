"""Generate two renamed OFL subsets. Source digests lock the two input versions."""
from pathlib import Path
import hashlib, re
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

out = Path(__file__).resolve().parent/'fonts'
tmp = out.parents[3]/'.tmp'
chars = set(re.findall(r'[\u3400-\u9fff]',(tmp/'r1/public/index.html').read_text('utf8')))
assert len(chars)==937
notice = (tmp/'noto.txt').read_text('utf8')
for name, file, digest in [
    ('EbbGrid', 'uni.otf','0e3981ab552231b5a2a870f2b61741903a4bf25c23ef5aeb05fdced1b3c7af4d'),
    ('EbbBold', 'noto.ttf','a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da')]:
    path=tmp/file
    assert hashlib.sha256(path.read_bytes()).hexdigest()==digest
    font=TTFont(path,recalcTimestamp=False)
    copyright=font['name'].getDebugName(0)
    options=subset.Options()
    options.name_IDs=[0,13,14]
    options.layout_features=[]
    options.hinting=False
    sub=subset.Subsetter(options=options)
    sub.populate(text=''.join(sorted(chars))+'，。！？、：；（）「」　·')
    font['OS/2'].ulUnicodeRange4 &= (1<<27)-1
    sub.subset(font)
    if 'fvar' in font:
        instantiateVariableFont(font,{'wght':700},inplace=True)
    if 'CFF ' in font:
        cff=font['CFF '].cff
        top=cff[0]
        cff.fontNames[0]=top.FamilyName=top.FullName=name
    for i in (1,3,4,6):
        font['name'].setName(name,i,3,1,1033)
    font['name'].setName('Regular',2,3,1,1033)
    assert set(map(ord,chars))<=font.getBestCmap().keys()
    font.flavor='woff2'
    font.save(out/(name+'.woff2'))
    terms=notice if name=='EbbBold' else notice[notice.index('This Font Software'):]
    (out/(name+'.txt')).write_bytes((copyright+'\n'+'\n'.join(line.rstrip() for line in terms.strip().splitlines())+'\n').encode())
