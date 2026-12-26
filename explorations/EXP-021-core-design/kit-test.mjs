import { a2 } from './tide.mjs';
import { sample } from './rounds.mjs';
import { fleet } from './builds.mjs';

// Attack and shield changes only affect battle instances, never inventory, rewards or upgrade history.
export const deltas={
  bell:{same:{}, cover:{74:{shield:1}}, trade:{74:{shield:1,hit:-1},75:{hit:1}}, echo:{75:{shield:1}}},
  guard:{same:{}, dull:{77:{hit:-1}}, thin:{77:{shield:-1}}, trade:{76:{hit:1},77:{hit:-1}},
    share:{76:{shield:1},77:{shield:-1}}},
};
export function searches() {
  const cases={};
  for (const [kit,params] of Object.entries(deltas)) for (const [tag,delta] of Object.entries(params)) {
    const common={kit,tune:{...a2,kitDelta:delta},leaveDry:true};
    for(const [label,v] of Object.entries({
      none:{mode:'none'},first:{mode:'stop'},base:{},swap:{top:'second'},keep:{top:'first'},
      adapt:{goal:'pivot'},mixed:{goal:'pivot',mode:'mixed'},
    })) cases[[kit,tag,label].join('-')]={...common,...v};
  }
  return cases;
}
if (import.meta.main) fleet('kit-dev',20,searches(),sample);
