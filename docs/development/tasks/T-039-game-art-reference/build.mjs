// The offline reader uses the same local data. Rebuild the six Markdown views
// with Node.js 24. No browser scripts are executed and no media are requested.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
const base = fileURLToPath(new URL('../../../../workspaces/audiovisual-interaction/art/reference-cards/',import.meta.url));
const read = p => readFileSync(join(base, p),'utf8');
const readData = id => {
  const js = read(`data/${id}.js`);
  return JSON.parse(js.slice(js.indexOf('{'),js.lastIndexOf('}')+1));
};
const src = readData('sources'), notes = readData('notes');
const pad = n=> String(n).padStart(2,'0');
const clock = t=> pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+(Number.isInteger(t)?'':(t%1).toFixed(2).slice(1));
const link = (key,t=0) => `https://www.bilibili.com/video/${src[key].bv}/?p=${src[key].p}&t=${Math.floor(t)}`;
for (let n=1; n<=6;n++) {
  const id = 'V'+pad(n), c=readData(id), main=src[c.key], m=c.measure;
  assert.equal(c.id,id);
  assert.equal(c.shots.length,10);
  assert.equal(c.zones.length,5);
  const frame = i=>`evidence/${c.slug}/${pad(i)}.jpg`;
  const source = [...new Set(c.shots.map(s=>s[0]))].map(k=>`[${src[k].author} · ${src[k].bv} P${src[k].p}](${link(k)})`).join(' · ');
  const areas = c.zones.map(([title,x,y,w,h,note],i)=> {
    assert(x>=0 && y>=0 && x+w<=100.01 && y+h<=100.01);
    return `| ${i+1} | ${title} | ${note} |`;
  }).join('\n');
  const table = c.shots.map(([k,t,label,note],i)=>{
    assert(readFileSync(join(base,frame(i+1))).subarray(0,2).toString('hex')==='ffd8');
    return `| [${pad(i+1)} · ${label}](${frame(i+1)}) | [P${src[k].p} ${clock(t)}](${link(k,t)}) | ${note} |`;
  }).join('\n');
  const seq=(c.sequence||[3,4,5,6]).map(i=>`[${pad(i)} ${c.shots[i-1][2]}](${frame(i)})`).join(' → ');
  const title = `${id} · ${c.name} · ${c.theme}`;
  const body = `---
title: ${title}
kind: record
subtype: review-board
status: 待审阅
review: 待审阅
updated: 2026-12-13
summary: ${c.answer}
recent_change: 新增《${c.name}》十个实机时刻、画面分区、玩法与动作分析及 Bloodletting 试画建议。
change_record: docs/development/tasks/T-039-game-art-reference/task.md
---

# ${title}

[打开分区和对照](index.html#${id}) · [返回六款目录](README.md) · ${c.group==='空间'?'3D 空间':c.group}参考 · ${main.en} · ${main.origin}

**${c.question}**

${c.answer}

![${c.name} · ${c.shots[0][2]}](${frame(1)})

## 背景与固定输入

${source} · [游戏页](https://store.steampowered.com/app/${main.app}/) · [共享库说明](../../../../docs/research/gameplay-library-ref.md)

${c.scope}

${notes.scope}

## 执行过程与登记明细

### 主图的五个区域

| 区 | 位置 | 用途与线索 |
| --- | --- | --- |
${areas}

${c.essay.map(([h,t])=>`### ${h}\n\n${t}`).join('\n\n')}

## 实际结果与证据

**${c.chain}**　${seq}

| 截帧 | 回到实机 | 观察 |
| --- | --- | --- |
${table}

### 明暗与局部变化

- 主图 ${m.size.join(' × ')}，暗部 ${m.dark}%，亮部 ${m.light}%。截帧色样 ${m.colors.join(' · ')}。
- 图 03 → 06 的变化占比由左到右为 ${m.change.join('%、')}%。${c.reading}

${notes.luma}${notes.delta}

${notes.source}

## 局限与下一步

### 试画假设 · ${c.transfer}

**可编辑分层**　${c.layers}

**怎么检查**　${c.probe}

**取舍**　${c.limit}

${notes.rule}

[战前母版](../composition/README.md) · [规则 07](../../../gameplay-content/rules/07-combat-information-and-interaction-contract.md) · [B05 事件](../../../../docs/development/tasks/T-034-astra63-retry/B05.json) · [同题切片](../../../../explorations/EXP-006-ui-directions/README.md) · [采样与验证](../../../../docs/development/tasks/T-039-game-art-reference/task.md)

<!-- 此文件由 T-039/build.mjs 从 data/${id}.js 与公共来源、说明生成。请编辑源数据后再生成。 -->
`;
  const file=id+'-'+c.slug+'.md';
  if(process.argv.includes('--check')) assert.equal(read(file).replace(/\r\n/g,'\n'),body);
  else writeFileSync(join(base,file),body);
  console.log(file);
}
