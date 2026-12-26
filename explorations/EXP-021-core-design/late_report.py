"""All comparisons within prefix. Seed counts expose correlated copies of a fight."""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean, stdev, median
import json
import sys
import hashlib


def read_exact(src):
    with Path(src).open(encoding='utf-8-sig') as f:
        header=json.loads(next(f))
        rows=list(map(json.loads, f))
    it=iter(rows)
    for i in range(header['n']):
        seed=int.from_bytes(hashlib.sha256(f"T-084/{header['stream']}/{i}".encode()).digest()[:4],'little')
        for p,route in enumerate(header['routes']):
            for tag in header['finalKits']:
                v=next(it)
                assert (v['seed'],v['path'],v['tag'])==(seed,p,tag)
                if 'node' in v:
                    assert v['node']==route[5]
    assert not list(it)
    return rows


def load(src):
    return [describe(v) for v in read_exact(src)]


def playable(record):
    return record[record['base']]


def smith(t):
    return [s for s in t.get('smith',[]) if any(s['id']==p[0] for p in t['pins'])]


def can_grow(t):
    return t['grow']['w'] or any(s['w'] for s in smith(t))


def need_heal(t):
    return 'heal' in t and t['heal']['w'] and not can_grow(t)


def describe(v):
    if 'lost' in v:
        return v
    pool=v['results']
    skip=pool[0]
    assert not skip['n']
    take=next(t for t in pool if t['n']==v['take'])
    a,b=playable(skip),playable(take)
    both=a['w'] and b['w']
    others=[playable(t) for t in pool[1:]]
    assert not v['take'] or b['active'] or not b['used']
    m=smith(take)
    assert all(any(s['id']==p[0] for p in take['pins']) for s in m)
    # Last investment uses a combat-relevant option visible at the rest. The
    # forecast-free policy chooses the direct-supply piece if offered there.
    lead=take['pins'][0][0]
    upper=next((s for s in m if s['id']==lead),None)
    return dict(v, arrived=True, took=bool(v['take']), active=b['active'], used=b['used'],
        won=b['w'], skip=a['w'], fixed=b['w'] and not a['w'], hurt=a['w'] and not b['w'],
        rescued=not a['w'] and any(e['w'] for e in others),
        better=not b['w'] and any(e['w'] for e in others),
        both=both, safer=both and b['h']-a['h']>=5.999,
        risk=both and a['h']-b['h']>=5.999, sooner=both and a['t']-b['t']>=1.999,
        fewer=both and a['c']>b['c'], more=both and a['c']<b['c'],
        different=both and any(a[k]!=b[k] for k in ('h','t','c','d')),
        canAvoid=both and any(e['w'] and e['c']<a['c'] for e in others),
        spare=need_heal(skip) and can_grow(take), reverse=can_grow(skip) and need_heal(take),
        healOnly=need_heal(take), choice='heal' in take,
        canSmith=bool(m), canTop=bool(upper), full='heal' not in take,
        anySmith=any(s['w'] for s in m), smithOnly=not b['w'] and not take['grow']['w'] and any(s['w'] for s in m),
        maxOnly=take['grow']['w'] and 'heal' in take and not b['w'] and not any(s['w'] for s in m),
        topSave=bool(upper and upper['w'] and not b['w']),
        topLoss=bool(upper and not upper['w'] and b['w']),
        otherSmith=not b['w'] and any(s['w'] and s['id']!=lead for s in m),
        noCannon=b['w'] and not b['c'], safe=b['w'] and b['h']>=take['max']/2,
        start=skip['before'],missing=take['missing'], delta=b['h']-a['h'], slot=take,
        victoryTime=b['t'], remain=b['h'])


def table(group,fields):
    print('N',*fields)
    for label,q in group:
        print(label,len(q),*[sum(bool(r.get(k)) for r in q) for k in fields])


def report(all_rows):
    arrived=[v for v in all_rows if v.get('arrived')]
    def by(k,rows):
        return [(t,[r for r in rows if r[k]==t]) for t in sorted(set(r[k] for r in rows))]
    print('starts',len(all_rows),Counter(r.get('lost','arrived') for r in all_rows))
    group=[('all',arrived),*by('tag',arrived),*by('node',arrived)]
    table(group,'took active used won skip fixed hurt rescued better both safer risk sooner fewer more different canAvoid spare reverse'.split())
    table(group,'choice healOnly canSmith anySmith smithOnly maxOnly canTop topSave topLoss otherSmith full safe noCannon'.split())
    table([('full',[r for r in arrived if r['full']]),('missing',[r for r in arrived if r['choice']]),
        ('missing0to6',[r for r in arrived if 0<r['missing']<=6]),
        ('missing6plus',[r for r in arrived if r['missing']>6])],
          'choice won healOnly canSmith anySmith smithOnly canTop topSave topLoss otherSmith safe noCannon'.split())
    # Net change per departed run. Weight each seed equally, keep the 35 paths together.
    for label,rows in by('tag',all_rows):
        by_seed=defaultdict(list)
        for r in rows:
            by_seed[r['seed']].append(int(r.get('fixed',False))-int(r.get('hurt',False)))
        values=[mean(d)*100 for d in by_seed.values()]
        assert all(len(d)==35 for d in by_seed.values())
        print(label,'departure net points',round(mean(values),2),
              'half width',round(1.96*stdev(values)/len(values)**.5,2) if len(values)>1 else '-')
    for name in ['fixed','hurt','fewer','spare','smithOnly','topSave','topLoss','otherSmith']:
        q=[r for r in arrived if r.get(name)]
        print(name,len(set(r['seed'] for r in q)), 'seeds',Counter(r['take'] for r in q).most_common(4),
              [(r['seed'],r['path'],r['tag']) for r in q[:2]])
    print('winning remainder median',median(r['remain'] for r in arrived if r['won']))
    print('winning cannon shots',Counter(playable(r['slot'])['c'] for r in arrived if r['won']))


def linkage(main,file):
    with Path(file).open(encoding='utf-8-sig') as f:
        data=list(map(json.loads,f))
    expected=[r for r in main if r.get('arrived')]
    assert len(expected)==len(data)
    for x,y in zip(expected,data):
        assert all(x[k]==y[k] for k in ('seed','path','tag','take'))
        assert all(bool(x[k])==y['base'][k] for k in ('spare','reverse','hurt'))
        assert x['fixed']==y['base']['fix']
    print('aligned departure options',sum(t['exposed'] for t in data))
    for key in ['spare','reverse','fix','hurt']:
        before=[t for t in data if t['base'][key]]
        part=[t for t in data if t['adjusted'][key]]
        print(key,'previous',len(before),'retained',sum(t['adjusted'][key] for t in before),'now',len(part),
            'only by upgrading new',sum(t['newOnly'] for t in part),'aligned seeds',len({t['seed'] for t in part}))
        print('relation',Counter(k for t in part for k,v in t['relation'].items() if v))
        print('drop and do not restore displaced',Counter(k for t in part for k in ['develop','mustHeal','win'] if t['reduced'][k]))
        for relation in ['level','unchanged']:
            print(relation,[(t['seed'],t['path'],t['tag']) for t in part if t['relation'][relation]][:2])


if __name__=='__main__':
    main=load(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1/late.jsonl')
    report(main)
    if len(sys.argv)>2:
        linkage(main,sys.argv[2])
