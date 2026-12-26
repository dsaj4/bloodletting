import fs from 'node:fs';
import path from 'node:path';
import {safe} from '../../../../workspaces/engineering-tools/parallel/batch.mjs';
const base='D:/BloodlettingRuns';
const rows=JSON.parse(fs.readFileSync(new URL('receipts.json',import.meta.url),'utf8'));
function relative(file,id){
 const rel=path.relative(base,file).replaceAll('\\','/');
 const [b,r]=id.split('-');
 if(!rel.startsWith(b+'/'+r+'/'+id+'/')||safe(base,rel)!==path.resolve(file))throw Error(id);
 return rel.split('/').map(encodeURIComponent).join('/');
}
function group(batch,title){
 const data=rows.filter(x=>x.label.startsWith(batch+'-'));
 const items=data.map(row=>{
  if(!/^B0[34]-\d\d$/.test(row.label))throw Error('invalid label');
  if(row.status!=='submitted')return '<article><b>'+row.label+'</b><p>'+({failed:'未交付',missing:'待补件'}[row.status]||'等待收件')+'</p></article>';
  const src=relative(row.preview,row.id),href=relative(row.entry,row.id);
  const web=/\.html?$/i.test(href);
  return '<article><a target="_blank" rel="noopener" href="'+src+'"><img loading="lazy" src="'+src+'" alt="'+row.label+' 预览"></a><div><b>'+row.label+'</b><a href="'+src+'" target="_blank" rel="noopener">原图</a><a class="go" href="'+(web?href:href.substring(0,href.lastIndexOf('/')+1))+'" target="_blank" rel="noopener">'+(web?'进入试玩 ↗':'启动目录 ↗')+'</a></div></article>';
 }).join('');
 return '<h2>'+title+' <small>'+data.filter(x=>x.status==='submitted').length+' / '+data.length+'</small></h2><section>'+items+'</section>';
}
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bloodletting · 第二期试玩</title>
<style>*{box-sizing:border-box}body{margin:36px auto;width:min(94%,1680px);font:15px/1.6 "Microsoft YaHei UI",sans-serif;color:#e5decd;background:#111214}h1{font:small-caps 38px Georgia,serif;letter-spacing:1px;margin:0}h2{font-size:19px;margin:28px 0 10px}small,p{color:#aaa39a;font-weight:400}small{margin-left:14px;font:16px Georgia}section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}article{background:#1c1d21;border:1px solid #373638;border-radius:9px;overflow:hidden}article>b,article>p{display:block;margin:16px}img{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;background:#08090b}div{display:flex;align-items:center;padding:12px 14px;gap:16px}b{letter-spacing:1px;margin-right:auto}a{color:#d7c5a7;text-decoration:none}.go{border:1px solid #72493e;background:#472d28;padding:5px 12px;border-radius:5px;color:#ffd7c0}a:hover{color:#fff}article:hover{border-color:#966659}@media(max-width:1080px){section{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:680px){section{grid-template-columns:1fr}}</style>
<h1>Bloodletting　/　第二期</h1><p>截流与反制　·　点击预览看原图，试玩在新标签页打开。编号对应审阅台，按批次分组。仅收件，未经独立验收。</p>
${group('B03','指定风格')}${group('B04','自由表达')}</html>`;
const file=safe(base,'第二期试玩.html');
if(fs.existsSync(file)&&!fs.readFileSync(file,'utf8').startsWith('<!--T-032-->'))throw Error('Refuse to replace an unrelated file');
fs.writeFileSync(file,'<!--T-032-->'+html);
console.log(file,rows.filter(r=>r.status==='submitted').length);
