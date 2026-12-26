"""Boss pressure: count measured signatures without interpreting them as player enjoyment."""
from collections import Counter
from statistics import median
from pathlib import Path
import hashlib
import sys
import json


def read(src):
    with Path(src).open(encoding='utf-8-sig') as f:
        m=json.loads(next(f))
        for j in range(m['n']):
            seed=int.from_bytes(hashlib.sha256(f"T-084/{m['stream']}/{j}".encode()).digest()[:4],'little')
            for path in range(35):
                for tag in m['tags']:
                    r=json.loads(next(f))
                    assert (r['seed'],r['path'],r['tag'])==(seed,path,tag)
                    if 'lost' not in r:
                        assert set(r['prior'])<=set(r['ready']) and set(r['did'])<=set(r['ready'])
                        assert ('comparisons' in r)==(rich(r,r['max']) or shut(r))
                    yield r
        assert not f.read().strip()


def rich(x,cap):
    return x['w'] and x['h']>=cap/2


def shut(x):
    return x['w'] and not x['fires']


def summary(label,src):
    q=[v for v in src if 'lost' not in v]
    w=[v for v in q if v['w']]
    ready=[v for v in q if v['ready']]
    experienced=[v for v in q if v['prior']]
    upper=[v for v in q if rich(v,v['max'])]
    cancel=[v for v in q if shut(v)]
    print(label,len(src),len(q),len(w),len(ready),len(experienced),
        len(upper),len(cancel),sum(len(v['prevent'])>=2 for v in cancel),
        round(median(v['t'] for v in w),2) if w else '-',round(median(v['h'] for v in w),2) if w else '-')


def stress(label,q):
    print(label,'N',len(q),'seeds',len(set(r['seed'] for r in q)))
    print('scenario wins halfHP zeroShot twoCancels')
    for name in ['asIs','slow','jitter','missed','noBell','noQuake','neither']:
        group=[(v['comparisons'][name] if name!='asIs' else v,v['max']) for v in q]
        print(name,sum(v['w'] for v,_ in group),sum(rich(v,cap) for v,cap in group),sum(shut(v) for v,_ in group),
              sum(shut(v) and len(v['prevent'])>=2 for v,_ in group))


def report(src):
    arr=[v for v in src if 'lost' not in v]
    print('tag N arrived wins ready prior halfHP noCannon twice medianTime medianHealth')
    summary('all',src)
    for k in dict.fromkeys(r['tag'] for r in src):
        summary(k,[v for v in src if v['tag']==k])
    summary('no-ready',[v for v in arr if not v['ready']])
    summary('new-ready',[v for v in arr if v['ready'] and not v['prior']])
    summary('prior',[v for v in arr if v['prior']])
    unique=list({(v['start'],v['max'],str(v['lineup'])):v for v in arr}.values())
    summary('unique rounded entry',unique)
    for k in ['chime','crush','shell','pump','point']:
        q=[v for v in arr if k in v['prior']]
        summary('prior-'+k,q)
    strong=[v for v in arr if 'comparisons' in v]
    pressure=[v for v in strong if shut(v)]
    stress('all strong',strong)
    stress('only no cannon',pressure)
    print('zero fire but before warning',sum(v['t']<8.5 for v in pressure),
          'before 10s',sum(v['t']<10 for v in pressure),'counts',Counter(len(v['prevent']) for v in pressure))
    print('all cases with >1 piece active',sum(v['active']>1 for v in strong))
    print('unique strong item sets',len(set(tuple(sorted(p[0] for p in v['lineup'])) for v in strong)))
    print('most frequent in no shot',Counter(n for v in pressure for n in set(p[0] for p in v['lineup'])).most_common(6))
    for q in [pressure,[v for v in strong if not shut(v)]]:
        v=next((v for v in q if not v['ring']),None)
        if v:
            print('without ringing',v['seed'],v['path'],v['tag'],v['lineup'],v['h'],v['t'],v['fires'])


if __name__=='__main__':
    report(list(read(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1/ceiling.jsonl')))
