import assert from 'node:assert/strict';
import { B } from '../r1.mjs';
import { twin } from '../twins.mjs';

// The four-piece fork among the three earlier cases in which both sides of
// each comparison actually fired at all five nonzero response delays.
export function labSample() {
  const {fast,dam}=twin(4010580177,4,'thin-shell');
  assert.deepEqual(fast.spec,dam.spec);
  assert.deepEqual(fast.spec.items.filter(p=>p.x).map(p=>p.n),[77,49,37,39]);
  const tag='T084-COVE-2';
  return {tag,hero:fast.spec,enemies:{rush:fast.enemy,elite:dam.enemy},starters:B.cards.slice(74,78)};
}
