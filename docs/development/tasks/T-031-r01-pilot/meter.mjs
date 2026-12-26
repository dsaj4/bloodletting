import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

// Read only counter events for explicitly selected sessions. Never emit raw log lines.
const [date,cutoff,...sessions]=process.argv.slice(2);
if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(cutoff)))throw Error('Expected YYYY-MM-DD, cutoff ISO and role=UUID');
const folder=path.join(process.env.CODEX_HOME || path.join(os.homedir(),'.codex'),'sessions',...date.split('-'));
const files=fs.readdirSync(folder);
const rows=[];
for(const pair of sessions){
  const [role,id]=pair.split('=');
  if(!/^[a-z0-9-]+$/i.test(role)||!/^[a-f0-9-]{36}$/.test(id))throw Error('Check session selection');
  const matches=files.filter(f=>f.endsWith(id+'.jsonl')||f.includes(id+'_'));
  if(!matches.length){rows.push({role,unavailable:true});continue}
  const candidates=[];
  for(const name of matches){
    let base,first,last,previous,requests=0,maxUncached=0,peakAt=null,peakCached=null;
    const rl=readline.createInterface({input:fs.createReadStream(path.join(folder,name)),crlfDelay:Infinity});
    for await(const line of rl){
      if(!line.includes('"type":"token_count"'))continue;
      let e;
      try{e=JSON.parse(line)}catch{continue}
      if(e.type!=='event_msg'||e.payload?.type!=='token_count')continue;
      const entry=e.payload.info?.total_token_usage;
      if(!entry||!Number.isFinite(entry.total_tokens))continue;
      if(Date.parse(e.timestamp)<Date.parse(cutoff)){base=entry;continue}
      if(!first)first=e.timestamp;
      if(previous!==entry.total_tokens){
        requests++;
        const before=last||base;
        const added=entry.input_tokens-entry.cached_input_tokens-
          ((before?.input_tokens||0)-(before?.cached_input_tokens||0));
        if(added>maxUncached){
          maxUncached=added;peakAt=e.timestamp;
          peakCached=e.payload.info.last_token_usage?.cached_input_tokens;
        }
      }
      previous=entry.total_tokens;
      last={...entry,at:e.timestamp};
    }
    if(!last)continue;
    const diff=k=>last[k]-(base?.[k]||0);
    const input=diff('input_tokens'),cached=diff('cached_input_tokens'),output=diff('output_tokens'),total=diff('total_tokens');
    if(input+output!==total||input<cached||cached<0||output<0)throw Error('Nonadditive usage in '+role);
    candidates.push({role,first,at:last.at,requests,input,cached,uncached:input-cached,output,total,uncachedPlusOutput:input-cached+output,baseline:base?.total_tokens||0,maxUncached,peakAt,peakCached});
  }
  if(candidates.length>1)throw Error('Multiple active counters for '+role);
  rows.push(candidates[0]||{role,unavailable:true});
}
console.log(JSON.stringify(rows,null,2));
