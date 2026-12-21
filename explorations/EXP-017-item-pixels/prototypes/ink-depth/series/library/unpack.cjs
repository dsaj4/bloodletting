'use strict';
// Extract the checked-in offline edition with stock Node. No source checkout,
// painter dependencies or Blender install is needed on the receiving machine.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sha=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n/g,'\n');
const html=read('index.html');
const cards=JSON.parse(html.match(/for\(const v of (\[\{"id":"VSL-0015".*?\])\)cards.push/)[1]);
const atlas=JSON.parse(html.match(/InkRelics\.install\((\{.+\})\);/)[1]);
const out=path.join(__dirname,'plates');
fs.mkdirSync(out,{recursive:true});
const manifest={cell:54,padding:4,chargeSteps:54,inspection:{start:-27,step:3,count:19},items:{}};
let count=0;
for(const {id,tide,name,w,h,relic,wide} of cards){
  assert.match(id,/^(VSL|RLC)-\d{4}$/);
  const {rack,orbit,detail}=atlas[tide];
  assert.equal(rack.length,wide?2:1);
  assert.ok(!manifest.items[id]);
  const dir=path.join(out,id);
  fs.mkdirSync(dir,{recursive:true});
  function strip(kind,data,width,height,frames){
    const bytes=Buffer.from(data,'base64'),file=id+'/'+kind+'.webp';
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    fs.writeFileSync(path.join(out,file),bytes);
    count++;
    return {file,width,height,frames,sha256:sha(bytes)};
  }
  const span=Math.max(w,h),turn=[0,108,136,162][span],zoom=[0,216,300,360][span];
  manifest.items[id]={name,tide,w,h,relic,
    rack:rack.map((pair,i)=>strip(i?'quarter':'upright',pair,54*(i?h:w),54*(i?w:h),2)),
    orbit:strip('inspect',orbit,turn,turn,19),detail:strip('detail',detail,zoom,zoom,2)};
}
const code=read('../liquid.js');
assert.ok(html.includes(code));
assert.equal(Object.keys(manifest.items).length,56);
fs.writeFileSync(path.join(out,'view.js'),code+'\nexport {view};\n');
fs.writeFileSync(path.join(out,'index.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(Object.keys(manifest.items).length,'items',count,'WebP strips in',out);
