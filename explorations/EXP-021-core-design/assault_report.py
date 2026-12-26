"""All versions share a departure. Collapse common prefixes for 3B, and group uncertainty by seed."""
from collections import Counter,defaultdict
from statistics import mean,stdev,median
from pathlib import Path
import hashlib
import sys
import json


def read(file):
    data=defaultdict(dict)
    with Path(file).open(encoding='utf-8-sig') as f:
        m=json.loads(next(f))
        for i in range(m['n']):
            seed=int.from_bytes(hashlib.sha256(f"T-084/{m['stream']}/{i}".encode()).digest()[:4],'little')
            for path in m['paths']:
                for tag,mode,_,*arm in m['menus']:
                    r=json.loads(next(f))
                    label=arm[0] if arm else mode
                    assert (r['seed'],r['path'],r['tag'],r.get('arm',r['mode']))==(seed,path,tag,label)
                    assert list(r['tests'])==m['designs']
                    tests=r['tests']
                    for q in tests.values():
                        assert q['win']==(q['fights'][-1]['id']=='8A' and q['fights'][-1]['w'])
                    if not any(t['id']=='3B' for t in tests['full']['fights']):
                        assert all(q==tests['full'] for q in tests.values())
                    data[(tag.split('-')[0],label)][seed,path]=tests
        assert not f.read().strip()
    return data,m


def passages(rows,version):
    branch={}
    for (seed,path),scores in rows.items():
        for f in scores[version]['fights']:
            if f['id']!='3B':
                continue
            marker=(seed,path>=25)
            assert f==branch.setdefault(marker,f)
    return branch


def count(rows,key):
    return sum(bool(q[key]['win']) for q in rows.values())


def diff(rows,new,base='full'):
    nets=defaultdict(list)
    up=down=0
    for (seed,_),s in rows.items():
        a,b=int(s[new]['win']),int(s[base]['win'])
        up+=a>b
        down+=a<b
        nets[seed].append(100*(a-b))
    z=[mean(ws) for ws in nets.values()]
    return [up,down,round(mean(z),2),round(1.96*stdev(z)/len(z)**.5,2) if len(z)>1 else 0]


def pressure(data,m):
    print('policy,version, early success / warned / wall fired / two walls / median remaining on wins / act wins / net changes')
    for (kit,label),rows in data.items():
        if label in ['quick','slow']:
            continue
        for v in m['designs']:
            branch=passages(rows,v)
            stats=list(branch.values())
            good=[s['h'] for s in stats if s['w']]
            print(kit,label,v,len(good),sum(s['dam'][0]>0 for s in stats),sum(s['dam'][1]>0 for s in stats),
                  sum(s['dam'][1]>=2 for s in stats),round(median(good),1) if good else None,
                  count(rows,v),*diff(rows,v))
    if (next(iter(data))[0],'quick') not in data:
        return
    for kit in ['thin','bell']:
        a=data[(kit,'zero')]
        for v in m['designs']:
            print(kit,v,'zero gain over stopping',count(a,v)-count(data[kit,'stop'],v),
                  'win flips at 100/600',
                  [sum(s[v]['win']!=data[kit,speed][key][v]['win'] for key,s in a.items()) for speed in ['quick','slow']])
            for via in [False,True]:
                starts=[s for (seed,is_late),s in passages(a,v).items() if is_late==via]
                print('3B after', '2C' if via else '2A',sum(s['w'] for s in starts),'/',len(starts))
            if v=='full':
                continue
            resolves=Counter()
            for scores in a.values():
                prior=scores['full']
                if prior['win'] or prior['fights'][-1]['id']!='3B':
                    continue
                alt=scores[v]
                resolves['won' if alt['win'] else alt['fights'][-1]['id']]+=1
            print('previous 3B losses',resolves)


def group_at_entry(f):
    if f['n']<3:
        return 'two'
    if not f['ready']:
        return 'unpaired'
    return 'pair' if len(f['ready'])==1 else 'multi'


def curve(data,v):
    print('curve',v,'N W median entrance, exit, duration, actions on wins, at least one interaction, no/few cannon')
    def line(name,rooms):
        won=[r for r in rooms if r['w']]
        def mid(q,k):
            return round(median(r[k] for r in q),2) if q else '-'
        print(name,len(rooms),len(won),mid(rooms,'start'),mid(won,'h'),mid(won,'t'),mid(won,'actions'),
              sum(bool(r['did']) for r in rooms),sum(r['cannon']==0 for r in won),sum(r['cannon']==1 for r in won))
    for label in ['zero','pivot']:
        visits=defaultdict(list)
        if ('thin',label) not in data:
            continue
        for k in ['thin','bell']:
            for t in data[k,label].values():
                for f in t[v]['fights']:
                    visits[f['id']].append(f)
        if label=='zero':
            for node in sorted(visits):
                line(node,visits[node])
        for node in ['6B','8A']:
            for k in ['two','unpaired','pair','multi']:
                line(label+' '+node+' '+k,[f for f in visits[node] if group_at_entry(f)==k])


if __name__=='__main__':
    data,m=read(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1/ascent.jsonl')
    pressure(data,m)
    if len(m['paths'])==35:
        curve(data,sys.argv[2] if len(sys.argv)>2 else 'disc')
