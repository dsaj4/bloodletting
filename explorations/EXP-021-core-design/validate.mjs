// Frozen before running the all-route confirmation set. The same seed is used under every variant.
import { a2 } from './tide.mjs';
import { runSet, all } from './rounds.mjs';

export const beat={cue:.75,wind:300};
export function validate() {
  const policies={};
  for (const kit of ['bell','guard']) {
    const variants={
      raw:{control:{}}, quick:{control:{lag:100}}, slow:{control:{lag:450}},
      open:{tune:{first:44},control:{}}, r1:{tune:{},control:{}}, prime:{control:{cue:.75,lag:450}},
      base:{}, sprint:{control:{...beat,lag:100}}, deliberate:{control:{...beat,lag:600,gap:500}},
      jitter:{control:{...beat,lag:450,jitter:200,gap:400}}, missed:{control:{...beat,lag:450,miss:2}},
      wait:{control:{...beat,lag:450,method:'lower'}}, waitRaw:{control:{method:'lower'}},
      first:{mode:'stop'}, single:{mode:'one'}, swapFirst:{mode:'stop',layout:'swap'},
      gear:{mode:'gear',temple:'skip'},mixed:{mode:'mixed'},grab:{mode:'grab',layout:'sweep'},
      swap:{layout:'swap'}, short:{layout:'short'},split:{layout:'split'},
      light:{tune:{...a2,boss:72}}, still:{tune:{...a2,delay:0}},
      normalRush:{tune:{...a2,rush:54}}, normalFork:{tune:{...a2,fork:0}},
      hp:{tune:{...a2,elite:66}}, delayDam:{tune:{...a2,dam:1}},
    };
    for (const [key,v] of Object.entries(variants))
      policies[kit+'-'+key]={kit,tune:a2,control:{...beat,lag:450},...v};
  }
  return policies;
}
if (import.meta.main) runSet('tide-confirm',32,validate(),all);
