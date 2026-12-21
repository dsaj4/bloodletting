"""Build G from verified r1 with F retained as the live comparison."""
from pathlib import Path
import base64
import hashlib
import sys

OUT = Path(__file__).resolve().parent
sys.path.insert(0,str(OUT.parent))
from bitmap import trial
import build

FONT = OUT.parent/'vault/fonts/Finial16.woff2'


def transform(s, duel):
    s = trial.transform(s, duel)
    # The F trial's other slot was E. Replace just its Chinese face.
    if not duel:
        old = OUT.parent/'chapel/fonts'
        def encoded(p):
            return base64.b64encode(p.read_bytes()).decode()
        s = build.once(s, encoded(old/'Chapel.woff2'), encoded(FONT))
        s = build.once(s, (old/'serif.txt').read_text('utf8'), FONT.with_suffix('.txt').read_text('utf8'))
        s = build.once(s, "get('type')!=='e'", "get('type')==='f'")
    s = s.replace('Chapel, EbbPixel','Finial16, EbbPixel')
    s = s.replace('Chapel, Jacquard24','Finial16, Jacquard24')
    s = s.replace('font-family:Chapel;', 'font-family:Finial16;')
    s = build.once(s, "['Chapel','Jacquard24'", "['Finial16','Jacquard24'")
    css = (OUT/'finial.css').read_text('utf8')
    s = build.once(s, '</head>', '<style>'+css+'</style>\n</head>')
    return (s.replace('圣堂铭文','八丁饰尾').replace('E · 八丁饰尾','G · 八丁饰尾')
            .replace('[AEF]','[AFG]').replace('[EF]','[FG]'))


if __name__ == '__main__':
    data=build.build(transform)
    (OUT/'play.html').write_bytes(data)
    print(len(data),hashlib.sha256(data).hexdigest())
