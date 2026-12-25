"""Read a complete rounds.mjs stream. Count attempted routes, never human players."""
from collections import Counter, defaultdict
from math import sqrt
from statistics import mean, stdev, median
from pathlib import Path
import json
import sys


def load(file):
    with Path(file).open(encoding='utf-8-sig') as src:
        meta = json.loads(next(src))
        rows = [json.loads(line) for line in src]
    assert len(rows) == meta['count'] * len(meta['paths'])
    assert len({(r['seed'], r['path']) for r in rows}) == len(rows)
    assert len({r['seed'] for r in rows}) == meta['count']
    assert {r['path'] for r in rows} == set(meta['paths'])
    assert all(r['scores'].keys() == meta['policies'].keys() for r in rows)
    return meta, rows


def paired(rows, left, right, metric=lambda run: int(run['win'])):
    values = defaultdict(list)
    pos, neg = 0, 0
    for r in rows:
        sample = r['scores']
        diff = metric(sample[left]) - metric(sample[right])
        pos += diff > 0
        neg += diff < 0
        values[r['seed']].append(diff)
    v = [mean(d) for d in values.values()]
    margin = 1.96 * stdev(v) / sqrt(len(v)) if len(v) > 1 else None
    return pos, neg, round(mean(v)*100, 2), round(margin*100, 2) if margin is not None else None


def line(meta, rows, key):
    runs = [r['scores'][key] for r in rows]
    no_shop = [r['scores'][key] for r in rows if r['path'] in meta['noShop']]
    lost = Counter(s['f'][-1][0] for s in runs if not s['win'])
    hp = [s['f'][-1][3] for s in runs if s['win']]
    return [key, len(hp), sum(s['win'] for s in no_shop), lost['3B']+lost['6B'],
            lost['8A'], len(runs)-len(hp)-sum(lost[k] for k in ['3B','6B','8A']),
            round(median(hp), 2) if hp else None]


def main(meta, rows):
    print('routes', len(rows), 'no shop', sum(r['path'] in meta['noShop'] for r in rows))
    print('case wins noShopWins eliteLoss bossLoss otherLoss winnerMedian')
    for name in meta['policies']:
        print(*line(meta, rows, name))
    if meta['series'] == 'tide-confirm':
        print('paired wins, losses, pp, 1.96 * SE across seeds')
        for kit in ['bell-', 'guard-']:
            for left, right in [('base', 'raw'), ('quick', 'slow'), ('sprint', 'deliberate'),
                                ('base', 'first'), ('base', 'single'), ('mixed', 'base'),
                                ('swap', 'swapFirst'), ('swap', 'base'), ('wait', 'base'),
                                ('gear', 'first'), ('hp', 'base'), ('delayDam', 'base')]:
                print(kit + left, right, *paired(rows, kit + left, kit + right))


if __name__ == '__main__':
    main(*load(sys.argv[1]))
