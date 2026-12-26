"""Route controls and held-out test of decisions at the preceding fight."""
from collections import Counter
from pathlib import Path
from statistics import median,mean,stdev
import hashlib
import json
import sys


def paired(folder):
    cases=[json.loads(s) for s in (folder/'passages.jsonl').read_text(encoding='utf-8-sig').splitlines()]
    for name in ['thin-free','bell-free']:
        q=[r for r in cases if r['tag']==name]
        assert len(q)==64
        print(name,'HP medians',*[median(r['hp'][k] for r in q) for k in (0,1)],
              'same',sum(r['orig']==r['other'] for r in q))
        for version in ['full','disc','short']:
            t=[r['score'][version] for r in q]
            print(version,{k:sum(v[k] for v in t) for k in ('aa','ab','ba','bb','na','nb')},
                  'alt+skip',sum(v['nb'] or any(v['other']) for v in t),
                  'gain/loss from 2C',sum(v['bb'] and not v['nb'] for v in t),sum(not v['bb'] and v['nb'] for v in t))


def data(file):
    with file.open(encoding='utf-8-sig') as stream:
        m=json.loads(next(stream))
        rows=list(map(json.loads,stream))
    it=iter(rows)
    for i in range(m['n']):
        seed=int.from_bytes(hashlib.sha256(f"T-084/{m['stream']}/{i}".encode()).digest()[:4],'little')
        for tag in m['cases']:
            for mode in ['stop','zero']:
                for path in m['paths']:
                    r=next(it)
                    assert (r['seed'],r['tag'],r['mode'],r['path'])==(seed,tag,mode,path)
    assert not list(it)
    return m,rows


def analyze(file):
    m,rows=data(file)
    print('arm route-first-2C-wins / entry hp / 3B-wins / act-wins / paired saves / losses / net pp / halfwidth')
    for tag in m['cases']:
        for mode in ['stop','zero']:
            q=[r for r in rows if r['tag']==tag and r['mode']==mode]
            for gate in m['gates']:
                for move in m['moves']:
                    fresh={}
                    outcome=Counter()
                    by_seed=Counter()
                    name=gate+'-'+move
                    for r in q:
                        z=r['records'][name]
                        base=r['records'][gate+'-base']
                        assert fresh.setdefault(r['seed'],z[1:5])==z[1:5]
                        by_seed[r['seed']]+=100*(int(z[0])-int(base[0]))/len(m['paths'])
                        outcome.update(dict(win=z[0], gain=z[0] and not base[0],loss=base[0] and not z[0]))
                    result=list(by_seed.values())
                    visit=list(fresh.values())
                    print(tag,mode,name,sum(f[0] for f in visit),round(median(f[1] for f in visit),2),
                        sum(f[2] for f in visit),outcome['win'],outcome['gain'],outcome['loss'],
                        round(mean(result),2),round(1.96*stdev(result)/len(result)**.5,2) if len(result)>1 else '-')


if __name__=='__main__':
    root=Path(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1')
    paired(root)
    analyze(root/'ford.jsonl')
