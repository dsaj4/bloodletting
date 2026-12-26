"""Summarize the pre-declared UI cues and changes of sign across real 5A forks."""
from collections import Counter
from roles import data
import sys


def compare(rows, new, old):
    return (sum(new(r) > 0 >= old(r) for r in rows), sum(old(r) > 0 >= new(r) for r in rows))


def investigate(folder):
    rows = data(folder, 'decisions')
    print('single-entry', len(rows), Counter(r['id'] for r in rows))
    for name in dict.fromkeys(m for r in rows for m in r['states']):
        relevant = [r['states'] for r in rows if name in r['states']]
        print(name, len(relevant), compare(relevant, lambda s: s[name]['w'], lambda s: s['tap']['w']))
    thresholds = data(folder, 'threshold')
    print('separate entrance sample', len(thresholds))
    for node in ['3B', '6A', '6B', '8A']:
        eligible = [r for r in thresholds if r['id'] == node and 49 in r['target']]
        print(node, len(eligible), compare(eligible, lambda s: s['bow'][2], lambda s: s['tap'][2]))
    pairs = data(folder, 'twins')
    print('paired', len(pairs), Counter(r['tag'] for r in pairs))
    for foe in ['rush', 'dam']:
        print(foe, [compare(pairs, lambda s: s[foe + 'Hold'][i], lambda s: s[foe + 'Tap'][i]) for i in range(5)])
    keep = [r for r in pairs if min(r['rushTap']+r['damHold']) > 0 >= max(r['rushHold']+r['damTap'])]
    print('all five', len(keep), Counter(r['tag'] for r in keep))
    print('widest margin', max(keep, key=lambda r: min(min(r['rushTap']+r['damHold']), -max(r['rushHold']+r['damTap']))))


if __name__ == '__main__':
    investigate(sys.argv[1])
