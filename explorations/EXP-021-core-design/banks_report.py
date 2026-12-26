"""Test whether aiming for one capacity outperforms existing identities on fresh seeds."""
from collections import defaultdict,Counter
from statistics import mean,stdev
from pathlib import Path
import hashlib
import json
import sys


def read(file):
    groups=defaultdict(list)
    with Path(file).open(encoding='utf-8-sig') as f:
        meta=json.loads(next(f))
        for i in range(meta['n']):
            seed=int.from_bytes(hashlib.sha256(f"T-084/{meta['stream']}/{i}".encode()).digest()[:4],'little')
            for path in range(35):
                for kit in meta['kits']:
                    r=json.loads(next(f))
                    assert (r['seed'],r['path'],r['kit'])==(seed,path,kit)
                    assert list(r['tests'])==meta['goals']
                    for goal,(a,b) in r['tests'].items():
                        assert not a['selected'] and b['selected']==(a['cap']==16)
                        assert b['at']==a['at'] and (b['gate'] is None)==(a['at'] is None)
                        if not b['selected']:
                            assert a==b
                        if goal=='stock':
                            assert a['at']==r['tests']['free'][0]['at']
                    groups[kit].append(r)
        assert not f.read().strip()
    return meta,groups


def gap(q,k,ix,ref='free',base=1):
    pairs=[(r['seed'],r['tests'][k][ix]['w'],r['tests'][ref][base]['w']) for r in q]
    groups=defaultdict(list)
    for seed,a,b in pairs:
        groups[seed].append(100*(int(a)-int(b)))
    values=[mean(v) for v in groups.values()]
    return (sum(a>b for _,a,b in pairs),sum(a<b for _,a,b in pairs),
            round(mean(values),2),round(1.96*stdev(values)/len(values)**.5,2))


def report(meta,groups):
    for name,q in groups.items():
        print(name,len(q),'N6B N16 / 6B wins, act wins before-after / actual family, victory with it / half quiet bypass / vs free with supply')
        for k in meta['goals']:
            pairs=[r['tests'][k] for r in q]
            arrive=[b for a,b in pairs if b['gate'] is not None]
            sixteen=[b for b in arrive if b['cap']==16]
            wins=[sum(x[i]['w'] for x in pairs) for i in (0,1)]
            gate=[sum(bool(x[i]['gate']) for x in pairs) for i in (0,1)]
            matched=[b for a,b in pairs if (k in b['did'] if k in meta['goals'][2:-2] else b['did'])]
            print(k,len(arrive),len(sixteen),*gate,*wins,len(matched),sum(b['w'] for b in matched),
                  sum(b['half'] for a,b in pairs),sum(b['quiet'] for a,b in pairs),
                  sum(r['tests'][k][1]['w'] for r in q if r['path'] in meta['noShop']),gap(q,k,1))
            if k in ('stock','size'):
                keys=Counter(tuple(sorted(b['ids'])) for b in sixteen)
                print('  with preset vs without',gap(q,k,1,k,0),'without vs free',gap(q,k,0,'free',0),
                      'sets',len(keys),'top',keys.most_common(2))
        for ix in [0,1]:
            base=[r['tests']['free'][ix] for r in q]
            greedy=[r['tests']['stock'][ix] for r in q]
            up=[(a,b) for a,b in zip(base,greedy) if b['cap']==16 and a['cap']!=16]
            print('stock shifts',ix,len(up),'6B gains/losses, act gains/losses',
                  sum(b['gate']>a['gate'] for a,b in up),sum(b['gate']<a['gate'] for a,b in up),
                  sum(b['w']>a['w'] for a,b in up),sum(b['w']<a['w'] for a,b in up))


if __name__=='__main__':
    report(*read(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1/banks.jsonl'))
