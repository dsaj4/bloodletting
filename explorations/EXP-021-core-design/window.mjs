// Compare immediate release, early single-use presses and a visible fixed wind-up.
// Options and weights here are laboratory settings, not adopted core rules.
import { a2 } from './tide.mjs';
import { runSet, sample } from './rounds.mjs';

export function windows() {
  const cases={};
  for(const kit of ['bell','guard']) {
    for (const [key,extra] of Object.entries({
      normal:{}, fixed:{layout:'swap'},short:{layout:'short'},gear:{mode:'gear',temple:'skip'},
      mixed:{mode:'mixed'},stop:{mode:'stop'},swapStop:{mode:'stop',layout:'swap'},
      one:{mode:'one'}, split:{layout:'split'},grab:{mode:'grab',layout:'sweep'},
    })) for (const [tempo,control] of Object.entries({
      full:{}, early:{cue:.75,lag:450}, beat:{cue:.75,wind:300,lag:450},
    })) cases[[kit,key,tempo].join('-')]={kit,tune:a2,...extra,control};
    for(const [label,base] of Object.entries({
      full:{},early:{cue:.75},beat:{cue:.75,wind:300},mid:{cue:.80,wind:200},
    })) for(const [k,extra] of Object.entries({
      quick:{lag:100},lower:{method:'lower'},all:{method:'wait'},slow:{lag:450},
      jitter:{lag:450,jitter:200,gap:400},miss:{lag:450,miss:2},deliberate:{lag:600,gap:500}
    })) cases[[kit,k,label].join('-')]={kit,tune:a2,control:{...base,...extra}};
  }
  return cases;
}
if (import.meta.main) runSet('tide-window',16,windows(),sample);
