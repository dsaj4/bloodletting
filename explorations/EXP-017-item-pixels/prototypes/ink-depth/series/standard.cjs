'use strict';
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const guide=require('./guide.json');
const decode=s=>loadImage(Buffer.from(s,'base64'));

// Ranges are warnings for this family of painted bottle items, not a
// palette or a complexity quota. Do not compare a white shell to a dark lens.
function values(plate){
  const im=plate.paint(0,false),ctx=im.getContext('2d');
  const data=ctx.getImageData(0,0,im.width,im.height).data;
  let count=0,dark=0,bright=0,falseRed=0;
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<100)continue;
    count++;
    const r=data[i],g=data[i+1],b=data[i+2],luma=.299*r+.587*g+.114*b;
    if(luma<64)dark++;
    if(luma>=170)bright++;
    if(r>85&&r>g*2&&r>b*1.45)falseRed++;
  }
  return [count/((im.width-8)*54),dark/count,bright/count,falseRed/count];
}
async function standard(atlas,mounted,game,dest){
  const {BL,EbbItems}=game,models=require('./build.cjs').fitted();
  const ids=Object.values(guide).map(item=>item.id).sort();
  assert.deepEqual(ids,Object.keys(atlas).map(Number).sort());
  const rowHeights=Object.keys(guide).map(k=>models[k].rows===2?246:155);
  const W=1480,H=236+rowHeights.reduce((a,b)=>a+b,0),paper=createCanvas(W,H),g=paper.getContext('2d');
  g.fillStyle='#151317';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=false;
  function text(s,x,y,size,color='#ddbb8b',left=false){
    g.textAlign=left?'left':'center';g.fillStyle=color;
    g.font=size+'px "'+(size>22?'STZhongsong':'Microsoft YaHei')+'"';g.fillText(s,x,y);
  }
  function stamp(im,x,y,scale){
    // Rasterize an independent snapshot before the cached plate is repainted.
    const copy=createCanvas(im.width,im.height);
    copy.getContext('2d').putImageData(im.getContext('2d').getImageData(0,0,im.width,im.height),0,0);
    g.drawImage(copy,x-im.width*scale/2,y-im.height*scale/2,im.width*scale,im.height*scale);
  }
  text('瓶中器物   /   墨绘简模审图',35,56,34,'#f3dfc0',true);
  text('B L O O D L E T T I N G       /       E X P   0 1 7',1264,52,16);
  const xs=[100,254,448,641,830,1022,1212,1380];
  ['器物','剪影','空腔','半满','九成','浸水蓄满','侧转  24°','战斗原寸'].forEach((s,k)=>text(s,xs[k],119,18));
  for(const [i,[key,spec]] of Object.entries(guide).entries()){
    const {id,shape,surface,window,front}=spec;
    const {cols,rows,parts}=models[key],span=Math.max(cols,rows);
    const card=BL.cards[EbbItems.n(id)];
    assert.deepEqual([cols,rows],[card.w,card.h]);
    assert.ok(parts.some(p=>p.name===front&&p.faces.length),key+' missing foreground');
    const plate=mounted(await decode(atlas[id].rack[0]),span,54,null);
    const angle=mounted(await decode(atlas[id].orbit),span,54,17);
    const [cover,dark,bright,red]=values(plate);
    console.log(key,'body, dark, light, stray red',...[cover,dark,bright,red].map(x=>x.toFixed(3)));
    assert.ok(cover>.28&&cover<.68&&dark>.28&&dark<.76&&bright>.045&&bright<.35&&red<.015,
      card.name+' outside the five reference ranges; inspect at 54 px');
    const top=142+rowHeights.slice(0,i).reduce((a,b)=>a+b,0);
    const y=top+Math.floor(rowHeights[i]/2),scale=span===3?1:2;
    g.fillStyle='#503e35';g.fillRect(34,top,W-68,1);
    text(card.name,xs[0],y-33,23,'#f3dfc0');
    [shape,surface,window].forEach((s,k)=>text(s,xs[0],y-3+k*23,15,k===2?'#e4a27a':'#b4a18e'));
    const mask=createCanvas(plate.w,plate.w),m=mask.getContext('2d');
    m.drawImage(plate.paint(0,false),0,0);m.globalCompositeOperation='source-in';
    m.fillStyle='#c2b49f';m.fillRect(0,0,mask.width,mask.height);
    stamp(mask,xs[1],y,scale);
    [0,.5,.9,1].forEach((q,k)=>stamp(plate.paint(q,q===1),xs[k+2],y,scale));
    stamp(angle.paint(),xs[6],y,scale);
    stamp(plate.paint(.5),xs[7],y,1);
  }
  g.fillStyle='#503e35';g.fillRect(34,H-94,W-68,1);
  text('每格 54 像素。占三格的鲸落与最右列按原寸显示，其余放大两倍。浸水列仅显示边缘处理，完整水色见战斗画面。',35,H-40,18,'#c7b59f',true);
  fs.writeFileSync(path.join(dest,'ink-standard.png'),paper.toBuffer('image/png'));
}
module.exports=standard;
