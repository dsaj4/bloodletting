"""Summarize structural probes. File names match the T-084 roles record."""
from collections import Counter
import json
from pathlib import Path
from statistics import median
import sys


def data(folder, name):
    with (Path(folder)/(name+'.jsonl')).open(encoding='utf-8-sig') as source:
        return [json.loads(line) for line in source]


def roles(folder):
    initial = data(folder, 'pairs')
    assert len(initial) == 246
    print('first item', *initial[0]['results'])
    for node in sorted({r['id'] for r in initial}):
        at = [r['results'] for r in initial if r['id'] == node]
        print(node, *[sum(x[k]['w'] for x in at) for k in at[0]])
    rows = data(folder, 'ablate')
    for mode in ['first', 'boss']:
        print(mode, 'eligible triggered saved lost bothEssential bothIncrease medianGainOnBothWins')
        for tag in ['chime', 'crush', 'shell', 'pump', 'point']:
            cases = [r for r in rows if r['goal'] == tag and
                     (r['first'] if mode == 'first' else r['id'] == '8A')]
            gains = [r['main']['h'] - r['off']['h'] for r in cases if r['main']['w'] and r['off']['w']]
            print(tag, len(cases), sum(r['fired'] for r in cases),
                  sum(r['main']['w'] > r['off']['w'] for r in cases),
                  sum(r['main']['w'] < r['off']['w'] for r in cases),
                  sum(r['main']['w'] and not (r['left']['w'] or r['right']['w']) for r in cases),
                  sum(r['main']['h'] > max(r['left']['h'], r['right']['h']) for r in cases),
                  round(median(gains), 3) if gains else None)
            with_payoff = [r for r in cases if 'payoff' in r]
            if with_payoff:
                print('without active bell-spending or knocking', len(with_payoff),
                      sum(r['main']['w'] > r['payoff']['w'] for r in with_payoff),
                      sum(r['main']['w'] < r['payoff']['w'] for r in with_payoff))
    water = data(folder, 'swap-water')
    print('pump', len(water), Counter((r['low']['w'], r['high']['w']) for r in water))
    for k in ['low', 'high']:
        print(k, Counter(r[k]['releases'] for r in water))


if __name__ == '__main__':
    roles(sys.argv[1])
