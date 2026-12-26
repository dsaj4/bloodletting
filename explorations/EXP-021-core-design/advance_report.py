"""When the reward moves, keep its identity, turn count, route and input constant."""
from collections import Counter
from pathlib import Path
from statistics import mean,median,stdev
import json
import sys
import hashlib


def load(src):
    with Path(src).open(encoding='utf-8-sig') as f:
        m=json.loads(next(f))
        rows=list(map(json.loads,f))
    it=iter(rows)
    for i in range(m['n']):
        seed=int.from_bytes(hashlib.sha256(f"T-084/{m['stream']}/{i}".encode()).digest()[:4],'little')
        for path in m['paths']:
            for tag in m['tags']:
                r=next(it)
                assert (r['seed'],r['tag'],r['path'])==(seed,tag,path)
                assert list(r['all'])==m['trials'] and r['pick'] in r['offer']
    assert not list(it)
    return rows


def numbers(rows,key,reference):
    pairs=[(r['all'][key],r['all'][reference]) for r in rows]
    block=Counter()
    for r,(x,y) in zip(rows,pairs):
        block[r['seed']]+=int(x['win'])-int(y['win'])
    k=len(rows)//len(block)
    z=[g/k*100 for g in block.values()]
    return [sum(x['win'] for x,y in pairs),sum(x['win'] and not y['win'] for x,y in pairs),
            sum(y['win'] and not x['win'] for x,y in pairs),round(mean(z),2),
            round(1.96*stdev(z)/len(z)**.5,2) if len(z)>1 else 0]


def report(rows):
    print('tag version, successes at 2C / equipped / used / health up / down / 3B wins, then 7-path, 3-path win and paired changes')
    for tag in dict.fromkeys(r['tag'] for r in rows):
        q=[r for r in rows if r['tag']==tag]
        first=[r for r in q if r['path']==25]
        for name in ['full','full-early','disc','disc-early','disc-light','disc-fifty']:
            ref=name.split('-')[0]
            v=[r['all'][name] for r in first]
            delta=[round(r['all'][name]['h']-r['all'][ref]['h'],3) for r in first]
            print(tag,name,sum(r['arrived'] for r in v),sum(r['borrowed'] for r in v),sum(r['fire'] for r in v),
                  sum(d>0 for d in delta),sum(d<0 for d in delta),sum(bool(r['gate']) for r in v),
                  numbers([r for r in q if r['path']<=31],name,ref),numbers([r for r in q if r['path']>31],name,ref))
        for side in [True,False]:
            examples=[r for r in first if r['all']['disc-early']['gate']==side and r['all']['disc']['gate']!=side]
            print(tag,'changed gate to',side,[(r['seed'],r['first'],r['pick']) for r in examples[:3]])
    part=[r for r in rows if r['path']==25]
    for sgn in [1,-1]:
        picks=Counter(r['pick'] for r in part if sgn*(r['all']['disc-early']['h']-r['all']['disc']['h'])>0)
        print('health',sgn,picks.most_common(8))


if __name__=='__main__':
    report(load(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1/advance.jsonl'))
