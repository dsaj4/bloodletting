'use strict';
// Run against the embedded trial, with all glass, overlays and engine inputs
// held at the same values as in the earlier five-way art review.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const {measureStyles,run,EbbItems,BL,items,keys,decode,art8,view}=require('../compare.cjs');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace(/\r\n/g,'\n');
const dest=path.resolve(process.argv[2]);
const atlas=JSON.parse(html.match(/InkRelics\.install\((\{.+\})\);/)[1]);
const source=fs.readFileSync(path.join(__dirname,'liquid.js'),'utf8').replace(/\r\n/g,'\n');
assert.ok(html.includes(source));
const mounted=run('(()=>{'+source+'\nreturn view})()');
function inspect(id,turn,sheet){
  const card=BL.cards[EbbItems.n(+id)],w=54*(turn?card.h:card.w),h=54*(turn?card.w:card.h);
  assert.deepEqual([sheet.width,sheet.height],[w,2*h],card.name);
  const plate=mounted(sheet,Math.max(w,h)/54,54,null);
  for(const wet of [false,true]){
    let start,mid,near,last,previous=0;
    for(let t=0;t<=54;t++){
      const a=plate.paint(t/54,wet),x=(a.width-w)/2,y=(a.height-h)/2;
      const data=a.getContext('2d').getImageData(x,y,w,h).data;
      if(t===0){
        start=data;
        // Each column has a brass rim over a dark bore, on the new top edge.
        for(let u=27;u<w;u+=54){
          const i=4*(w+u);
          assert.ok(start[i+3]>150&&start[i]>start[i+4*w]+35,card.name+' inlet');
          for(let row=2;row<7;row++)assert.ok(start[(w*row+u)*4+3]>96);
        }
      }
      let gain=0;
      for(let j=0;j<data.length;j+=4){
        assert.equal(data[j+3],start[j+3],card.name+' changing silhouette');
        gain+=data[j]-start[j]-(data[j+1]+data[j+2]-start[j+1]-start[j+2])/2;
      }
      if(t&&gain<=previous)throw Error([card.name,turn,wet,t,previous,gain].join(' '));
      previous=gain;
      if(t===27)mid=gain;
      if(t===49)near=gain;
      if(t===54)last=gain;
    }
    const f=mid/last,n=near/last;
    console.log(card.name,turn?'↻':'·',wet?'wet':'dry',f.toFixed(3),n.toFixed(3));
    assert.ok(f>.42&&f<.58&&n>.83&&n<.97);
    const empty=plate.paint(0,wet).getContext('2d').getImageData((plate.w-w)/2,(plate.w-h)/2,w,h);
    assert.deepEqual(empty.data,start,card.name+' reset');
  }
  return plate;
}
async function proof(){
  let rack=0,orbit=0;
  const prints={},rotated=[];
  for(const [id,value] of Object.entries(atlas)){
    const n=EbbItems.n(+id),card=BL.cards[n],span=Math.max(card.w,card.h);
    const image=await decode(value.orbit);
    orbit+=4*image.width*image.height;
    assert.equal(image.height,19*image.width);
    assert.equal(value.rack.length,card.wide?2:1);
    for(const [turn,data] of value.rack.entries()){
      const im=await decode(data);
      rack+=4*im.width*im.height;
      const after=inspect(id,turn,im);
      if(!art8[id])continue;
      const before=view(await decode(art8[id].rack[turn]),span,54,null);
      if(turn)rotated.push({card,after,before});
      else prints[n]={before,after};
    }
  }
  console.log('decoded RGBA8 rack, orbit (bytes)',rack,orbit);
  const plates=measureStyles(['before','after'],prints,(style,json)=>{
    console.log(style,json);
    const rows=JSON.parse(json);
    const axe=rows.find(a=>a[0]==='axe');
    if(style==='before')assert.equal(axe[1][1],46);
    else for(const [,dry,part,wet] of rows)for(const [first,last] of [dry,part,wet]){
      assert.ok(last>60&&last/first>.6&&last/first<1.65);
    }
  });
  board(prints,rotated,plates);
  await require('./standard.cjs')(atlas,mounted,{BL,EbbItems},dest);
}
function board(prints,rotated,plates){
  const paper=createCanvas(1440,990),g=paper.getContext('2d');
  const line=(x,y,w)=>{g.fillStyle='#59443c';g.fillRect(x,y,w,1);};
  function label(s,x,y,size=19,center=false,color='#e1bd88'){
    g.textAlign=center?'center':'left';g.fillStyle=color;
    g.font=size+'px "'+(size>24?'STZhongsong':'Microsoft YaHei')+'"';g.fillText(s,x,y);
  }
  function stamp(v,x,y,q){
    const c=v.paint(q,false);
    const snapshot=createCanvas(c.width,c.height);
    snapshot.getContext('2d').putImageData(c.getContext('2d').getImageData(0,0,c.width,c.height),0,0);
    g.drawImage(snapshot,x-c.width,y-c.height,2*c.width,2*c.height);
  }
  g.fillStyle='#151317';g.fillRect(0,0,paper.width,paper.height);g.imageSmoothingEnabled=false;
  label('瓶中五器  ·  断桅斧与接血口',38,55,33,false,'#f2e2c8');
  label('B L O O D L E T T I N G     /     E X P   0 1 7',1064,52,16);
  line(38,82,1364);
  const axe=prints[EbbItems.n(items.axe)];
  ['空腔','半满','九成','蓄满','释放后'].forEach((t,i)=>label(t,287+i*246,122,18,true));
  for(const [i,key] of ['before','after'].entries()){
    const y=193+i*121;
    label(['第八轮','修订后'][i],89,y+6,23,true);
    [0,.5,.9,1,0].forEach((q,k)=>stamp(axe[key],287+k*246,y,q));
  }
  line(38,390,1364);
  label('半满转向   /   实寸 × 2',38,435,23);
  for(const [i,id] of [18,28,53].entries()){
    const {card,after}=rotated.find(v=>v.card.tide===id);
    const x=[165,405,619][i],y=680;
    label(card.name,x,492,19,true);
    for(let u=0;u<card.h;u++)for(let v=0;v<card.w;v++){
      g.fillStyle='#221f23';g.strokeStyle='#594339';
      const l=x-54*card.h+108*u,t=y-54*card.w+108*v;
      g.fillRect(l,t,108,108);g.strokeRect(l+.5,t+.5,107,107);
    }
    stamp(after,x,y,.5);
  }
  label('同格实寸   /   修订后',798,435,23);
  for(const [i,[level,q,text]] of [[0,.5,'无底水  ·  半满'],[5,'full','浸没  ·  就绪']].entries()){
    const x=798+i*315;
    label(text,x+136,492,19,true);
    g.drawImage(plates[['after',level,q]],154,216,272,272,x,543,272,272);
  }
  line(38,886,1364);
  label('上排固定器身，只改变腔内血量。下排接血口按转向后的占格列数重装。',38,941,20,false,'#dfd0b9');
  fs.writeFileSync(path.join(dest,'ink-function.png'),paper.toBuffer('image/png'));
}
proof().catch(e=>{console.error(e);process.exitCode=1;});
