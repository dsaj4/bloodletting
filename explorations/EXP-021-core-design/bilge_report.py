"""Pump availability, realised litres, hook contribution, victory and context."""
from collections import Counter,defaultdict
from pathlib import Path
import hashlib
import sys
import json


def load(file):
    with file.open(encoding='utf-8-sig') as f:
        return json.loads(next(f)),list(map(json.loads,f))


def key(r):
    return r['seed'],r['path'],r['kit']


def pumps(row):
    return tuple(sorted(v[0] for v in row if v[0] in (42,43,45)))


def layout(root,suffix):
    m,rows=load(root/('bilge'+suffix+'.jsonl'))
    it=iter(rows)
    for i in range(m['n']):
        seed=int.from_bytes(hashlib.sha256(f"T-084/{m['stream']}/{i}".encode()).digest()[:4],'little')
        for path in range(35):
            for tag in m['kits']:
                r=next(it)
                assert key(r)==(seed,path,tag) and list(r['tests'])==m['variants']
                for x in r['tests'].values():
                    for v in x['encounters']:
                        assert (not v['extra'] or v['over']) and (not v['over'] or v['did'])
                        assert not v['did'] or v['n']
                        assert v['ready']==bool(pumps(v['board']) and any(p[0]==44 for p in v['board']))
    assert not list(it)
    if not suffix:
        _,ref=load(root/'banks.jsonl')
        for r,b in zip(rows,ref,strict=True):
            assert key(r)==key(b)
            base=r['tests']['base']
            x=b['tests']['pump'][1]
            assert (base['w'],base['last'])==(x['w'],x['last'])
            assert any(f['did'] for f in base['encounters'])==('pump' in x['did'])
    picked=[r for r in rows if r['tests']['base']['encounters']]
    print(m['stream'],'departures',len(rows),'eligible',len(picked))
    print('board w firstW ready did over extra didAndWon extraAndWon firstPeak8 firstSpill')
    for tag in m['kits']:
        q=[r for r in picked if r['kit']==tag]
        print(tag,'N seeds',len(q),len(set(r['seed'] for r in q)))
        for k in m['variants']:
            t=[r['tests'][k] for r in q]
            cases=[v['encounters'] for v in t]
            nums=[sum(any(f[x] for f in a) for a in cases) for x in ['ready','did','over','extra']]
            both=[sum(v['w'] and any(f[x] for f in v['encounters']) for v in t) for x in ['did','extra']]
            print(k,sum(v['w'] for v in t),sum(b[0]['w'] for b in cases),*nums,*both,
                  sum(a[0]['peak']>=8 for a in cases),sum(bool(a[0]['spill']) for a in cases))
        v=[r['tests']['base']['encounters'][0] for r in q]
        print('first peak',Counter(r['peak'] for r in v).most_common(6))
        if m['diagnose']:
            print('first on/off',Counter((r['w'],bool(r['off'][0])) for r in v if r['ready']))
    return {key(r):r for r in picked}


def payoff(root,suffix,q):
    m,data=load(root/('harvest'+suffix+'.jsonl'))
    assert len(q)==m['eligible']==len(data)
    assert list(q)==list(map(key,data))
    for r in data:
        assert list(r['tests'])==m['choices']
        v=q[key(r)]['tests'][r['kind']]
        assert r['tests']['copy']['w']==v['w']
        first=v['encounters'][0]
        z=r['tests']['off']['encounters'][0]
        if 'off' in first:
            assert [int(z['w']),z['h'],z['e']]==first['off']
    print('arm wins firstWins saved lost')
    for tag in m['kits']:
        t=[r for r in data if r['kit']==tag]
        for name in m['choices']:
            scores=[r['tests'][name] for r in t]
            base=[r['tests']['copy'] for r in t]
            print(tag,name,sum(r['w'] for r in scores),sum(r['encounters'][0]['w'] for r in scores),
                  sum(a['w']>b['w'] for a,b in zip(scores,base)),sum(a['w']<b['w'] for a,b in zip(scores,base)))


def pressure(root,suffix,subset):
    m,rows=load(root/('surge'+suffix+'.jsonl'))
    assert m['owned']==len(subset)
    assert len(rows)==m['eligible']
    assert [k for k,r in subset.items() if r['tests']['base']['encounters'][0]['ready']]==list(map(key,rows))
    first=defaultdict(list)
    for r in rows:
        first[pumps(r['pump'])].append(r['results']['0'])
        b=r['results']['0']
        for amount,z in r['results'].items():
            opposite=(not b['pump']['w'] and b['plain']['w'] and z['pump']['w'] and not z['plain']['w'] and not z['off']['w'])
            assert opposite==('check' in z)
    print('pump IDs N pump/plain/off first wins')
    for p,t in sorted(first.items()):
        print(p,len(t),*[sum(v[k]['w'] for v in t) for k in ('pump','plain','off')])
    print('extra flood N pump/plain/off pump-only over both pump/plain spills both flip stable flip stable seeds')
    for d in m['levels']:
        t=[r['results'][str(d)] for r in rows]
        cross=[r for r in rows if 'check' in r['results'][str(d)]]
        robust=[r for r in cross if all(r['results'][str(d)]['check'])]
        print(d,len(t),*[sum(z[k]['w'] for z in t) for k in ('pump','plain','off')],
              sum(z['pump']['w'] and not z['plain']['w'] and not z['off']['w'] for z in t),
              *[sum(z[k]['spill']>0 for z in t) for k in ('pump','plain')],len(cross),len(robust),len(set(r['seed'] for r in robust)))
        if robust:
            print('first reversal',[(r['seed'],r['path'],r['kit'],r['id'],r['results'][str(d)]['pump']['h']) for r in robust[:3]])


def volume(root,suffix,subset):
    m,rows=load(root/('siphon'+suffix+'.jsonl'))
    assert len(rows)==m['eligible']
    assert [k for k,r in subset.items() if r['tests']['base']['encounters'][0]['ready'] and
            45 in pumps(r['tests']['base']['encounters'][0]['board'])]==list(map(key,rows))
    for r in rows:
        assert list(r['tests'])==list(m['versions'])
    print('volume N seeds',len(rows),len(set(r['seed'] for r in rows)))
    for kit in ['all',*m['kits']]:
        g=[r for r in rows if kit in ('all',r['kit'])]
        print('arm first wins / act wins / saved / lost / first hook bonus / first peak 8+')
        print('plain',kit,len(g),sum(subset[key(r)]['tests']['plain']['encounters'][0]['w'] for r in g),
              sum(subset[key(r)]['tests']['plain']['w'] for r in g))
        for name in m['versions']:
            t=[r['tests'][name] for r in g]
            b=[r['tests']['usual'] for r in g]
            first=[a['encounters'][0] for a in t]
            print(kit,name,sum(a['w'] for a in first),sum(a['w'] for a in t),
                sum(a['w']>v['w'] for a,v in zip(t,b)),sum(a['w']<v['w'] for a,v in zip(t,b)),
                sum(bool(a['extra']) for a in first),sum(a['peak']>=8 for a in first))
        for mode in ('reserve','reserveBoss'):
            t=[r['reserve'][mode] for r in g]
            b=[r['tests']['usual'] for r in g]
            print(kit,mode,'applied / wins / saved / lost',
                sum(any(f['changed'] for f in a['encounters']) for a in t),
                sum(a['w'] for a in t),sum(a['w']>v['w'] for a,v in zip(t,b)),
                sum(a['w']<v['w'] for a,v in zip(t,b)))


if __name__=='__main__':
    root=Path(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1')
    for suffix in ['', '-confirm', '-extra']:
        q=layout(root,suffix)
        if suffix!='-extra':
            payoff(root,suffix,q)
        if suffix:
            pressure(root,'-extra' if suffix=='-extra' else '',q)
            volume(root,suffix,q)
