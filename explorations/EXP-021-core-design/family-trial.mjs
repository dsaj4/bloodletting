// Hold all controls and preferences fixed while substituting one sample value at a time.
import { a2 } from './tide.mjs';
import { deltas } from './kit-test.mjs';
import { fleet, families } from './builds.mjs';

export function styles() {
  const policies={};
  for(const kit of ['bell','guard']) {
    const variable=kit==='bell'?'cover':'thin';
    const trial={...a2,kitDelta:deltas[kit][variable]};
    const primary={
      base:{},stop:{mode:'stop'},keep:{top:'first'},second:{top:'second'},
      pivot:{goal:'pivot'},mix:{goal:'pivot',mode:'mixed'},split:{separate:true},
      short:{top:'natural'},blood:{pact:true},highPump:{goal:'pump',highPump:true},
      early:{tune:{...a2,early:66}},earlyStop:{mode:'stop',tune:{...a2,early:66}},
      ...Object.fromEntries(Object.keys(families).map(goal=>[goal,{goal}]))
    };
    for (const [k,p] of Object.entries(primary)) {
      const defaults={kit,leaveDry:true};
      policies[kit+'-'+k]={...defaults,...p};
      if (!['split','short','blood','highPump','pump','crush','point'].includes(k))
        policies[kit+'-'+variable+'-'+k]={...defaults,...p,tune:{...trial,...p.tune}};
    }
  }
  return policies;
}
if (import.meta.main) fleet('family-confirm',40,styles());
