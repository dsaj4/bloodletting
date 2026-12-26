"""Compare missed inputs with repeat. Count real misses separately from absent inputs."""
from pathlib import Path
from statistics import mean
import json
import sys
import hashlib
from ceiling_report import read, shut


def load_selected(base):
    cases = [r for r in read(base/'ceiling.jsonl') if 'comparisons' in r]
    with (base/'selected.jsonl').open(encoding='utf-8-sig') as f:
        for ref, line in zip(cases, f, strict=True):
            r = json.loads(line)
            assert all(ref[k] == r[k] for k in ('seed','path','tag'))
            assert r['cap'] == ref['max']
            assert r['tests']['regular-normal'][:3] == [1,ref['h'],len(ref['fires'])]
            assert len(r['tests']) == 30
            for key, (win,hp,guns,attempts,miss,cancels) in r['tests'].items():
                assert attempts >= miss and miss in (0,1)
                if key.endswith('-normal') or key == 'repeat-upper4':
                    assert not miss
                if not miss:
                    assert r['tests'][key.split('-')[0]+'-normal'] == r['tests'][key]
            yield r,shut(ref)


def load_fleet(base):
    with (base/'resilience.jsonl').open(encoding='utf-8-sig') as f:
        spec = json.loads(next(f))
        for i in range(spec['n']):
            seed = int.from_bytes(hashlib.sha256(f"T-084/{spec['stream']}/{i}".encode()).digest()[:4],'little')
            for path in range(35):
                for tag in spec['tags']:
                    r = json.loads(next(f))
                    assert (r['seed'],r['path'],r['tag']) == (seed,path,tag)
                    assert list(r['tests']) == [c[0] for c in spec['cases']]
                    for key,(win,attempts,rooms,miss,hp,last) in r['tests'].items():
                        assert attempts >= miss and rooms >= miss >= 0
                        if key.endswith('-normal') or key == 'repeat-upper4':
                            assert not miss
                        if not miss:
                            assert r['tests'][key.split('-')[0]+'-normal'] == r['tests'][key]
                    yield r
        assert not f.read().strip()


def summit(src):
    print('boss',len(src),'wins half noShot twoCancels actualMiss attempts sameAsRegularNormal')
    for k in src[0]['tests']:
        vals=[r['tests'][k] for r in src]
        print(k,sum(a[0] for a in vals),sum(a[0] and a[1]>=r['cap']/2 for r,a in zip(src,vals)),
              sum(a[0] and not a[2] for a in vals),sum(a[0] and not a[2] and a[5]>=2 for a in vals),
              sum(a[4] for a in vals),round(mean(a[3] for a in vals),2),
              sum(a[:3]==r['tests']['regular-normal'][:3] for r,a in zip(src,vals)))


def fleet(src):
    print(src[0]['tag'],len(src),'wins saved lost rooms actualMiss attempts/room sameAsRegularNormal')
    for k in src[0]['tests']:
        vals=[r['tests'][k] for r in src]
        ref=[r['tests']['regular-normal'] for r in src]
        rooms=sum(a[2] for a in vals)
        print(k,sum(a[0] for a in vals),sum(a[0]>b[0] for a,b in zip(vals,ref)),
              sum(a[0]<b[0] for a,b in zip(vals,ref)),rooms,sum(a[3] for a in vals),
              round(sum(a[1] for a in vals)/rooms,2),
              sum(a[0]==b[0] and a[4:]==b[4:] for a,b in zip(vals,ref)))


def coast(base):
    with (base/'coast.jsonl').open(encoding='utf-8-sig') as f:
        spec,*rows,counts=map(json.loads,f)
    assert counts['total'] == len(spec['arms'])*len(spec['branches'])*spec['n']
    assert len(rows)==counts['unique']<=counts['arrive']<=counts['total']
    seeds={int.from_bytes(hashlib.sha256(f"T-084/{spec['stream']}/{i}".encode()).digest()[:4],'little')
           for i in range(spec['n'])}
    assert len(set((r['seed'],r['path'],r['tag']) for r in rows))==len(rows)
    for r in rows:
        assert r['seed'] in seeds and r['tag'] in spec['arms'] and r['path'] in spec['branches']
        assert len(r['tests'])==30
        assert list(r['tests'])==list(rows[0]['tests'])
    print('6B',counts,'baseline wins',sum(r['ref'][0] for r in rows))
    print('variant wins saved lost actualMiss attempts equalToBaseline changedShieldCount')
    ref=[r['ref'] for r in rows]
    for key in rows[0]['tests']:
        vals=[r['tests'][key] for r in rows]
        print(key,sum(a[0] for a in vals),sum(a[0]>b[0] for a,b in zip(vals,ref)),
              sum(a[0]<b[0] for a,b in zip(vals,ref)),sum(a[3] for a in vals),
              round(mean(a[4] for a in vals),2),sum(a[:3]==b[:3] for a,b in zip(vals,ref)),
              sum(a[5]!=b[5] for a,b in zip(vals,ref)))


if __name__ == '__main__':
    root=Path(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1')
    selected=list(load_selected(root))
    summit([v for v,_ in selected])
    summit([v for v,hit in selected if hit])
    rows=list(load_fleet(root))
    for kit in dict.fromkeys(v['tag'] for v in rows):
        fleet([v for v in rows if v['tag']==kit])
    coast(root)
