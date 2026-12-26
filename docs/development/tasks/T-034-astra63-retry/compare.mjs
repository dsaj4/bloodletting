import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {safe} from '../../../../workspaces/engineering-tools/parallel/batch.mjs';
const base='D:/BloodlettingRuns';
const read=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
const previous=read('../T-032-parallel-dispatch/receipts.json');
const retry=read('receipts.json');
const key=id=>id.split('-').slice(1,4).join('-');
const routeName=Object.fromEntries(read('B05.json').routes.map(r=>[r.id,r.name]));
const styles={S01:'银白铜版蚀刻', S06:'故障监测档案', S08:'烛光炼金像素', FREE:'自由表达'};
if(new Set(retry.map(r=>key(r.id))).size!==20||previous.length!==20)throw Error('批次数量不匹配');
function relative(file,id){
 const rel=path.relative(base,file).replaceAll('\\','/');
 const [b,r]=id.split('-');
 if(!rel.startsWith(b+'/'+r+'/'+id+'/')||safe(base,rel)!==path.resolve(file)||!fs.statSync(file).isFile())throw Error(id);
 return rel.split('/').map(encodeURIComponent).join('/');
}
function card(r,model){
 if(r.status!=='submitted')return {status:r.status};
 const url=relative(r.entry,r.id);
 return {model,label:r.label,src:relative(r.preview,r.id),url,web:/\.html?$/i.test(url),minutes:r.minutes};
}
const order=previous.map(r=>key(r.id)).sort((a,b)=>{
 const hash=k=>createHash('sha256').update('t034-duel/'+k).digest('hex');
 return hash(a).localeCompare(hash(b));
});
const pairs=previous.map((r,i)=>{
 const k=key(r.id), other=retry.find(x=>key(x.id)===k);
 if(!other)throw Error(k);
 const [route,style]=k.split('-');
 const newer=card(other,'6.3 Astra'),older=card(r,'6.2 Sol');
 return {id:k,no:i+1,route,style,title:routeName[route]+' · '+styles[style],newer,cards:order.indexOf(k)<10?[newer,older]:[older,newer]};
});
const html=fs.readFileSync(new URL('compare.template.html',import.meta.url),'utf8').replace('/*PAIRS*/[]',()=>JSON.stringify(pairs).replaceAll('<','\\u003c'));
const out=safe(base,'Astra63同题对照.html');
if(fs.existsSync(out)&&!fs.readFileSync(out,'utf8').startsWith('<!--T-034-->'))throw Error('已有其他同名页面');
fs.writeFileSync(out,html);
console.log('当前已收',pairs.filter(x=>x.newer.src).length,'/ 20');
