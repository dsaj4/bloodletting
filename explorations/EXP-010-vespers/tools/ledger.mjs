// Render the task's sole set of review notes into a read-only, file:// compatible gallery.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const read=file=>readFileSync(resolve(root,file),'utf8').replace(/\r/g,'');
const record=read('../../docs/development/tasks/T-062-vespers/records/2026-12-15-review.md');
const sections=record.split('\n### R').slice(1);
if(sections.length!==8) throw Error('需要八轮记录');
const data=sections.map((text,i)=>{
  const n=i+1;
  const lines=text.split('\n').filter(Boolean);
  const [num,title]=lines[0].split(' · ');
  if(+num!==n)throw Error('轮次错误');
  const previous=JSON.parse(read('proofs/r'+n+'/cues.json')).previous;
  const critique=lines.slice(2,6).map(line=>{
    const [,key,value]=line.match(/^- \*\*(.+?)\*\*　(.+)$/);
    return [key,value];
  });
  const picked=lines[6].match(/^\*\*(.+?)\*\*　([^\[]+)/);
  for (const name of ['duel','read','action',...(n>=4?['rack0','rack1']:[]),...(n>=5?['cups']:[])]) {
    if(!existsSync(resolve(root,'proofs/r'+n+'/'+name+'.png')))throw Error('缺图 '+n+' '+name);
  }
  return {n,title,previous,idea:lines[1],critique,pick:picked[1],reason:picked[2].replace(/对照第五列的$/,'')};
});
const page=read('src/ledger.html').replace('/*__NOTES__*/',()=>JSON.stringify(data).replace(/</g,'\\u003c'));
writeFileSync(resolve(root,'proofs/index.html'),page);
console.log('proofs/index.html · '+data.length+' 轮');
