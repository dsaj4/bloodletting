'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const {createCanvas,Image,ImageData,Path2D,loadImage}=require('@napi-rs/canvas');
if(!process.argv[2])throw Error('node compare.cjs <output directory>');
const dest=path.resolve(process.argv[2]);
const {load,reduce,items,ink}=require('./stamps.cjs');
const root=__dirname;
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
const scripts=html=>Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
const sha=data=>createHash('sha256').update(data).digest('hex');
const html=read('demo/index.html'),main=scripts(html);
const fifth=read('../battle/index.html');
assert.equal(sha(html),'533be9af9bb71e1aaa2a1ad4ff263a4564826262af2d32461e6a7524b347c12e');
assert.equal(sha(fifth),'aeb16bf57f6960a24163fd52138d44f082bad02139150b46ae512eb30c3c20af');
const duel=JSON.parse(html.match(/const DuelSheet=(.+?);\s*<\/script>/)[1]);
const art=scripts(duel).find(s=>s.includes('function createRitualTable'));
const forms=main.find(s=>s.includes('function tideMesh'));
const screen=createCanvas(1024,576);
// Ignore the camera transform on pixel writes, as in the browser.
function canvas(){
  const c=createCanvas(1,1),g=c.getContext('2d');
  const put=g.putImageData.bind(g);
  g.putImageData=(...args)=>{g.save();g.resetTransform();put(...args);g.restore()};
  return c;
}
const doc={createElement:canvas,getElementById:id=>id==='scene'?screen:{},querySelectorAll:()=>[]};
const ctx=vm.createContext({document:doc,Image,ImageData,Path2D,URLSearchParams,console,performance,
  location:{search:'?seed=24'},window:{},parent:{location:{search:'?seed=24'}}});
function run(src){return vm.runInContext(src,ctx,{displayErrors:false})}
for(const s of main.slice(0,3))run(s);
run(main.find(s=>s.includes('const Cast = (')));
run('const Voyage=parent.Voyage={BL,quiet:true};');
run(forms.slice(forms.indexOf('// Additional relief'),forms.indexOf('const orig={paint:Atelier.paint')));
run(main.find(s=>s.includes('const InkRelics=')));
const {Voyage,BL,EbbItems}=run('({Voyage,BL,EbbItems})');
const original=Voyage.forms.render;
const art8=JSON.parse(html.match(/InkRelics\.install\((\{.+\})\);/)[1]);
const art5=JSON.parse(fifth.match(/FiveRelics\.install\((\{.+\})\);/)[1]);
const live=read('demo/live.js'),old=read('../battle/five.js');
assert.ok(html.includes(live)&&fifth.includes(old));
const view=run('(()=>{'+live.slice(live.indexOf('function view('),live.indexOf('function install('))+'return view})()');
const stamp=run('(()=>{'+old.slice(old.indexOf('function surface('),old.indexOf('function install('))+'return stamp})()');
const {Relics,Impression}=run(read('../relics.js')+'\n'+read('../impression.js')+'\n;({Relics,Impression});');
const decode=b64=>loadImage(Buffer.from(b64,'base64'));
const styles=['current','carved','blender','flat','ink'];
const keys=['bell','crab','lamp','whale','axe'];
const cells={bell:[3,5,1,1],crab:[2,4,1,1],lamp:[4,3,1,2],whale:[1,2,3,1],axe:[4,1,2,1]};
const prints={};
async function prepare(){
  const bytes=[0,0],rgba=[0,0],totals=[],rotated=[];
  for(const key of keys){
    const id=items[key],n=EbbItems.n(id),card=BL.cards[n],img=art8[id];
    const {texture,span}=await load(key),width=54*span,w=width+8;
    const frames=await Promise.all(img.rack.map(decode)),orbit=await decode(img.orbit);
    for(const [i,images] of [frames,[orbit]].entries())for(const im of images)rgba[i]+=im.width*im.height*4;
    for(const [i,data] of [img.rack,[img.orbit]].entries())for(const raw of data)bytes[i]+=Buffer.from(raw,'base64').length;
    const obj=Relics[key],mesh=Impression.project(obj,54*obj.w,54*obj.h,54,...obj.pose);
    const wood=[],flat=[];
    for(const q of [0,.5,1]){
      const dst=createCanvas(w,w),cut=Impression.print(canvas(),mesh,'carved',q);
      dst.getContext('2d').drawImage(cut,(w-cut.width)/2,(w-cut.height)/2);
      wood.push(dst);
      const raw=ink.render(key,texture,'flat',0,q,width*7);
      const image=await reduce(key,raw,width*7,width);
      const framed=await image.extend({top:4,left:4,right:4,bottom:4,background:'#0000'}).png().toBuffer();
      flat.push(await loadImage(framed));
    }
    function wrap(arr){
      // Reuse the live wet-edge pass and 4 px padding for static-only studies.
      const col=createCanvas(width,3*width);
      col.naturalWidth=width;
      arr.forEach((im,i)=>col.getContext('2d').drawImage(im,4,4,width,width,0,i*width,width,width));
      const off=view(col,span,54,null);
      return {w,cell:54,paint:(q,wet)=>off.paint(Math.round(q*2)/54,wet)};
    }
    prints[n]={
      current:original(n,54,.05,false,.21,0),
      carved:wrap(wood),
      blender:stamp(card,await Promise.all(art5[id].slice(0,2).map(decode)),54,false,null),
      flat:wrap(flat),
      ink:view(frames[0],span,54,null)
    };
    if(span>1)rotated.push([card,original(n,54,.05,true,.21,0),view(frames[1],span,54,null)]);
    totals.push([key,frames.length,width,JSON.stringify(img).length]);
  }
  console.log('cards/containers/relics/wide',EbbItems.list.length,EbbItems.list.filter(v=>!v.relic).length,
    EbbItems.list.filter(v=>v.relic).length,EbbItems.list.filter(v=>v.wide&&!v.relic).length);
  console.log('rack / orbit bytes, RGBA8, b64',bytes,rgba,JSON.stringify(art8).length,totals);
  function footprint(list){
    return list.reduce((sum,v)=>{
      const span=Math.max(v.w,v.h);
      const rack=(span*54)**2*55*(v.wide?2:1);
      const orbit=[0,108,136,162][span]**2*19;
      return sum+4*(rack+orbit);
    },0);
  }
  assert.equal(footprint(EbbItems.list.filter(v=>prints[v.n])),rgba[0]+rgba[1]);
  console.log('Estimated RGBA8 MiB',footprint(EbbItems.list.filter(v=>!v.relic))/2**20);
  ports(rotated);
  progression();
}
async function mainTest(){
  await prepare();
  board(measureStyles(styles,prints));
}
function measureStyles(styles,prints,report=console.log,scene={keys,cells,items}){
  const levels=scene.levels??[0,1.5,5];
  const Art=run(art+'\nArt;');
  const plates={};
  for(const style of styles){
    // Hold combat, charge bars and effects fixed for paired measurements.
    let sample;
    Voyage.forms.render=(n,cell,...args)=>{
      if(cell!==54||!prints[n])return original(n,cell,...args);
      const v=prints[n][style];
      return {w:v.w,cell,paint:(q,wet)=>v.paint(sample??q,wet)};
    };
    const session=Voyage.run=new BL.Run(24);session.enter('1A');session.start();session.game.advance(1.25);
    const {me,foe}=session.game;
    assert.equal(me.groups.map(g=>BL.cards[g.parts[0].n].tide).join(),scene.keys.map(k=>scene.items[k]).join());
    const layout=Art.layout(me,0);
    for(const level of levels)for(const q of level===5?[0,.5,1,'full']:[0,.5,1]){
      sample=q==='full'?null:q;
      me.pool=me.row*level;
      for(const g of me.groups)g.v=g.cap*(q==='full'?1:.5);
      BL.refresh(me);
      Art.render(me.t);
      Art.duel([me,foe],false,{fx:[],hover:null,ended:false});
      const copy=createCanvas(1024,576);
      copy.getContext('2d').drawImage(screen,0,0);
      plates[[style,level,q]]=copy;
    }
    assert.ok(Math.abs(layout.X(3)-453.375)<.01&&Math.abs(layout.Y(5)-383.05)<.01);
    const changes=[];
    for(const key of scene.keys){
      const [x,y,w,h]=scene.cells[key];
      const left=Math.round((layout.X(x)-layout.tile/2)*.64)+3;
      const top=Math.round((layout.Y(y+h-1)-layout.tileY/2)*.64)+2;
      const width=Math.round(layout.tile*w*.64)-6,height=Math.round(layout.tileY*h*.64)-9;
      function measure(l,threshold=32){
        const [a,b,c]=[0,.5,1].map(q=>plates[[style,l,q]].getContext('2d').getImageData(left,top,width,height).data);
        const signal=(pixels,j)=>pixels[j]-(pixels[j+1]+pixels[j+2])/2;
        function count(from,to){
          let n=0;
          for(let i=0;i<from.length;i+=4)if(signal(to,i)-signal(from,i)>=threshold)n++;
          return n;
        }
        return [count(a,b),count(b,c),count(a,c)];
      }
      // Emit dry, partially immersed, and submerged counts in order.
      // Each triple covers empty→half, half→full and empty→full.
      const readings=levels.map(l=>measure(l));
      assert.ok(readings.every(arr=>arr.every(n=>n>0)),style+' '+key+' chamber');
      changes.push([key,...readings,[16,32,48].map(t=>measure(0,t)[1])]);
    }
    report(style,JSON.stringify(changes));
  }
  return plates;
}
function board(plates){
  const paper=createCanvas(1488,1058),g=paper.getContext('2d');
  g.fillStyle='#151316';g.fillRect(0,0,paper.width,paper.height);
  g.imageSmoothingEnabled=false;
  function text(s,x,y,size,color,face='Microsoft YaHei',align='left'){
    g.textAlign=align;g.fillStyle=color;g.font=size+'px "'+face+'"';g.fillText(s,x,y);
  }
  function rule(x,y,w,color='#594339'){g.fillStyle=color;g.fillRect(x,y,w,1);}
  text('瓶中五器  ·  同格审图',40,56,35,'#f2ddb5','STZhongsong');
  text('B L O O D L E T T I N G      /      E X P   0 1 7',1448,53,16,'#cda477','Georgia','right');
  rule(40,82,1408);
  const names=['现行雕刻','三维木刻','三维精模','纯平墨绘','墨绘加厚'];
  const tags=['共享试玩','第三轮','第五轮','第七轮平面对照','第八轮试玩'];
  const rows=[[0,.5,205,216,272,'半满    /    无底水'],[1.5,.5,551,363,125,'半满    /    水线经过鲸落'],[5,'full',746,216,272,'蓄满    /    全浸没']];
  for(const [l,q,y,sy,h,label] of rows){
    text(label,40,y-16,17,'#d8b890');
    rule(256,y-22,1192);
    for(let i=0;i<5;i++){
      const x=40+i*284;
      if(l===0){
        text(names[i],x+136,121,26,i===4?'#ffe0a9':'#efdfc9','STZhongsong','center');
        text(tags[i],x+136,150,15,i===4?'#e6af6d':'#ad9c8d','Microsoft YaHei','center');
      }
      g.drawImage(plates[[styles[i],l,q]],154,sy,272,h,x,y,272,h);
    }
  }
  fs.writeFileSync(path.join(dest,'ink-comparison.png'),paper.toBuffer('image/png'));
}
function progression(){
  const page=createCanvas(1504,608),g=page.getContext('2d');
  g.fillStyle='#151316';g.fillRect(0,0,1504,608);g.imageSmoothingEnabled=false;
  g.textAlign='center';g.fillStyle='#eddbbc';g.font='27px "STZhongsong"';
  g.fillText('现行雕刻',449,54);g.fillText('墨绘加厚',1139,54);
  g.font='18px "Microsoft YaHei"';g.fillStyle='#bba28b';
  for(const x of [449,1139])for(const [i,label] of ['空腔','半满','蓄满'].entries()){
    g.fillText(label,x+(i-1)*222,100);
  }
  for(const [i,key] of ['bell','crab','axe'].entries()){
    const y=200+i*155;
    g.fillStyle='#574139';g.fillRect(26,y-76,1452,1);
    g.font='23px "KaiTi"';g.fillStyle='#dbba89';
    const n=EbbItems.n(items[key]);
    g.fillText(['小丧钟','寄居蟹','断桅斧'][i],77,y+6);
    for(const [col,style] of ['current','ink'].entries())for(const [step,q] of [0,.5,1].entries()){
      const im=prints[n][style].paint(q,false);
      const x=449+690*col+(step-1)*222;
      g.drawImage(im,x-im.width,y-im.height,im.width*2,im.height*2);
    }
  }
  g.fillStyle='#574139';g.fillRect(794,26,1,556);
  fs.writeFileSync(path.join(dest,'ink-fill-review.png'),page.toBuffer('image/png'));
}
function ports(rotated){
  const page=createCanvas(1180,860),g=page.getContext('2d');
  g.fillStyle='#151316';g.fillRect(0,0,1180,860);g.imageSmoothingEnabled=false;
  function text(s,x,y,size,colour='#ebd6b1',font='Microsoft YaHei'){
    g.fillStyle=colour;g.font=size+'px "'+font+'"';g.fillText(s,x,y);
  }
  text('多格器物  ·  转向后的接血口',34,50,30,'#f2ddb5','STZhongsong');
  text('半满    /    原始像素 × 2    /    不含流路标记',770,48,17,'#cda477');
  g.textAlign='center';
  for(const [i,[card,base,ink]] of rotated.entries()){
    const x=340+i*318;
    text(card.name,x,108,23);
    for(const [j,shape] of [base,ink].entries()){
      const cy=304+j*356;
      if(!i)text(['现行雕刻','墨绘加厚'][j],94,cy+5,21);
      const w=card.h,h=card.w;
      for(let u=0;u<w;u++)for(let v=0;v<h;v++){
        const left=x+108*u-w*54,top=cy+108*v-h*54;
        g.fillStyle='#201d21';g.strokeStyle='#564034';
        g.fillRect(left,top,108,108);g.strokeRect(left+.5,top+.5,107,107);
      }
      const im=shape.paint(.5,false);
      g.drawImage(im,x-im.width,cy-im.height,im.width*2,im.height*2);
    }
  }
  fs.writeFileSync(path.join(dest,'ink-ports.png'),page.toBuffer('image/png'));
}
if(require.main===module)mainTest().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={measureStyles,run,art,BL,Voyage,EbbItems,screen,items,cells,keys,original,decode,art8,view,canvas};
