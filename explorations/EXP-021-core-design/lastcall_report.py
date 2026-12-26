"""Sensitivity of the last rest. None of the extra recovery is live."""
from late_report import read_exact
from collections import Counter
import sys


def summarize(records):
    group=[q for q in records if q.get('heal') and q['missing']>0]
    print('eligible',len(group),'attempts',len(records),'with last pieces',
          sum(any(n in (56,57,58) for n in q['board']) for q in group))
    def tab(name,rs):
        print(name,len(rs),'distinct seeds',len(set(q['seed'] for q in rs)))
        print('d, smith wins / saves / costs vs heal / fewer cannon on double win / '
              'lower health option wins but this one loses / both wins / coequal HP / changed last / conditional saves-losses')
        for i,d in enumerate([0,6,12,18,999]):
            scores=Counter()
            for q in rs:
                s=q['sip'][i]
                a=q['heal']
                bare=q['sip'][0]
                if q['missing']<=d:
                    assert q['sip'][i]==q['sip'][-1]
                scores.update(dict(win=s[0],saved=s[0] and not a[0],cost=a[0] and not s[0],
                    easier=s[0] and a[0] and s[3]<a[3],reverse=bare[0] and not s[0],
                    both=s[0] and a[0],maxed=q['missing']<=d,last=bare[4]!=s[4],
                    safeSave=q['missing']<=d and s[0] and not a[0],safeLoss=q['missing']<=d and a[0] and not s[0]))
            print(d, *scores.values())
    tab('all',group)
    for kit in ['bell','thin']:
        tab(kit,[q for q in group if q['tag'].startswith(kit)])
    def synergy(q):
        return q['sip'][0][0] and not any(a[0] for a in (q['none'],q['heal'],q['sip'][-1]))
    for key,eligible in [
        ('only-low-plus',synergy),
        ('healing-undercuts-same-smith',lambda q:q['sip'][0][0] and not q['sip'][-1][0]),
        ('only-low-w/o-smith',lambda q:q['none'][0] and not q['heal'][0]),
        ('damaged-by-6',lambda q:q['sip'][0][0] and not q['sip'][1][0]),
        ('damaged-by-12',lambda q:q['sip'][0][0] and not q['sip'][2][0]),
        ('damaged-by-18',lambda q:q['sip'][0][0] and not q['sip'][3][0]),
    ]:
        rows=[q for q in group if eligible(q)]
        print(key,len(rows),'distinct seeds',len(set(q['seed'] for q in rows)),
              'fewer last-stand activations after full heal',sum(q['sip'][0][4]>q['sip'][-1][4] for q in rows),
              [(q['seed'],q['path'],q['tag']) for q in rows[:2]])
    print('last pieces with only-low-plus',Counter(n for q in group if synergy(q) for n in q['board'] if n in (56,57,58)))


if __name__=='__main__':
    summarize(read_exact(sys.argv[1] if len(sys.argv)>1 else '.tmp/t084-r1/lastcall.jsonl'))
