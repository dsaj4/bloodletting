import { run } from './assault.mjs';
import { all } from './rounds.mjs';
import { control } from './pairs.mjs';

// Freeze the two selected one-change versions. Verify every route, both starting
// kits, an alternate collection policy, and slow/fast inputs under the same 75% cue.
const menus=[];
for(const k of ['thin','bell']){
  const base=k+'-free';
  for(const mode of ['stop','zero','mixed']) menus.push([base,mode,{}]);
  menus.push([k+'-pivot','zero',{},'pivot']);
  for(const [label,lag,gap] of [['quick',100,250],['slow',600,500]])
    menus.push([base,'zero',{control:{...control,lag,gap}},label]);
}
run(Number(process.argv[2]||64),process.argv[3]||'ascent-1',all,menus,['full','short','disc']);
