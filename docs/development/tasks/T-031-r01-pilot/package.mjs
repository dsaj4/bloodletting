import fs from 'node:fs';
import path from 'node:path';
import {hash,project,safe,shelf} from '../../../../workspaces/engineering-tools/parallel/batch.mjs';

// Generate a local menu only for restored, hash-verified entries of this pilot.
const base=process.argv[2];
if(!base||!path.isAbsolute(base))throw Error('Provide the absolute R01-Play directory');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
let rows=[];
for(const [index,name] of ['B01-01','B01-02','B01-03','B02-01'].entries()){
 const dir=safe(base,name),batch=name.slice(0,3),n=Number(name.slice(4))-1;
 const root=safe(project,shelf+'/'+batch);
 const job=read(safe(root,'freeze.json')).jobs.sort((a,b)=>a.key.localeCompare(b.key))[n];
 const {receipt:r,files}=read(safe(root,job.id+'/result.json'));
 if(r.id!==job.id||r.status!=='submitted'||!/^build\/[a-z0-9_-]+\.exe$/i.test(r.entry))throw Error('Check '+name);
 if(!files.some(f=>f.name===r.entry))throw Error('Missing entry '+name);
 for(const f of files)if(hash(fs.readFileSync(safe(dir,f.name)))!==f.digest)throw Error('Hash mismatch '+name);
 const film=files.find(f=>/^evidence\/[a-z0-9._-]+\.mp4$/i.test(f.name));
 if(!/^evidence\/[a-z0-9._-]+\.png$/i.test(r.preview))throw Error('Check preview');
 rows.push({index:index+1,name,entry:r.entry.substring(6),film:film?.name,preview:r.preview});
}
const cmd=['@echo off','setlocal','chcp 65001 >nul','pushd "%~dp0" || exit /b 1',':menu','cls',
 'echo.','echo    BLOODLETTING     /     R01','echo.','echo    指定风格组    1    2    3','echo    自由表达组    4','echo.',
 'echo    左键点满杯，按住右键查看器物。关掉游戏后可以继续选择。','echo.',
 'choice /C 1234Q /N /M "    按 1 到 4 启动，按 Q 退出    "',
 'if errorlevel 5 goto done',...rows.toReversed().map(r=>'if errorlevel '+r.index+' goto play'+r.index),'goto done',
 ...rows.flatMap(r=>[':play'+r.index,'start "" /wait "' +r.name+'\\build\\'+r.entry+'"','goto menu']),
 ':done','popd','endlocal',''];
const card=r=>'<article><header><b>'+r.name+'</b>'+(r.index===4?'自由表达':'指定风格')+' · 试玩按 '+r.index+'</header>'+(r.film?'<video controls preload="none" poster="'+r.name+'/'+r.preview+'" src="'+r.name+'/'+r.film+'"></video>':'<img src="'+r.name+'/'+r.preview+'">')+'<a href="'+r.name+'/'+r.preview+'">查看 4.8 秒原图 ↗</a></article>';
const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bloodletting · R01</title><style>*{box-sizing:border-box}body{color:#eae2d1;background:#101113;margin:3vw auto;width:min(94%,1700px);font:15px/1.6 "Microsoft YaHei UI",sans-serif}h1{font:small-caps 36px Georgia,serif;margin:0}p{color:#bebbb5;margin:6px 0 24px}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}article{background:#191a1d;border:1px solid #393837}header,a{padding:12px 16px;display:block}b{color:#ff896d;letter-spacing:2px;margin-right:20px}a{color:#ddc09c;text-decoration:none;font-size:13px}video,img{width:100%;aspect-ratio:16/9;background:black;display:block} @media(max-width:900px){main{grid-template-columns:1fr}}</style><h1>Bloodletting　/　R01</h1><p>截流与反制　·　封面均为第 4.8 秒。各片的操作时机不同。双击同目录的「启动试玩.cmd」进入实机。</p><main>'+rows.map(card).join('')+'</main></html>';
fs.writeFileSync(safe(base,'启动试玩.cmd'),cmd.join('\r\n'),{flag:'wx'});
fs.writeFileSync(safe(base,'短片对照.html'),html,{flag:'wx'});
console.log(rows);
