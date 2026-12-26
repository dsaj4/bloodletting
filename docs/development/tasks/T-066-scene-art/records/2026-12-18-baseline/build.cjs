'use strict';
// README.md is the only source for the art direction, plates and their captions.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const at = name => path.resolve(__dirname, name);
const read = name => fs.readFileSync(at(name), 'utf8').replace(/\r\n/g, '\n');
const source = read('README.md');
const template = read('book.html.in');
const check = process.argv.includes('--check');
const output = 'index.html';
const localLinks = [...source.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(([,name,url]) => {
  const file = url.split('#')[0];
  assert(!/^(?:\w+:|\/)/.test(url) && (file === output || fs.statSync(at(file)).isFile()), url);
  return {name, url};
});
const link = name => {
  const item = localLinks.find(l => l.name === name);
  assert(item, '找不到链接 ' + name);
  return item.url;
};
const body = source.split('\n## 执行过程与登记明细\n')[1].split('\n## 实际结果与证据\n')[0];
const chunks = body.trim().split(/\n(?=### )/);
const plates = [];
const chapters = chunks.map((chunk, i) => {
  const [heading, flag, headline, text, test, grid, foot] = chunk.trim().split(/\n\n+/);
  const [,no,name] = heading.match(/^### (\d\d) (.+)$/);
  assert.equal(no, String(i+1).padStart(2,'0'));
  const status = flag.match(/^\*([^*]+)\*$/)[1];
  const title = headline.match(/^\*\*([^*]+)\*\*$/)[1];
  const question = test.match(/^> (.+)$/)[1];
  const notes = text.split('\n').map(row => row.match(/^- \*\*(.+?)\*\*　(.+)$/).slice(1));
  const images = grid.split('\n').slice(2).map(row => {
    const [,label,file,caption] = row.match(/^\| !\[(.+?)\]\((.+?)\) \| (.+) \|$/);
    const mime = {'.png':'image/png','.jpg':'image/jpeg'}[path.extname(file)];
    assert(mime, file);
    const id = plates.length;
    plates.push('data:' + mime + ';base64,' + fs.readFileSync(at(file)).toString('base64'));
    return {label,caption,id};
  });
  const links = [...foot.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m => m.slice(1));
  assert(notes.length && images.length && links.length, heading);
  return {no,name,title,status,notes,question,images,links};
});
assert.equal(chapters.length, 8);
const book = {
  chapters, plates, demo:link('第一幕试玩'), handoff:link('迭代交接'),
  date:source.match(/^updated: (.+)$/m)[1].replaceAll('-', '.'),
  intro:source.split('\n## 背景与固定输入\n')[1].split('\n## 执行过程与登记明细\n')[0]
    .replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replaceAll('**','').trim().split(/\n\n+/)
};
const marker = '/*BOOK*/null';
assert.equal(template.split(marker).length, 2);
const html = template.replace(marker, () => JSON.stringify(book).replaceAll('<','\\u003c'));
if (check) {
  if (!fs.existsSync(at(output)) || fs.readFileSync(at(output),'utf8') !== html) {
    throw Error('图册与源件不一致。请在本目录运行 node build.cjs');
  }
} else {
  fs.writeFileSync(at(output),html);
}
console.log((check ? '核对一致' : '已组装') + ' · ' + chapters.length + ' 章 · ' + plates.length +
  ' 张原图 · ' + localLinks.length + ' 处本地引用 · ' + (Buffer.byteLength(html)/1048576).toFixed(2) + ' MiB');
