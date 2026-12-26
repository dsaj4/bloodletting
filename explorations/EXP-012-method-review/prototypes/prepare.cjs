'use strict';
// Pack the actual working files. No Git checkout, project index or historical
// instructions are used as the isolated agent's entrypoint.
const path = require('node:path');
const fs = require('node:fs');
const {run,walk,read,writeNew,need,hash,regular}=require('./gate.cjs');
const repo=path.resolve(__dirname,'../../..');
const source=key=>path.join(repo,key);
const here=key=>path.resolve(__dirname,'..',key);
const closure='docs/development/archive/tasks/T-065-research-closeout/task.md';
const roots=['explorations/EXP-005-quality-calibration','explorations/EXP-009-content-generation'];
const game='workspaces/gameplay-content',proto='prototypes/first-playable';
const entry=`'use strict';
try {
  const dir=require('node:path').dirname(__dirname);
  console.log(require('../Desk/gate.cjs').run(dir, process.argv.slice(2)));
} catch(e) { console.error(e.message); process.exitCode=1; }
`;
const units = file=>Object.fromEntries(Array.from(read(file).toString('utf8').matchAll(
  /<!-- unit:(\w+) -->\s*([\s\S]*?)\s*<!-- \/unit -->/g),m=>[m[1],m[2]+'\n']));
function omitNavigation(text) {
  return text.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/,'')
    .replace(/^> \*\*[^\n]*主线导航[^\n]*\n/gm,'')
    .replace(/\[([^\]\n]*)\]\([^\n)]*\)/g,'$1').trim()+'\n';
}
function feedback(text){
  const rows=[...text.matchAll(/^\| (尖塔|小丑|背包) \[不?推荐 \d+\]\((https:\/\/steamcommunity\.com\/[^)]+\/recommended\/\d+\/)\) \| ([^|\n]+) \|/gm)]
    .map(([,game,url,paraphrase])=>[({尖塔:'杀戮尖塔',小丑:'小丑牌',背包:'背包乱斗'})[game],url,paraphrase.trim()]);
  need(rows.length===12&&new Set(rows.map(r=>r[1])).size===12,'反馈样本结构已变，请核对。');
  for(const title of ['杀戮尖塔','小丑牌','背包乱斗'])need(rows.filter(r=>r[0]===title).length===4,'每作需要四条来源。');
  rows.sort((a,b)=>hash(a[1]).localeCompare(hash(b[1])));
  return '游戏\t来源\t研究者转述（非原话，未独立核实）\n'+rows.map(r=>r.join('\t')).join('\n')+'\n';
}
function inventory(text){
  const rows=text.split(/\r?\n/).filter(l=>/^\| \[T-\d+\]/.test(l));
  need(rows.length===25,'盘点任务数有变，请核查输入。');
  return rows.map(line=>{
    const id=line.match(/T-\d+/)[0];
    const links=Array.from(line.matchAll(/\]\(([^)]+)\)/g),m=>path.posix.join(path.posix.dirname(closure),m[1]));
    const [task,main,...evidence]=links;
    need(task.startsWith('docs/development/tasks/'+id+'-')&&task.endsWith('/task.md')&&roots.some(d=>main.startsWith(d+'/')),'任务索引异常 '+id);
    return {id,task,main,evidence};
  });
}
const tsv=byId=>'编号\t相对 in 的路径（同项以制表符分隔）\n'+
  Object.entries(byId).map(([id,list])=>[id,...list].join('\t')).join('\n')+'\n';
function prepare(root){
  need(path.isAbsolute(root)&&!fs.existsSync(root),'请指定一个尚不存在的绝对目录。');
  const parent=fs.realpathSync(path.dirname(root));
  const sub=path.relative(repo,path.join(parent,path.basename(root)));
  need(path.isAbsolute(sub)||sub.startsWith('..'+path.sep),'隔离目录必须位于项目树外。');
  for(let p=parent;;p=path.dirname(p)){
    for(const x of ['AGENTS.md','AGENTS.override.md','.git'])need(!fs.existsSync(path.join(p,x)),'上层目录含项目上下文 '+p);
    if(path.dirname(p)===p)break;
  }
  const u=units(here('research/protocol.md'));
  const start=units(here('README.md')).start;
  for(const k of ['policy','reader','done','1','2','3','4','5','6'])need(u[k],'指令未找到 '+k);
  need(start,'缺少启动词。');
  const files=[],sources={},unique=new Set(),payload=new Map();
  function add(stage,key,b,reader=false){
    need(!unique.has(key)&&!key.includes('\\')&&!key.split('/').some(s=>s==='..'||s===''||s.includes(':')),'重名或无效路径 '+key);
    need(path.basename(key).toLowerCase()!=='agents.md','输入不得有嵌套指令。');
    unique.add(key);
    const bytes=Buffer.isBuffer(b)?b:Buffer.from(b);
    files.push({stage,key,sha:hash(bytes),reader});
    payload.set(key,bytes);
  }
  function ingest(stage,key,reader=false,filter){
    regular(source(key));
    const bytes=read(source(key));
    sources[key]=hash(bytes);
    add(stage,key,filter?filter(bytes.toString('utf8')):bytes,reader);
  }
  const docs=key=>walk(source(key)).filter(f=>f.endsWith('.md')).map(f=>key+'/'+f);
  const core=['wiki','rules'].flatMap(sub=>docs(game+'/'+sub));
  const content=['wiki','lexicon','items'].flatMap(sub=>docs(game+'/content/'+sub));
  need(core.length===8&&content.length===31,'核实已审阅玩法与内容数量。');
  for(const key of [...core,...content]){
    need(/^review: 已通过\s*$/m.test(read(source(key)).toString('utf8')),'审阅状态变化 '+key);
    const first=core.includes(key);
    ingest(first?1:2,key,true,first?omitNavigation:null);
  }
  ingest(2,game+'/content/locations/first-playable.md');
  const photo=walk(source(proto)).filter(f=>!f.startsWith('.tmp/'));
  for(const rel of photo)ingest(/^src\/(cards|engine|run)\.js$/.test(rel)?2:/^(qa|src|evidence)\//.test(rel)?3:4,proto+'/'+rel);
  add(2,'feedback.tsv',feedback(read(source(roots[0]+'/research/cases.md')).toString('utf8')));
  ingest(5,closure);
  const index=inventory(payload.get(closure).toString('utf8'));
  const claims=Object.fromEntries(index.map(r=>[r.id,[r.main,r.task]]));
  const records=Object.fromEntries(index.map(r=>[r.id,[]]));
  need(Object.keys(records).length===25,'有重复的原任务。');
  for(const r of index)ingest(4,r.task);
  let researchCount=0;
  const notes=[];
  for(const rootKey of roots)for(const rel of walk(source(rootKey))){
    const key=rootKey+'/'+rel;
    researchCount++;
    const paper=index.find(r=>r.main===key);
    const evidence=!paper&&rel.startsWith('research/');
    const script=rel.endsWith('.cjs')||/\/(early-play|first-hit-core|replay-fight|timing-play)\.js$/.test(rel);
    ingest(evidence||script?3:4,key);
    if(evidence){
      const direct=index.find(r=>r.evidence.includes(key))?.id;
      const tag=rel.endsWith('.md')?payload.get(key).toString('utf8').match(/^change_record: .*?(T-\d+)/m)?.[1]:undefined;
      // The three retire-* records cite the preceding task in their
      // front matter. The actual T-048 task and its paper link them.
      const id=direct||(/^research\/retire-/.test(rel)?'T-048':tag);
      need(records[id],'未能定位研究归属 '+rel);
      if(tag&&id!==tag){
        need(id==='T-048'&&tag==='T-047'&&payload.get(claims[id][1]).toString('utf8').includes(rel),'发现未核实的归属差异 '+rel);
        notes.push([key,tag,id]);
      }
      records[id].push(key);
    }
  }
  need(researchCount===293,'研究文件数变化，请先查证。');
  for(const {id,main,evidence} of index){
    need(unique.has(main)&&records[id].length&&evidence.every(k=>unique.has(k)),'缺少证据或主稿 '+id);
  }
  add(3,'records.tsv',tsv(records));
  add(4,'authors.tsv',tsv(claims));
  const early=[start,u.policy,u[1],...files.filter(f=>f.stage===1).map(r=>payload.get(r.key).toString('utf8'))].join('\n');
  need(!/T-0(?:3[3-9]|[4-6]\d)|EXP-00[59]|六问|收尾盘点|archive\/tasks|D:\\bloodletting|explorations\//i.test(early),'开场出现历史线索。');
  const gateFile=read(path.join(__dirname,'gate.cjs'));
  const readerEntry=entry.replace('.run(dir,','.reveal(dir,');
  const meta={files,units:u,entry,readerEntry,maps:{'03-findings.tsv':records,'04-review.tsv':claims},notes,sources,gate:hash(gateFile)};
  // No writes until the input is complete. Never reuse an existing run.
  fs.mkdirSync(root);
  const desk=path.join(root,'Desk'),work=path.join(root,'Work');
  for(const sub of ['in','out','scratch'])fs.mkdirSync(path.join(work,sub),{recursive:true});
  for(const [key,bytes] of payload)writeNew(path.join(desk,'input',key),bytes);
  const manifest=JSON.stringify(meta,null,2);
  writeNew(path.join(desk,'pack.json'),manifest);
  writeNew(path.join(desk,'gate.cjs'),gateFile);
  writeNew(path.join(desk,'state.json'),JSON.stringify({manifest:hash(manifest),seals:[]}));
  writeNew(path.join(work,'step.cjs'),entry);
  writeNew(path.join(work,'AGENTS.md'),u.policy);
  writeNew(path.join(root,'START.txt'),start);
  const status=run(root,['status']);
  return {root,status,manifest:hash(manifest),researchCount,taskCount:index.length,originals:Object.keys(sources).length,
    perStage:[1,2,3,4,5,6].map(n=>files.filter(f=>f.stage===n).length),notes};
}
if(require.main===module){
  try{
    need(process.argv.length===3,'node prepare.cjs <绝对路径>');
    console.log(JSON.stringify(prepare(process.argv[2]),null,2));
  }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={prepare,units,repo,closure,roots};
