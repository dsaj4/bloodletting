'use strict';
// Use the exact camera, source scene and threshold from compare.cjs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const {run,measureStyles,BL,EbbItems,original,decode}=require('../compare.cjs');
const {mixed}=require('./start.cjs');
const guide=require('./guide.json');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const html=read('index.html');
const atlas=JSON.parse(html.match(/InkRelics\.install\((\{.+\})\);/)[1]);
const mounted=run('(()=>{'+read('liquid.js')+'\nreturn view})()');
const fitted=EbbItems.init=()=>BL.loadout(0,0,mixed.map(([id,x,y])=>[EbbItems.n(id),x,y]));
async function test(){
  const {items:army}=fitted();
  const keys=[],cells={},items={},prints={};
  for(const piece of army.filter(p=>p.x)){
    const {n,x,y}=piece,{tide:id,w,h}=BL.cards[n];
    const key=Object.keys(guide).find(k=>guide[k].id===id);
    keys.push(key);items[key]=id;cells[key]=[x,y,w,h];
    const img=await decode(atlas[id].rack[0]);
    prints[n]={shared:original(n,54,.05,false,.21,0),ink:mounted(img,Math.max(w,h),54,null)};
  }
  const plates=measureStyles(['shared','ink'],prints,(style,json)=>{
    console.log(style,json);
    if(style==='ink')for(const [name,dry,partial,wet] of JSON.parse(json)){
      for(const [a,b] of [dry,partial,wet])assert.ok(b>60&&b/a>.6&&b/a<1.65,name+' contrast');
    }
  },{keys,items,cells,levels:[0,2.5,5]});
  const canvas=createCanvas(1480,832),g=canvas.getContext('2d');
  g.fillStyle='#151317';g.fillRect(0,0,1480,832);
  g.imageSmoothingEnabled=false;
  function text(s,x,y,size=19,mid=false,col='#e4bd8b'){
    g.textAlign=mid?'center':'left';g.fillStyle=col;
    g.font=size+'px "'+(size>22?'STZhongsong':'Microsoft YaHei')+'"';g.fillText(s,x,y);
  }
  text('母鹈鹕、双钟与双灯   /   同格实寸',35,53,32,false,'#f1dbb9');
  text('B L O O D L E T T I N G      /      E X P   0 1 7',1116,51,16);
  g.fillStyle='#594439';g.fillRect(35,76,1410,1);
  for(const [i,[label,l,q]] of [['空腔',0,0],['半满',0,.5],['半满 · 水线过双钟',2.5,.5],['蓄满 · 全浸没',5,'full']].entries()){
    const x=205+i*322;
    text(label,x+136,118,19,true);
    for(const [j,style] of ['shared','ink'].entries()){
      const y=144+j*296;
      if(i===0)text(j?'墨绘简模':'现行雕刻',102,y+142,23,true);
      g.drawImage(plates[[style,l,q]],154,216,272,272,x,y,272,272);
    }
  }
  g.fillStyle='#594439';g.fillRect(35,744,1410,1);
  text('每格 54 像素。前三列固定进度提示，单独改变血窗与水位。末列显示满腔金框。',35,793,18,false,'#d4c2a9');
  fs.writeFileSync(path.join(process.argv[2],'ink-siblings-grid.png'),canvas.toBuffer('image/png'));
}
test().catch(e=>{console.error(e);process.exitCode=1;});
