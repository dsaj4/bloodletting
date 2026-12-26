"""Count the same entries and fresh departures separately. No weights from internal prefix reuse."""
from collections import Counter,defaultdict
from statistics import mean,stdev
from pathlib import Path
import hashlib
import json
import sys


def entries(root):
    with (root/'sluice.jsonl').open(encoding='utf-8-sig') as f:
        m=json.loads(next(f))
        rows=list(map(json.loads,f))
    assert len(rows)==m['unique']
    with (root/'coast.jsonl').open(encoding='utf-8-sig') as f:
        next(f)
        for r in rows:
            ref=json.loads(next(f))
            assert all(ref[k]==r[k] for k in ('seed','path','tag'))
            assert r['setup']
        assert json.loads(next(f))['unique']==len(rows)
        assert not f.read().strip()
    def compare(label,q):
        a=[[r['tests']['normal'+str(t)]['w'] for t in m['delays']] for r in q]
        b=[[r['tests']['water'+str(t)]['w'] for t in m['delays']] for r in q]
        print(label,len(q),sum(v[1] for v in a),sum(v[1] for v in b),sum(v[1]<w[1] for v,w in zip(a,b)),
              sum(v[1]>w[1] for v,w in zip(a,b)),sum(len(set(v))>1 for v in a),sum(len(set(v))>1 for v in b),
              sum(max(v)<min(w) for v,w in zip(a,b)),sum(min(v)>max(w) for v,w in zip(a,b)))
    print('6B N original preset saved lost unstableBase unstablePreset stableSaved stableLost')
    compare('all',rows)
    for cap in sorted(set(r['setup']['cap'] for r in rows)):
        compare(cap,[r for r in rows if r['setup']['cap']==cap])
    group=[r for r in rows if r['setup']['cap']==16]
    for flag in (True,False):
        compare('wetBonus='+str(flag),[r for r in group if r['setup']['water']==flag])
    switches=Counter()
    for r in group:
        a,b=(r['tests'][k+'450']['strikes'] for k in ('normal','water'))
        switches[(a[0][1] if a else '-',b[0][1] if b else '-')]+=1
    print('16 L transition in first water state',switches)


def full(root):
    grouped=defaultdict(list)
    with (root/'delta.jsonl').open(encoding='utf-8-sig') as f:
        meta=json.loads(next(f))
        for i in range(meta['n']):
            seed=int.from_bytes(hashlib.sha256(f"T-084/{meta['stream']}/{i}".encode()).digest()[:4],'little')
            for path in range(35):
                for tag,profile in meta['profiles']:
                    r=json.loads(next(f))
                    assert (r['seed'],r['path'],r['tag'],r['profile'])==(seed,path,tag,profile)
                    assert list(r['tests'])==list(meta['methods'])
                    for q in r['tests'].values():
                        last=q['legs'][-1]
                        assert q['win']==(last[0]=='8A' and bool(last[4]))
                    grouped[tag.split('-')[0]+'-'+profile].append(r)
        assert not f.read().strip()
    return grouped


def paired(rows,key,ref):
    sets=defaultdict(list)
    d=Counter()
    for r in rows:
        a,b=(r['tests'][k]['win'] for k in (key,ref))
        d.update(dict(won=a,gain=a>b,lost=a<b))
        sets[r['seed']].append(100*(int(a)-int(b)))
    scores=[mean(v) for v in sets.values()]
    assert all(len(v)==35 for v in sets.values())
    return d['won'],d['gain'],d['lost'],round(mean(scores),2),round(1.96*stdev(scores)/len(scores)**.5,2)


def stats(label,rows):
    print(label,len(rows),'wins saved lost pp halfwidth; N6B W6B N16 W16 boss victoryWithoutGun halfHP')
    for key in rows[0]['tests']:
        vs='elite' if key in ('quick','slow') else 'regular'
        fights=[f for r in rows for f in r['tests'][key]['legs']]
        elite=[f for f in fights if f[0]=='6B']
        target=[f for f in elite if f[1]==16]
        boss=[f for f in fights if f[0]=='8A']
        print(key,*paired(rows,key,vs),len(elite),sum(f[4] for f in elite),
              len(target),sum(f[4] for f in target),len(boss),
              sum(f[4] and not f[6] for f in boss),sum(f[4] and f[5]>=f[10]/2 for f in boss))


def changes(rows,key):
    cases=Counter()
    first=Counter()
    for r in rows:
        a,b=(r['tests'][k] for k in ('regular',key))
        for u,v in zip(a['legs'],b['legs']):
            assert u[0]==v[0]
            if u[4]!=v[4]:
                cases[(u[0],'lost' if u[4] else 'gain')]+=1
                break
        for u,v in zip(a['legs'],b['legs']):
            if u[4:9]!=v[4:9]:
                first[u[0],u[1]]+=1
                break
    print(key,'opposite fight outcomes',cases,'first differences',first.most_common(10))


def deck(root,groups):
    with (root/'deck.jsonl').open(encoding='utf-8-sig') as f:
        meta=json.loads(next(f))
        entries=list(map(json.loads,f))
    expected={(r['seed'],r['path'],r['tag']) for g in groups.values() for r in g
              if any(v[0]=='6B' and v[1]==16 for v in r['tests']['regular']['legs'])}
    assert {(r['seed'],r['path'],r['tag']) for r in entries}==expected and len(entries)==len(expected)
    assert len(expected) <= meta['n']*len(meta['profiles'])*35
    for r in entries:
        options=r['tries']
        assert any(v[:2]==[r['upper'],0] and v[2:]==r['base'] for v in options)
        r['any']=any(v[2] for v in options)
        r['keep']=any(v[2] and not v[1] for v in options)
        r['drop']=any(v[2] and v[0]==r['upper'] for v in options)
        r['remove']=next((v[2] for v in options if v[:2]==[r['upper'],r['large']]),r['base'][0])
        r['lead']=max(v[3] for v in options)
    def counts(label,q):
        saved=[r for r in q if r['preset'][0] and not r['base'][0]]
        print('deck',label,len(q),'trials',sum(len(r['tries']) for r in q),
              'base/preset',sum(r['base'][0] for r in q),sum(r['preset'][0] for r in q),
              'any/keep/drop',*[sum(r[key] for r in q) for key in ('any','keep','drop')])
        print('preset-only gains vs base',len(saved),'any/keep/drop',*[sum(r[key] for r in saved) for key in ('any','keep','drop')],
              'preset wins and outperforms best grid by >=6 L',sum(r['preset'][1]>=r['lead']+6 for r in q))
        print('remove largest vs base',sum(r['remove']>r['base'][0] for r in q),sum(r['remove']<r['base'][0] for r in q),
              'beyond grids', [(r['seed'],r['path'],r['tag']) for r in saved if not r['any']][:2])
        fork=[r for r in q if r['alt']]
        for name,branch in [('matched',fork),('same layout',[r for r in fork if r['alt']['usual']])]:
            print(name,len(branch),'(6A,6B) net change in win',
                  Counter((r['alt']['preset'][0]-r['alt']['base'][0],r['preset'][0]-r['base'][0]) for r in branch))
            x=next((r for r in branch if not r['base'][0] and r['preset'][0] and r['alt']['base'][0] and not r['alt']['preset'][0]),None)
            if x:
                print({k:v for k,v in x.items() if k!='tries'})
    counts('raw',entries)
    counts('by input',list({r['entry']:r for r in entries}.values()))
    exceptions={r['entry']:r for r in entries if r['preset'][0] and not r['any']}
    with (root/'spread.jsonl').open(encoding='utf-8-sig') as f:
        moves=list(map(json.loads,f))
    assert set(exceptions)=={r['entry'] for r in moves} and len(exceptions)==len(moves)
    for r in moves:
        src=exceptions[r['entry']]
        assert all(r[k]==src[k] for k in ['seed','path','tag'])
        assert not r['regular']['w'] and r['delay']['w']
        assert len(set(tuple(a[:4]) for a in r['usable']))==len(r['usable'])
    print('exception seeds / grids / moves',len(set(r['seed'] for r in moves)),len(moves),sum(len(r['usable']) for r in moves))
    for i in (5,9):
        print('single piece',i,'success / no rotation needed / winning actions',
              sum(any(k[i] for k in r['usable']) for r in moves),
              sum(any(k[i] and not k[4] for k in r['usable']) for r in moves),
              sum(k[i] for r in moves for k in r['usable']))
    print('either successful',sum(any(k[5] or k[9] for k in r['usable']) for r in moves))
    print('manual (ordinary vs delayed wins at 5 speeds)',
          Counter((sum(b[1] for b in r['noRepeat']),sum(b[5] for b in r['noRepeat'])) for r in moves))


if __name__=='__main__':
    root=Path(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1')
    entries(root)
    groups=full(root)
    for label,rows in groups.items():
        stats(label,rows)
    growing=[r for label,rows in groups.items() if not label.endswith('-stop') for r in rows]
    for label in ('elite','all16','all'):
        changes(growing,label)
    deck(root,groups)
