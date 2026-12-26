import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash, randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';

export const here=path.dirname(fileURLToPath(import.meta.url));
export const project=path.resolve(here,'../../..');
export const shelf='explorations/EXP-004-parallel-lab/records';
export const batchId=/^B[0-9]{2,6}$/;
export const jobId=/^B\d{2,6}-R\d{2,4}-(S0[168]|FREE)-D\d{2,4}-A\d{2,4}$/;
export const previewExt=/\.(mp4|webm|png|jpe?g)$/i;
export const hash=data=>createHash('sha256').update(data).digest('hex');
const json=value=>JSON.stringify(value,null,2)+'\n';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const must=(ok,message)=>{if(!ok)throw Error(message)};
const str=x=>typeof x==='string'&&x.trim()&&x.length<=4000;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const random=()=>randomBytes(10).toString('hex');
const styles={S01:'s01-silver-copperplate',S06:'s06-glitched-archive',S08:'s08-candlelit-pixel'};
const inside=(base,file)=>{const sub=path.relative(base,file);return !path.isAbsolute(sub)&&sub!=='..'&&!sub.startsWith('..'+path.sep)};
const parts=name=>{
 must(typeof name==='string'&&name.length<240,'无效文件名');
 const list=name.split('/');
 for(const p of list)must(/^[\p{L}\p{N}_-][\p{L}\p{N}_. -]*$/u.test(p)&&!/[. ]$/.test(p)&&!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(p),'路径越界或文件名不安全 '+name);
 return list;
};
// Resolve each component. No junctions or symlinks may redirect an input or delivery.
export function safe(base,name){
 const target=path.resolve(base);
 let f=target;
 for(const segment of parts(name)){
  f=path.join(f,segment);
  if(fs.existsSync(f))must(!fs.lstatSync(f).isSymbolicLink()&&inside(target,fs.realpathSync(f)),'拒绝链接 '+name);
 }
 return f;
}
function write(base,name,data,locked=false){
 const f=safe(base,name);
 fs.mkdirSync(path.dirname(f),{recursive:true});
 fs.writeFileSync(f,data,{flag:'wx',mode:locked?0o444:0o644});
}
function sourceFor(id){
 const groups={HRT:'hearts',BTL:'bottles',VSL:'vessels',RLC:'relics',ENM:'enemies'};
 const prefix=id.split('-')[0];
 must(/^[A-Z]{3}-\d{4}$/.test(id)&&groups[prefix],'未知内容编号 '+id);
 return 'workspaces/gameplay-content/content/items/'+groups[prefix];
}
function uniq(list,what){must(list.length>0&&new Set(list).size===list.length,what+' 为空或重复')}
export function plan(config,root=project){
 const {batch,title,mode,scope,question,target,tolerance,budget,routes,events,variants,content}=config;
 must(batchId.test(batch)&&[title,scope,question,target,tolerance].every(str),'检查批次编号、题目、范围、设备、误差');
 must(['interactive','replay'].includes(mode),'能力类型必须为 interactive 或 replay');
 must([routes,events,variants,content].every(Array.isArray),'缺少路线、变体、内容或事件');
 must(['minutesPerVariant','slots','heavySlots','diskMB','firstPort'].every(k=>positive(budget?.[k]))&&budget.heavySlots<=budget.slots&&budget.firstPort>=1024,'资源参数错误');
 uniq(routes.map(r=>r.id),'路线');uniq(events.map(r=>r.id),'事件');
 must(events.every(e=>/^E\d+$/.test(e.id)&&str(e.action)&&str(e.expected)),'观察事件不完整');
 must(routes.every(r=>/^R\d{2,4}$/.test(r.id)&&str(r.name)&&str(r.hypothesis)),'路线字段不完整');
 must(variants.every(v=>(v.style==='FREE'||Object.hasOwn(styles,v.style))&&/^D\d{2,4}$/.test(v.design)&&positive(v.attempt)&&v.attempt<=9999&&str(v.idea)&&(!v.routes||(Array.isArray(v.routes)&&v.routes.length&&v.routes.every(id=>routes.some(r=>r.id===id))))),'检查变体风格、设计、重试编号、问题与可选 routes');
 const jobs=[];
 // Interleave routes within each style, not styles within each route.
 for(const v of variants)for(const r of routes){
  if(v.routes&&!v.routes.includes(r.id))continue;
  const n=jobs.length;
  jobs.push({id:[batch,r.id,v.style,v.design,'A'+String(v.attempt).padStart(2,'0')].join('-'),route:r.id,style:v.style,idea:v.idea,
   port:budget.firstPort+n,wave:1+Math.floor(n/budget.slots),renderSlot:1+Math.floor(n/budget.heavySlots)});
 }
 uniq(jobs.map(j=>j.id),'变体');must(jobs.at(-1).port<=65535&&routes.every(r=>jobs.some(j=>j.route===r.id)),'端口超限或存在空路线');
 const core='workspaces/gameplay-content',sources=[],texts={};
 let commit='unversioned',tracked=new Set();
 try{
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','ignore']}).trim();
  commit=git('rev-parse','HEAD');tracked=new Set(git('ls-tree','-r','--name-only','HEAD').split('\n'));
 }catch{}
 function add(source,id,audience='all'){
  const data=fs.readFileSync(safe(root,source)),raw=data.toString('utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n');
  const review=raw.match(/^review: (.+)$/m)?.[1],name=raw.match(/^title: (.+)$/m)?.[1];
  must(name&&review&&(audience!=='all'||review==='已通过'),'来源未获审阅或格式错误 '+source);
  let body=raw.replace(/^---\n[\s\S]*?\n---\n/,'');
  if(audience!=='all'){
   body=body.split('## 执行过程与登记明细')[1]?.split('\n## ')[0];
   must(body?.trim(),'缺少风格文字区 '+source);
  }
  // Export prose, never transclude reference assets or follow their links.
  const clean=body.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
   .replace(/\x60workspaces\/[^\x60\n]+\x60/g,'相应工作区')
   .replace(/https?:\/\/\S+/g,'').replace(/<\/?(?:img|video|audio|iframe|script)\b[^>]*>/gi,'').trim();
  must(clean&&!/data:(image|video)|\.(?:jpg|png|webp|mp4|blend)\b/i.test(clean),'导出文字含素材地址，请检查 '+source);
  const text=name+'\n\n'+clean+'\n';
  texts[id+'.txt']=text;
  sources.push({id,source,review,inHead:tracked.has(source),audience,original:hash(data),exported:hash(text)});
 }
 add(core+'/wiki/01-core-gdd-rules-wiki.md','GDD');
 function find(folder,prefix){
  const names=fs.readdirSync(safe(root,folder)).filter(x=>x.startsWith(prefix+'-')&&x.endsWith('.md'));
  must(names.length===1,'来源缺失或重名 '+prefix);return folder+'/'+names[0];
 }
 for(let i=1;i<=7;i++)add(find(core+'/rules','0'+i),'rule-0'+i);
 if(content.length)uniq(content,'内容');
 for(const id of content)add(find(sourceFor(id),id),id);
 for(const id of new Set(jobs.map(j=>j.style)))if(id!=='FREE')add('workspaces/audiovisual-interaction/art/style-cards/'+styles[id]+'/README.md',id,id);
 const common=json({batch,title,question,scope,mode,target,tolerance,events});
 texts['events.json']=common;
 const commonId=hash(json([common,...sources.filter(s=>s.audience==='all').map(s=>s.exported)]));
 return {batch,config,commit,commonId,sources,jobs,texts};
}
function inputs(p,style){
 return Object.fromEntries(Object.entries(p.texts).filter(([k])=>!k.startsWith('S0')||style==='all'||k===style+'.txt'));
}
function folder(p,j){return j.route+'/'+j.id}
function freeze(base,prefix,files,marks){
 for(const [name,text] of Object.entries(files)){
  const f=prefix+'/'+name;write(base,f,text,true);marks[f]=hash(text);
 }
}
function variantBrief(dir,j,r,p){
 const b=p.config.budget;
 const dispatch=p.config.dispatchOnly===true;
 return `你独立负责 ${j.id}。你与其他创作者并行，只在以下目录执行命令和写入，禁止覆盖、回滚、浏览其他人的文件。
${dir}
只读 input 里的总纲、规则、内容、events.json 和指定风格文字。先理解整局，再按题目精读。禁止追读项目、旧原型和其他变体，禁止使用现成美术、参考图转纹理或描摹。仅可调用获准的系统工具和通用库，记录来源。不得继续委派。即使宿主注入路径或项目规范，也不要扩大输入。
技术研究方向为 ${r.name}。问题为 ${r.hypothesis}
${j.style==='FREE'?'自由设计，无预设风格。':'从 '+j.style+' 的视觉原则出发，可重新诠释。'}
独立设计问题为 ${j.idea}
共同体验问题为 ${p.config.question}
自主设计构图、信息组织、材质和动态反馈。以完整作品回答问题。保留真实选择和后果，不得改变正式规则。有疑义只记录并通知总控。
预算 ${b.minutesPerVariant} 分钟，空间 ${b.diskMB} MB，专用端口 ${j.port}，第 ${j.wave} 波，重渲染时段 ${j.renderSlot}，${dispatch?'收到本简报即已放行。先读 input/events.json。其他路线也在并行，编译和渲染限制两线程，短预览优先，避免占满 GPU 或显存。无须长片、基准测试或验收报告。仅用本机已有工具，缺工具在本技术路线内变通，不安装系统软件、不操作主库。':'等总控放行。'}端口冲突请上报。
${dispatch?'收件仅需在作品目录最后写 receipt.json，沿用原编号和指纹。成功 status 为 submitted，entry 为 build/ 或 src/ 下可直接启动的相对文件，preview 为 evidence/preview.png，files 数组逐项列出 src/、build/、evidence/ 中的源件、运行所需文件、入口和预览，用正斜杠，不能含缓存和隐藏文件。owner 填自己的任务号，minutes 填实际分钟数。失败 status 为 failed 并填 failure。其他说明可简写，observations 可留空。先写好作品，最后一次性提交回执。不得改简报或 input。':`
源件置于 src/，构建置于 build/，关键画面置于 evidence/，缓存只放 cache/。核对 input/events.json。填写 receipt.json，提交明确的相对文件清单和一个短片或静帧。结论写出实际输入、复现命令、实测与局限。未完成也填 failed 和原因。不得修改本简报或 input。收到正式派工后才开始。`}`;
}
function template(p,j){
 return {id:j.id,commonId:p.commonId,inputId:j.inputId,mode:p.config.mode,status:'pending',owner:'',actualInputs:'',commands:'',environment:'',minutes:0,observations:p.config.events.map(e=>({id:e.id,result:''})),limitations:'',entry:'',files:[],preview:'',failure:''};
}
function assertOutside(root,dir){
 must(path.isAbsolute(dir),'运行目录须用绝对路径');
 let parent=path.resolve(dir);
 while(!fs.existsSync(parent)){
  must(path.dirname(parent)!==parent,'工作目录所在磁盘不可用');
  parent=path.dirname(parent);
 }
 const resolved=fs.realpathSync(parent);
 must(!inside(fs.realpathSync(root),resolved)&&!inside(root,dir),'工作目录须在项目外');
}
export function prepare(config,parent,root=project){
 const p=plan(config,root);
 assertOutside(root,parent);
 const dir=path.resolve(parent,p.batch);
 const reg=safe(root,shelf+'/'+p.batch);
 must(!fs.existsSync(dir)&&!fs.existsSync(reg),'批次已存在，请换编号，禁止覆盖');
 fs.mkdirSync(parent,{recursive:true});
 fs.mkdirSync(dir);
 const marks={};
 for(const j of p.jobs){
  const prefix=folder(p,j),fileSet=inputs(p,j.style);
  j.inputId=hash(json(fileSet));j.key=random();
  freeze(dir,prefix+'/input',fileSet,marks);
  freeze(dir,prefix,{'BRIEF.txt':variantBrief(path.resolve(dir,prefix),j,config.routes.find(r=>r.id===j.route),p)},marks);
  for(const name of ['src','build','evidence','cache','logs','tmp'])fs.mkdirSync(path.join(dir,prefix,name));
  write(dir,prefix+'/receipt.json',json(template(p,j)));
 }
 for(const r of config.routes){
  const list=p.jobs.filter(j=>j.route===r.id);
  const pre=r.id+'/control';
  const allowed=new Set(list.map(j=>j.style+'.txt'));
  freeze(dir,pre+'/input',Object.fromEntries(Object.entries(p.texts).filter(([k])=>!k.startsWith('S0')||allowed.has(k))),marks);
  const tasks=list.map(j=>[j.id,'第'+j.wave+'波','渲染序号'+j.renderSlot,'端口'+j.port,path.resolve(dir,folder(p,j))].join(' | '));
  if(config.dispatchOnly===true){
   const instruction=`${r.id} · ${r.name} · 只派发。每项交给一个独立无历史子任务，传对应 BRIEF.txt 原文。禁止继续委派。你只在 control 记录派发与收件状态。不读作品、不复建、不验收、不排名、不填 handoff。\n${tasks.join('\n')}`;
   freeze(dir,pre,{'ROUTE.txt':instruction},marks);
   continue;
  }
  const text=`你是 ${r.id} 的路线总控。研究 ${r.name}，验证「${r.hypothesis}」。
工作目录 ${path.resolve(dir,pre)}。共同输入 ${p.commonId}。
先读 input 里的总纲和七卷规则，复述玩家取舍、必须看懂的因果与可省略内容。不要追读主库或其他路线。
任务清单仅供准备。没有用户本轮的委派授权与并发预算不得启动。按项目统筹的全局排期放行，子任务使用全新上下文，只传该任务的 BRIEF.txt 正文。禁止共享创作结果或递归派单。
每个变体目录只归一名创作者。你只写 control。收片后在 control 下独立空目录依据声明复建、记录缺口，区分回放和真实交互。填写 handoff.json，逐件记录复验，给出一个主候选的任务编号与一个值得保留的局部优点。无可推荐作品时编号留空并在 next 说明。不能代替用户决定采纳。
${tasks.join('\n')}`;
  freeze(dir,pre,{'ROUTE.txt':text},marks);
  write(dir,pre+'/handoff.json',json({route:r.id,commonId:p.commonId,owner:'',understanding:'',questions:[],blocked:[],recommended:'',component:'',evidence:list.map(j=>({id:j.id,rebuild:'',behavior:'',sources:''})),next:''}));
 }
 // Preserve a single copy of each exported text after the external run folder is retired.
 const payload=json({...p,marks,dir,createdAt:new Date().toISOString()});
 write(dir,'batch.json',payload,true);
 fs.mkdirSync(path.dirname(reg),{recursive:true});fs.mkdirSync(reg);
 write(reg,'freeze.json',payload,true);
 return dir;
}
export function verify(dir,root=project,scope){
 assertOutside(root,dir);
 const id=path.basename(dir);
 must(batchId.test(id),'批次路径不正确');
 const pin=fs.readFileSync(safe(root,shelf+'/'+id+'/freeze.json'));
 const p=JSON.parse(pin);
 must(path.resolve(dir)===p.dir&&fs.readFileSync(safe(dir,'batch.json')).equals(pin),'批次清单或目录与统筹记录不符');
 // Check the shared pin every time. One damaged task must not block unrelated collections.
 const filter=j=>!scope||j.id===scope||j.route===scope;
 const jobs=p.jobs.filter(filter);
 must(jobs.length,'未知任务或路线');
 const prefixes=[...jobs.map(j=>folder(p,j)),...new Set(jobs.map(j=>j.route+'/control'))];
 const allowed=new Set(prefixes);
 for(const [rel,expected] of Object.entries(p.marks)){
  if(!allowed.has(rel.split('/').slice(0,2).join('/')))continue;
  must(hash(fs.readFileSync(safe(dir,rel)))===expected,'冻结输入已变化 '+rel);
 }
 for(const prefix of prefixes){
  for(const f of fs.readdirSync(safe(dir,prefix+'/input')))must(Object.hasOwn(p.marks,prefix+'/input/'+f),'输入目录有额外文件 '+f);
 }
 return p;
}
function describe(p,j){
 const f=safe(p.dir,folder(p,j)+'/receipt.json');
 must(fs.statSync(f).size<100000,'回执过大');
 const r=read(f);
 must(['pending','working','blocked','submitted','failed'].includes(r.status),'未知状态');
 must(r.id===j.id&&r.inputId===j.inputId&&r.commonId===p.commonId&&r.mode===p.config.mode,'回执身份或输入指纹错误');
 return r;
}
export function status(dir,root=project){
 const p=verify(dir,root);
 return p.jobs.map(j=>{
  const filed=fs.existsSync(safe(root,shelf+'/'+p.batch+'/'+j.id+'/result.json'));
  return {id:j.id,status:filed?'archived':describe(p,j).status,wave:j.wave,renderSlot:j.renderSlot,port:j.port};
 });
}
export function handoff(dir,route,root=project){
 const p=verify(dir,root,route),jobs=p.jobs.filter(j=>j.route===route);
 must(jobs.length,'未知路线');
 const h=read(safe(dir,route+'/control/handoff.json'));
 must(h.route===route&&h.commonId===p.commonId&&[h.owner,h.understanding,h.next].every(str),'缺少路线身份、游戏理解或下一步');
 must([h.questions,h.blocked].every(a=>Array.isArray(a)&&a.every(str))&&Array.isArray(h.evidence)&&h.evidence.length===jobs.length,'请列出全部复验和疑问');
 const base=safe(root,shelf+'/'+p.batch),eligible=[];
 for(const job of jobs){
  const f=safe(base,job.id+'/result.json');
  must(fs.existsSync(f),'未收件 '+job.id);
  const e=h.evidence.find(x=>x.id===job.id);
  must(e&&[e.rebuild,e.behavior,e.sources].every(str),'缺少复验结论 '+job.id);
  if(read(f).receipt.status==='submitted')eligible.push(job.id);
 }
 must(h.recommended===''||(eligible.includes(h.recommended)&&str(h.component)),'推荐必须来自该路线的交片并注明组件');
 write(base,'handoffs/'+route+'.json',json({...h,at:new Date().toISOString()}),true);
 return {route,count:jobs.length,recommended:h.recommended};
}
function previewOK(ext,b){
 if(ext==='.mp4')return b.toString('ascii',4,8)==='ftyp';
 if(ext==='.webm')return b.toString('hex',0,4)==='1a45dfa3';
 if(ext==='.png')return b.toString('hex',0,8)==='89504e470d0a1a0a';
 return b.toString('hex',0,3)==='ffd8ff';
}
export function collect(dir,id,root=project){
 const p=verify(dir,root,id),j=p.jobs.find(j=>j.id===id);
 must(j&&jobId.test(id),'未知任务');
 const reg=safe(root,shelf+'/'+p.batch);
 must(!fs.existsSync(safe(reg,id)),'已收件，重试使用独立编号');
 const r=describe(p,j),failed=r.status==='failed';
 must(failed||r.status==='submitted','未提交或未结案');
 if(p.config.dispatchOnly!==true)must(str(r.owner)&&str(r.actualInputs)&&Number.isFinite(r.minutes)&&r.minutes>=0,'缺少负责人、实际输入或工时');
 must(Array.isArray(r.files)&&r.files.length<=1000,'交付清单格式或数量错误');
 if(failed)must(str(r.failure),'缺少失败原因');
 else{
  if(p.config.dispatchOnly!==true){
   must([r.commands,r.environment,r.limitations,r.entry,r.preview].every(str),'补充复现命令、环境、限制、入口与预览');
   must(Array.isArray(r.observations)&&p.config.events.every(e=>r.observations.some(o=>o.id===e.id&&str(o.result))),'请记录所有观察点');
  }
  must(r.files.some(n=>n.startsWith('src/'))&&r.files.includes(r.entry)&&/^(src|build)\//.test(r.entry),'缺少源件或入口');
  must(r.files.includes(r.preview)&&r.preview.startsWith('evidence/')&&previewExt.test(r.preview),'缺少支持的预览');
 }
 if(r.files.length)uniq(r.files.map(n=>n.toLowerCase()),'文件');
 let total=0;
 const list=r.files.map(n=>{
  must(/^(src|build|evidence)\//.test(n)&&!/\.(?:pfx|key|pem|env)$/i.test(n),'文件不在许可范围 '+n);
  const file=safe(dir,folder(p,j)+'/'+n),stat=fs.lstatSync(file);
  must(stat.isFile()&&stat.nlink===1&&stat.size>0,'交付须为非空独立文件 '+n);
  total+=stat.size;
  must(total<=p.config.budget.diskMB*1024*1024,'交付超出预算');
  return {name:n,file};
 });
 // Copy into a private staging directory, then publish a complete result by rename.
 if(!failed){
  const fd=fs.openSync(list.find(x=>x.name===r.preview).file,'r');
  const header=Buffer.alloc(8);
  try{fs.readSync(fd,header)}finally{fs.closeSync(fd)}
  must(previewOK(path.extname(r.preview).toLowerCase(),header),'预览内容与扩展名不符');
 }
 const temp=fs.mkdtempSync(path.join(reg,'stage-'));
 const bytes=[];
 for(const {name,file} of list){
  const data=fs.readFileSync(file);
  if(!failed&&name===r.preview)must(previewOK(path.extname(name).toLowerCase(),data),'预览内容与扩展名不符');
  const digest=hash(data);
  const dest='objects/'+digest+'.bin';
  if(!fs.existsSync(safe(temp,dest)))write(temp,dest,data,true);
  bytes.push({name,digest,size:data.length});
 }
 write(temp,'result.json',json({receipt:r,files:bytes,collectedAt:new Date().toISOString()}),true);
 fs.renameSync(temp,path.join(reg,id));
 return {id,status:r.status,total,files:bytes.length};
}
export function unpack(batch,id,dest,root=project){
 must(batchId.test(batch)&&jobId.test(id)&&id.startsWith(batch+'-'),'批次或任务编号不符');
 assertOutside(root,dest);must(!fs.existsSync(dest),'目标必须为新目录');
 const base=safe(root,shelf+'/'+batch+'/'+id),res=read(safe(base,'result.json'));
 fs.mkdirSync(dest,{recursive:true});
 for(const {name,digest} of res.files){
  must(/^(src|build|evidence)\//.test(name)&&/^[a-f0-9]{64}$/.test(digest),'存档条目错误');
  const buf=fs.readFileSync(safe(base,'objects/'+digest+'.bin'));
  must(hash(buf)===digest,'存档校验失败 '+name);
  write(dest,name,buf);
 }
 write(dest,'receipt.json',json(res.receipt));
 return dest;
}
export const loadConfig=file=>read(file||path.join(here,'plan.example.json'));
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [cmd='plan',a,b,c]=process.argv.slice(2);
 try{
  if(cmd==='plan'){
   const {texts,...overview}=plan(loadConfig(a));
   console.log(json(overview));
  }else if(cmd==='prepare'&&a&&b)console.log('仅准备，未派工',prepare(loadConfig(a),b));
  else if(cmd==='verify'&&a){const p=verify(a);console.log(p.batch,p.commonId,p.jobs.length,'个独立任务包通过');}
  else if(cmd==='status'&&a)console.table(status(a));
  else if(cmd==='collect'&&a&&b)console.log(collect(a,b));
  else if(cmd==='handoff'&&a&&b)console.log(handoff(a,b));
  else if(cmd==='unpack'&&a&&b&&c)console.log(unpack(a,b,c));
  else throw Error('用法 lab -- plan [配置] | prepare 配置 仓库外绝对父目录 | verify 批次目录 | status 批次目录 | collect 批次目录 任务ID | handoff 批次目录 路线ID | unpack 批次ID 任务ID 新目录');
 }catch(e){console.error(e.message);process.exitCode=1}
}
