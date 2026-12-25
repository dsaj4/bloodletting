// Dev comparisons. Choose a combination only after investigating the underlying timing.
import { a2 } from './tide.mjs';
import { runSet } from './rounds.mjs';

export function cross() {
  const cases={};
  const variants={
    base:{}, fixed:{layout:'swap'}, short:{layout:'short'},
    wait:{control:{method:'wait'}},low:{control:{method:'lower'}},notice:{control:{method:'warn'}},
    late:{tune:{...a2,dam:1}},later:{tune:{...a2,dam:2}}, hp:{tune:{...a2,elite:66}},
    buffer:{control:{cue:0.85}},wide:{control:{cue:0.75}},
    both:{control:{cue:0.85,method:'lower'}},heart:{temple:'heart2'},bottle:{temple:'bottle2'},
  };
  for (const kit of ['bell','guard']) for (const [code,p] of Object.entries(variants)) {
    for (const lag of [100,300,450]) {
      cases[kit+'-'+code+'-'+lag]={kit,tune:a2,...p,control:{...p.control,lag}};
    }
  }
  return cases;
}
if (import.meta.main) runSet('tide-dev',12,cross());
