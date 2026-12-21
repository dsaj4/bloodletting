"""Build the offline A/B study from the verified sound release only."""
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = ROOT / '.tmp/r1/public/index.html'
DIGEST = '1d76ce4dde04af8fb223410d4cf8822e375d1e2892f72802f2e88fa609756a04'
B = "document.documentElement.hasAttribute('data-type-b')"
COPY = 'Arial, Microsoft YaHei, PingFang SC, Noto Sans CJK SC, Noto Sans SC, sans-serif'
NAME = 'KaiTi, STKaiti, Kaiti SC, Noto Serif SC, SimSun, serif'


def once(s, old, new):
    assert s.count(old) == 1, old
    return s.replace(old, new)


def patch(s, duel):
    css = (HERE / 'type.css').read_text('utf8')
    switch = (HERE / 'switch.js').read_text('utf8')
    s = once(s, '</head>', f'<style>{css}</style>\n<script>{switch}</script>\n</head>')
    old = "'px Georgia, KaiTi, SimSun, serif'"
    new = f"({B}?'px {COPY}':{old})"
    if duel:
        return once(s, old, new)
    # The bag measures each token before painting. Keep the cache and both
    # drawing passes in sync, including a second visit after switching.
    s = once(s, "const key=size+';'+width+';'+phrases", f"const key={B}+':'+size+';'+width+';'+phrases")
    s = once(s, "function label(x,y,n,col=bone,size=26,align='center')",
             "function label(x,y,n,col=bone,size=26,align='center',role='value')")
    s = once(s, "c.font='600 '+size+"+old+";c.textAlign=align",
             f"c.font={B}?((role==='copy'?'400 ':'700 ')+size+'px '+"
             f"(role==='name'?'{NAME}':'{COPY}')):'600 '+size+{old};c.textAlign=align")
    s = once(s, "c.font='600 '+size+"+old,
             f"c.font=({B}?'400 ':'600 ')+size+"+new)
    s = once(s, "label(left,yy,str,col,size,'left')", "label(left,yy,str,col,size,'left','copy')")
    s = once(s, "'#e2bf91',19);yy", "'#e2bf91',19,'center','copy');yy")
    for args in ["cx,566,name+(bonus?'  +'+bonus:''),iv,26",
                 "x,y-43,name,bone,27", "x,y-52,name,iv,23", "x,y-49,name,bone,29"]:
        s = once(s, f"label({args})", f"label({args},'center','name')")
    old_num = """'px Georgia, "Microsoft YaHei", serif'"""
    s = once(s, old_num, f"({B}?'px {COPY}':{old_num})")
    for old_font, face in [('bold 25px Georgia', COPY), ('bold 24px KaiTi,serif', NAME)]:
        old = 'c.font=' + (repr(old_font) if '25px' in old_font else json.dumps(old_font))
        s = once(s, old, f"c.font={B}?'{old_font.split('px')[0]}px {face}':"+old[7:])
    return s


def build(transform=None, *, patcher=patch):
    data = SOURCE.read_bytes()
    assert hashlib.sha256(data).hexdigest() == DIGEST
    s = data.decode()
    i = s.index('const DuelSheet=') + len('const DuelSheet=')
    duel, end = json.JSONDecoder().raw_decode(s, i)
    wrapper = patcher(s[:i] + '@@DUEL@@' + s[end:], False)
    duel = patcher(duel, True)
    if transform:
        wrapper, duel = transform(wrapper, False), transform(duel, True)
    child = json.dumps(duel, ensure_ascii=False).replace('</', r'<\/')
    # r1 has two whitespace-only lines in the outer script.
    wrapper = wrapper.replace('\n \n', '\n\n').replace('\n  \n', '\n\n')
    return once(wrapper, '@@DUEL@@', child).encode()


if __name__ == '__main__':
    output = build()
    (HERE / 'play.html').write_bytes(output)
    print(len(output), hashlib.sha256(output).hexdigest())
