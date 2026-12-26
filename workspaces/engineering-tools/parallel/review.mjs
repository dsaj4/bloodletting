import fs from 'node:fs';
import path from 'node:path';
import {batchId,jobId,safe,here,shelf,hash,previewExt} from './batch.mjs';

const demo='EXP003',json=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const mime={'.mp4':'video/mp4','.webm':'video/webm','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const recordDir=(base,batch)=>safe(base,shelf+'/'+batch);
const demoDir='explorations/EXP-003-clean-render';
function registry(base){
 const dir=safe(base,shelf),ids=[];
 if(fs.existsSync(dir))for(const b of fs.readdirSync(dir).filter(v=>batchId.test(v)).sort().reverse()){
  const f=safe(dir,b+'/freeze.json');
  if(fs.existsSync(f))ids.push({id:b,title:json(f).config.title});
 }
 if(fs.existsSync(safe(base,demoDir+'/A/original.mp4')))ids.push({id:demo,title:'悬心与玻璃器皿'});
 return ids;
}
function examples(base){
 const items=[];
 for(const [g,tech] of [['A','C++ · OpenGL'],['B','Blender · Cycles'],['C','Python · ModernGL']]){
  for(const [stage,label] of [['original','原片'],['changed','结构修改'],['pixel','像素版']]){
   const file=safe(base,demoDir+'/'+g+'/'+stage+'.mp4');
   if(fs.existsSync(file))items.push({key:hash('lab03/'+g).slice(0,10)+hash(stage).slice(0,10),group:label,status:'submitted',type:'video',file,
    details:{id:g,route:tech,mode:'replay',entry:demoDir+'/'+g+'/'+stage+'.mp4',source:demoDir+'/'+g+'/'+(stage==='original'?'notes':'changes')+'.txt'}});
  }
 }
 return {id:demo,demo:true,title:'悬心与玻璃器皿',mode:'replay',question:'观察滴血入杯的瞬间。哪一版最容易看清液面、杯沿和飞溅？',items};
}
function board(base,batch){
 if(batch===demo)return examples(base);
 const dir=recordDir(base,batch),p=json(safe(dir,'freeze.json'));
 const items=p.jobs.map(j=>{
  if(!jobId.test(j.id)||!j.id.startsWith(batch+'-')||!/^[a-f0-9]{20}$/.test(j.key))throw Error('批次格式错误');
  const route=p.config.routes.find(r=>r.id===j.route);
  const item={key:j.key,group:'全部样本',status:'pending',details:{id:j.id,route:route.name,question:j.idea,style:j.style,wave:j.wave,renderSlot:j.renderSlot}};
  const f=safe(dir,j.id+'/result.json');
  if(!fs.existsSync(f))return item;
  const {receipt:r,files}=json(f);
  item.status=r.status;item.details={...item.details,receipt:r,files};
  if(r.status==='submitted'){
   const evidence=files.find(e=>e.name===r.preview);
   if(!evidence||!previewExt.test(evidence.name)||!/^[a-f0-9]{64}$/.test(evidence.digest))throw Error('预览清单错误');
   item.file=safe(dir,j.id+'/objects/'+evidence.digest+'.bin');
   item.ext=path.extname(r.preview).toLowerCase();
   item.type=mime[item.ext].startsWith('video')?'video':'image';
  }
  return item;
 });
 return {id:batch,demo:false,title:p.config.title,mode:p.config.mode,question:p.config.question,events:p.config.events,commonId:p.commonId,items};
}
function history(base,batch){
 const folder=safe(base,shelf+'/'+batch+'/reviews');
 if(!fs.existsSync(folder))return [];
 return fs.readdirSync(folder).filter(f=>/^\d{8}\.json$/.test(f)).sort().map(n=>json(safe(folder,n)));
}
function save(base,batch,review,expected){
 const prefix=shelf+'/'+batch+'/reviews';
 const folder=safe(base,prefix);
 fs.mkdirSync(folder,{recursive:true});
 const f=safe(base,prefix+'/'+String(expected+1).padStart(8,'0')+'.json');
 fs.writeFileSync(f,JSON.stringify({...review,at:new Date().toISOString()},null,2)+'\n',{flag:'wx'});
}
function media(req,res,send,item){
 if(!item?.file)return send(404,'{}');
 const size=fs.statSync(item.file).size,range=req.headers.range;
 let first=0,last=size-1;
 if(range){
  const m=range.match(/^bytes=(\d+)-(\d*)$/);
  if(!m||Number(m[1])>last||(m[2]&&Number(m[2])<Number(m[1]))){
   res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end();
  }
  first=Number(m[1]);if(m[2])last=Math.min(last,Number(m[2]));
 }
 res.writeHead(range?206:200,{'Content-Type':mime[item.ext||'.mp4'],'Accept-Ranges':'bytes','Content-Length':last-first+1,
  'Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=120',
  ...(range?{'Content-Range':'bytes '+first+'-'+last+'/'+size}:{})});
 if(req.method==='HEAD')return res.end();
 const stream=fs.createReadStream(item.file,{start:first,end:last});
 res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);
}
const assets=new Map([['/lab/',['index.html','text/html']],['/lab/desk.css',['desk.css','text/css']],['/lab/desk.js',['desk.js','text/javascript']]]);
export async function serveLab({base,req,res,url,send,readJsonBody,checkSameOriginPost}){
 const reply=(status,data)=>send(status,JSON.stringify(data)),fail=(status,error)=>reply(status,{error});
 const readOnly=['GET','HEAD'].includes(req.method);
 if(url.pathname==='/lab/api/review'){
  if(!checkSameOriginPost(req,send,'保存实验意见'))return;
  if(req.headers.origin!=='http://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return fail(403,'仅接受同源 JSON');
  let payload;
  try{payload=await readJsonBody(req,18000)}catch{return fail(400,'无效的评价') }
  const {batch,key,choice,note,component,time,version,revealed}=payload||{};
  if(!registry(base).some(b=>b.id===batch)||!board(base,batch).items.some(i=>i.key===key&&i.status==='submitted'))return fail(404,'样本不存在');
  if(!['未定','保留','复测','暂缓'].includes(choice)||typeof note!=='string'||note.length>2000||typeof component!=='string'||component.length>120||!Number.isFinite(time)||time<0||typeof revealed!=='boolean')return fail(400,'请检查意见、时间和组件');
  if(history(base,batch).length!==version)return fail(409,'已有新意见，请先导出草稿或复制意见后刷新');
  try{save(base,batch,{key,choice,note,component,time,revealed},version)}
  catch(e){if(e.code==='EEXIST')return fail(409,'并发修改，请刷新');throw e}
  return reply(200,{version:version+1,record:history(base,batch)[version]});
 }
 if(!readOnly)return fail(405,'仅可读取');
 if(assets.has(url.pathname)){
  const [name,type]=assets.get(url.pathname);
  return send(200,fs.readFileSync(path.join(here,name)),type);
 }
 if(url.pathname==='/lab/api/batches')return reply(200,registry(base));
 const batch=url.searchParams.get('batch');
 if(!registry(base).some(b=>b.id===batch))return fail(404,'未知批次');
 const data=board(base,batch);
 if(url.pathname==='/lab/api/media')return media(req,res,send,data.items.find(i=>i.key===url.searchParams.get('key')));
 if(url.pathname!=='/lab/api/board')return fail(404,'无此入口');
 const reveal=url.searchParams.get('reveal')==='yes';
 if(reveal&&!data.demo){
  const dir=recordDir(base,batch),routes=json(safe(dir,'freeze.json')).config.routes;
  data.handoffs=routes.map(r=>safe(dir,'handoffs/'+r.id+'.json')).filter(f=>fs.existsSync(f)).map(json);
 }
 data.items=data.items.sort((a,b)=>a.key.localeCompare(b.key)).map(({file,ext,details,...publicItem})=>reveal?{...publicItem,details}:publicItem);
 data.history=history(base,batch);
 data.version=data.history.length;
 if(!reveal)data.history=data.history.filter(r=>!r.revealed);
 return reply(200,data);
}
