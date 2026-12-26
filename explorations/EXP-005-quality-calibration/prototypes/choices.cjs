'use strict';
// T-037. Only observations enter these rules. No game imports or access to the scorer.
// A larger value is preferred. Same value means no preference. Seconds can be null.
function boardKeys({joined, seconds, hit}, lastLoss) {
  // In this trial there are only four pieces. A single hammer hit is at most 22.
  // The offset separates two preference classes and never trades a hit for a second.
  const maxHit=22;
  if (!(hit>=0 && hit<=maxHit)) throw Error('Revisit the display range');
  const known = Number.isFinite(seconds);
  return {
    split: Number(!joined),
    burst: hit,
    fast: known ? -seconds : -Infinity,
    twice: !(lastLoss>0) ? null : known ? (2*seconds<=lastLoss ? maxHit+1 : 0)+hit : -Infinity
  };
}

// Decisions in independent runs. Only an optional notebook persists.
// Return the slot, or -1 for the pass button. Unknown quotes never become cash.
function pick({names,cash,pass}, book, aim, investigate=false) {
  const seen=names.map(n=>book.get(n));
  if (investigate && seen.includes(undefined)) return seen.indexOf(undefined);
  if (aim==='cash') {
    const best=Math.max(pass,...seen.filter(Number.isFinite));
    return best>pass ? seen.indexOf(best) : -1;
  }
  if (!['one','two'].includes(aim)) throw Error('Unknown goal');
  const target=aim==='one' ? 12 : 18;
  if (cash+pass>=target) return -1;
  return seen.findIndex(q=>Number.isFinite(q) && q+cash>=target);
}

module.exports={boardKeys,pick};
