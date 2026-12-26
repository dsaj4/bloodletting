'use strict';
// Exercise release mechanics only in a disposable run, never the live Work.
const t=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const os=require('node:os');
const fs=require('node:fs');
const {spawnSync}=require('node:child_process');
const {prepare,repo,closure,roots}=require('./prepare.cjs');
const {hash,read,walk,fields,outputs}=require('./gate.cjs');
const txt=file=>read(file).toString('utf8');
const json=file=>JSON.parse(txt(file));
t.test('fresh pack through detached use, with mechanical fixtures only',async ctx=>{
  const tmp=fs.realpathSync(os.tmpdir());
  const parent=fs.mkdtempSync(path.join(tmp,'bl-isolation-067-'));
  const original=fs.realpathSync(parent);
  ctx.after(()=>{
    assert.equal(fs.realpathSync(parent),original);
    assert.equal(path.dirname(original),tmp);
    assert.match(path.basename(original),/^bl-isolation-067-[a-zA-Z0-9]+$/);
    fs.rmSync(original,{recursive:true});
  });
  const base=path.join(parent,'test');
  const work=path.join(base,'Work'),reader=path.join(base,'Reader');
  const inside=key=>path.join(work,key),at=key=>path.join(base,'Desk',key);
  const out=name=>inside('out/'+name);
  const cmd=(cwd,ok,...args)=>{
    const name=cwd===work?'step.cjs':'compare.cjs';
    const res=spawnSync(process.execPath,[name,...args],{cwd,encoding:'utf8',windowsHide:true});
    assert.equal(res.status,ok?0:1,[...args,res.stdout,res.stderr].join('\n'));
    return (res.stdout+res.stderr).trim();
  };
  const status=()=>cmd(work,true,'status');
  const seal=(n,ok=true)=>cmd(work,ok,'seal',String(n));
  const pack=prepare(base);
  const meta=json(at('pack.json'));
  function make(name) {
    if(name.endsWith('.tsv'))return [fields[name].join('\t'),...Object.entries(meta.maps[name]).map(
      ([id,paths])=>[id,paths[0]+'#样例','样本甲','样本乙',name.startsWith('04')?'限用':'样本丙','样本丁'].join('\t')
    )].join('\n');
    return fields[name].length?fields[name].map(k=>'## '+k+'\n仅用于程序测试的样例').join('\n\n'):'仅用于程序测试的虚拟成品';
  }
  function fill(n){
    for(const name of outputs(n)){
      const page=txt(inside('NOW.md'));
      assert(page.includes(name),name);
      for(const k of fields[name])assert(page.includes(k),k);
      fs.writeFileSync(out(name),make(name));
    }
  }
  await ctx.test('clean first turn, no overwrite or skipped stage',()=>{
    assert.equal(pack.researchCount,293);
    assert.equal(pack.notes.length,3);
    assert.equal(pack.taskCount,25);
    assert.throws(()=>prepare(base));
    assert.throws(()=>prepare(path.join(repo,'no-test-run')));
    assert.equal(walk(inside('in')).length,8);
    assert(!fs.existsSync(reader));
    assert.equal(walk(work).length,11);
    const opening=walk(work).map(k=>txt(inside(k))).join('\n');
    assert(!/T-0[3-6]\d|EXP-00[59]|六问|总结报告|旧版熟手|作者最强主张|change_record:|explorations\//.test(opening));
    assert.match(status(),/阶段 1/);
    assert.match(seal(2,false),/不可跳步/);
    assert.match(seal(1,false),/尚缺/);
    fs.writeFileSync(out('01-rubric.md'),'只有一些文字');
    assert.match(seal(1,false),/二级标题/);
    assert.equal(json(at('state.json')).seals.length,0);
    assert(!fs.existsSync(inside('in/feedback.tsv')));
  });
  await ctx.test('partial input recovery, no unseen evidence at 02, tamper fails',()=>{
    fill(1);seal(1);
    assert.match(status(),/阶段 2/);
    const table=txt(inside('in/feedback.tsv')).trim().split('\n');
    assert.equal(table.length,13);
    assert(!/①|查法|评价六问|T-0|EXP-/.test(table.join('')));
    assert(!fs.existsSync(inside('in/explorations')));
    const frozen=out('01-rubric.md');
    fs.appendFileSync(frozen,'x');
    assert.match(cmd(work,false,'status'),/封存稿/);
    fs.writeFileSync(frozen,make('01-rubric.md'));
    const inp=inside('in/feedback.tsv'),data=read(inp);
    fs.appendFileSync(inp,'x');
    assert.match(cmd(work,false,'status'),/不一致/);
    fs.unlinkSync(inp);
    status();assert.deepEqual(read(inp),data);
    fs.writeFileSync(out('04-review.tsv'),'x');
    assert.match(seal(2,false),/未指定/);
    fs.unlinkSync(out('04-review.tsv'));
    fill(2);seal(2);
  });
  await ctx.test('03 requires full and correctly located rows, not just a count',()=>{
    assert(!fs.existsSync(inside('in/docs')));
    for(const files of Object.values(meta.maps['04-review.tsv']))for(const file of files)assert(!fs.existsSync(inside('in/'+file)));
    assert.equal(txt(inside('in/records.tsv')).trim().split('\n').length,26);
    assert(meta.maps['03-findings.tsv']['T-048'].every(s=>s.includes('/retire-')));
    const replay=spawnSync(process.execPath,['-e',"require('./in/prototypes/first-playable/src/cards.js'); require('./in/prototypes/first-playable/src/engine.js'); require('./in/prototypes/first-playable/src/run.js'); require('./in/explorations/EXP-009-content-generation/prototypes/carry.cjs');"],{cwd:work,encoding:'utf8',windowsHide:true});
    assert.equal(replay.status,0,replay.stderr);
    fill(3);
    const f=out('03-findings.tsv'),data=txt(f).split('\n');
    fs.writeFileSync(f,data.slice(0,-1).join('\n'));
    assert.match(seal(3,false),/尚缺/);
    fs.writeFileSync(f,[...data.slice(0,-1),data[1]].join('\n'));
    assert.match(seal(3,false),/重复/);
    const sample=data[1].split('\t')[1].split('#')[0];
    fs.writeFileSync(f,data.join('\n').replace(sample,'wrong.md'));
    assert.match(seal(3,false),/清单/);
    assert(!fs.existsSync(inside('in/authors.tsv')));
    fill(3);seal(3);
  });
  await ctx.test('04 shows full corpus, no closeout, no validation cases',()=>{
    assert(!fs.existsSync(inside('in/'+closure)));
    const originalKeys=roots.flatMap(r=>walk(path.join(repo,r)).map(k=>r+'/'+k));
    assert.equal(originalKeys.length,293);
    for(const k of originalKeys)assert.equal(hash(read(inside('in/'+k))),hash(read(path.join(repo,k))));
    for(const files of Object.values(meta.maps['04-review.tsv']))for(const file of files)assert(fs.existsSync(inside('in/'+file)));
    fill(4);
    const f=out('04-review.tsv');
    fs.writeFileSync(f,txt(f).replace('限用','可执行'));
    assert.match(seal(4,false),/处置词/);
    fill(4);seal(4);
    assert(fs.existsSync(inside('in/'+closure)));
    assert(!txt(inside('NOW.md')).includes('旧版熟手'));
    assert(!fs.existsSync(reader));
  });
  await ctx.test('05 locks the candidate, 06 ends and will not loop',()=>{
    assert.match(seal(5,false),/尚缺/);
    fill(5);seal(5);
    assert(txt(inside('NOW.md')).includes('旧版熟手'));
    assert(!fs.existsSync(reader));
    fill(6);
    assert.match(seal(6),/已结束/);
    assert.match(seal(6,false),/已结束/);
    assert.equal(json(at('state.json')).seals.length,6);
    assert.match(status(),/已结束/);
    for(const [file,sha] of Object.entries(meta.sources))assert.equal(hash(read(path.join(repo,file))),sha,file);
  });
  await ctx.test('fresh reader locks own baseline, never receives the dossier or grading notes',()=>{
    assert.equal(walk(reader).length,41);
    assert.equal(walk(path.join(reader,'in')).length,39);
    assert(!fs.existsSync(path.join(reader,'method.md')));
    assert.match(cmd(reader,false,'reveal'),/before.md/);
    fs.writeFileSync(path.join(reader,'before.md'),make('before.md'));
    cmd(reader,true,'reveal');
    assert.deepEqual(read(path.join(reader,'method.md')),read(out('06-method.md')));
    assert(!fs.existsSync(path.join(reader,'out')));
    fs.appendFileSync(path.join(reader,'before.md'),'edit');
    assert.match(cmd(reader,false,'reveal'),/不一致/);
    const record=json(at('state.json'));record.seals[0].time='changed';
    fs.writeFileSync(at('state.json'),JSON.stringify(record));
    assert.match(cmd(work,false,'status'),/不连续/);
  });
});
