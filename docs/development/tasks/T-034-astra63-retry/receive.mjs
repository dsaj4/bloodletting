// One-shot or bounded background intake. Never execute, rebuild or score the submitted program.
import fs from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import {collect,project,safe,shelf} from '../../../../workspaces/engineering-tools/parallel/batch.mjs';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const batches=['B05','B06'].map(id=>{
  const b=read(safe(project,shelf+'/'+id+'/freeze.json'));
  if(b.batch!==id||b.config.dispatchOnly!==true)throw Error('Wrong batch');
  return {...b,jobs:b.jobs.sort((x,y)=>x.key.localeCompare(y.key))};
});
function receive(b,j,index){
  const models=read(new URL('models.json',import.meta.url)).retry;
  const confirmed=role=>models.some(m=>m.route===j.route&&m.agent===role&&m.models.length===1&&m.models[0].model==='gpt-6.3-astra'&&m.models[0].effort==='max');
  if(!confirmed('lead')||!confirmed(j.style))return {id:j.id,label:b.batch+'-'+String(index+1).padStart(2,'0'),status:'unconfirmed'};
  const rel=shelf+'/'+b.batch+'/'+j.id+'/result.json';
  const job=j.route+'/'+j.id;
  const label=b.batch+'-'+String(index+1).padStart(2,'0');
  const result={label,id:j.id};
  try{
    if(!fs.existsSync(safe(project,rel))){
      const f=safe(b.dir,job+'/receipt.json');
      if(fs.statSync(f).size>=100000)throw Error('回执过大');
      const {status}=read(f);
      if(['pending','working','blocked'].includes(status))return {...result,status};
      collect(b.dir,j.id);
    }
    const {receipt:r,files}=read(safe(project,rel));
    return {...result,status:r.status,entry:r.status==='submitted'?safe(b.dir,job+'/'+r.entry):null,
      preview:r.status==='submitted'?safe(b.dir,job+'/'+r.preview):null,
      files:files.length,minutes:r.minutes,reason:r.failure||undefined};
  }catch(e){return {...result,status:'missing',reason:e.message.slice(0,240)}}
}
let last='';
const end=Date.now()+(process.argv.includes('--watch')?165*60*1000:0);
do{
  const rows=batches.flatMap(b=>b.jobs.map((j,i)=>receive(b,j,i)));
  const body=JSON.stringify(rows,null,2)+'\n';
  if(last!==body){
    const out=new URL('receipts.json',import.meta.url);
    fs.writeFileSync(out,body);
    const n=s=>rows.filter(r=>r.status===s).length;
    console.log(new Date().toISOString(),{submitted:n('submitted'),failed:n('failed'),missing:n('missing'),remaining:rows.length-n('submitted')-n('failed')});
    last=body;
  }
  if(rows.every(r=>['submitted','failed'].includes(r.status))||Date.now()>=end)break;
  await delay(45000);
}while(true);
