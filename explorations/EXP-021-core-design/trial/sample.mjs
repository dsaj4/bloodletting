import assert from 'node:assert/strict';
import { B } from '../r1.mjs';
import { twin } from '../twins.mjs';

// Chosen from the timing survey for its broad opposing release windows, not as a random run.
export function labSample() {
  const {fast,dam}=twin(2683311819,25,'thin-shell');
  assert.deepEqual(fast.spec,dam.spec);
  const tag='T084-COVE-1';
  return {tag,hero:fast.spec,enemies:{rush:fast.enemy,elite:dam.enemy},starters:B.cards.slice(74,78)};
}
