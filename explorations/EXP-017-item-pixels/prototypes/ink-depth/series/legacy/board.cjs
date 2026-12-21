'use strict';
// Offline capture. Keep the live page's cell size, renderer and WebP decoder.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {cards}=require('./build.cjs');
const {read}=require('../library/build.cjs');

async function capture(file){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try{
    const width=1480,height=1432;
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setContent('<style>body{margin:0}canvas{display:block}</style><canvas width="'+width+'" height="'+height+'"></canvas>');
    await page.addScriptTag({content:read('../liquid.js')});
    const result=await page.evaluate(async({cards,atlas})=>{
      const surface=document.querySelector('canvas'),g=surface.getContext('2d');
      let decoded=0;
      async function decode(s){
        const img=new Image();
        img.src='data:image/webp;base64,'+s;
        await img.decode();decoded++;
        return img;
      }
      for(const c of cards){
        const entry=atlas[c.id];
        c.film=await decode(entry.orbit);
        if(entry.full)c.paid=await decode(entry.full);
        c.rack=[];
        for(const [j,src] of entry.rack.entries()){
          const sheet=await decode(src);
          const w=54*(j?1:c.w),h=54*(j?c.w:1);
          if(sheet.width!==w||sheet.height!==h*2)throw Error(c.id+' size');
          const plate=view(sheet,c.w,54,null);
          for(const wet of [false,true]){
            const data=t=>plate.paint(t/54,wet).getContext('2d').getImageData(0,0,plate.w,plate.w).data;
            const base=data(0);
            let previous=0;
            for(let k=1;k<=54;k++){
              const a=data(k);
              let sum=0;
              for(let p=0;p<a.length;p+=4){
                if(a[p+3]!==base[p+3])throw Error(c.id+' alpha');
                sum+=a[p]-base[p]-(a[p+1]+a[p+2]-base[p+1]-base[p+2])/2;
              }
              if(c.relic?sum!==0:sum<=previous)throw Error(c.id+' step '+k);
              previous=sum;
            }
            const data0=data(0);
            if(!base.every((v,i)=>data0[i]===v))throw Error(c.id+' reset');
          }
          c.rack.push(plate);
        }
      }
      const parchment='#eedfc0',gold='#d6a763',fade='#a59882',edge='#4d4137',blue='#8fb1bd';
      const serif='"STZhongsong","SimSun",serif',sans='"Microsoft YaHei",sans-serif';
      function text(s,x,y,size,col=parchment,align='left',font=sans,weight=400){
        g.fillStyle=col;g.font=weight+' '+size+'px '+font;
        g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y);
      }
      function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
      function line(x,y,w,col=edge){box(x,y,w,1,col);}
      function diamond(x,y,r,col){
        g.save();g.translate(x,y);g.rotate(Math.PI/4);box(-r,-r,2*r,2*r,col);g.restore();
      }
      function pose(f,x,y,frame=9,k=f.width){
        const s=f.width;
        g.drawImage(f,0,frame*s,s,s,x-k/2,y-k/2,k,k);
      }
      function rack(c,x,y,t,wet=false,j=0){
        const plate=c.rack[j],w=(j?1:c.w)*54,h=(j?c.w:1)*54;
        box(x-w/2-1,y-h/2-1,w+2,h+2,wet?'#364952':'#403831');
        box(x-w/2,y-h/2,w,h,wet?'#132631':'#171617');
        const pic=plate.paint(t,wet);
        g.drawImage(pic,x-pic.width/2,y-pic.height/2);
      }
      function caption(c,x,y){
        text(c.name,x,y-11,20,parchment,'left',serif);
        text(c.id,x,y+15,14,fade,'left','Consolas');
      }
      function sub(s,x,y,col=fade){text(s,x,y,15,col,'center');}
      const bg=g.createLinearGradient(0,0,0,1432);
      bg.addColorStop(0,'#292120');bg.addColorStop(.26,'#171417');bg.addColorStop(1,'#121114');
      box(0,0,1480,1432,bg);
      line(38,31,1404,'#916941');
      diamond(38,31,4,gold);diamond(1442,31,4,gold);
      text('退潮时分',40,78,37,parchment,'left',serif);
      text('第一幕旧物补绘',224,81,23,gold,'left',serif);
      text('B L O O D L E T T I N G      /      I',1441,74,17,gold,'right','Georgia');
      text('14 件容器   ·   3 件圣物   ·   原寸每格 54 px',1441,100,15,fade,'right');
      const auger=cards.find(c=>c.n===9);
      box(38,123,1404,169,'#211c1c');
      line(38,123,1404);line(38,291,1404);
      text('试刃',68,166,27,parchment,'left',serif);
      text('破甲骨锥皿',68,202,19,gold,'left',serif);
      text('付血前   /   付血后',68,245,16,fade);
      for(const [i,frame] of [0,9,18].entries()){
        const x=429+i*397;
        box(x-197,141,1,133,edge);
        pose(auger.film,x-82,197,frame,132);
        pose(auger.paid,x+82,197,frame,132);
        diamond(x,198,3,'#a2513d');
        sub(['−27°','正面','+27°'][i],x,271,gold);
      }
      text('单格器皿',43,336,22,gold,'left',serif);
      text('双格器皿',705,336,22,gold,'left',serif);
      const cols=['正面','侧转','空','半','满','半满浸水'];
      const left=[232,344,447,512,577,642];
      const right=[904,1032,1156,1274,1386];
      cols.forEach((s,i)=>sub(s,left[i],337,i===5?blue:fade));
      ['正面','空','半','满','转向浸水'].forEach((s,i)=>sub(s,right[i],337,i===4?blue:fade));
      line(38,360,636,'#856642');line(701,360,741,'#856642');
      const group=(w,relic=false)=>cards.filter(c=>c.w===w&&c.relic===relic);
      group(1).forEach((c,i)=>{
        const y=418+i*114;
        if(i%2===0)box(38,y-57,636,114,'#ffffff03');
        caption(c,45,y);pose(c.film,left[0],y);pose(c.film,left[1],y,18);
        [0,.5,1,.5].forEach((t,j)=>rack(c,left[2+j],y,t,j===3));
        line(38,y+56,636,'#332c2a');
      });
      group(2).forEach((c,i)=>{
        const y=430+i*138;
        if(i%2===0)box(701,y-69,741,138,'#ffffff03');
        caption(c,707,y);pose(c.film,right[0],y);
        [0,.5,1].forEach((t,j)=>rack(c,right[1+j],y,t));
        rack(c,right[4],y,.5,true,1);
        line(701,y+68,741,'#332c2a');
      });
      text('圣物',705,1088,22,gold,'left',serif);
      text('无接血口   /   无蓄血变化',1437,1088,15,fade,'right');
      line(701,1111,741,'#856642');
      group(1,true).forEach((c,i)=>{
        const x=824+i*247;
        if(i)box(x-124,1137,1,226,edge);
        pose(c.film,x-51,1180,9);pose(c.film,x+51,1180,18);
        text(c.name,x,1252,20,parchment,'center',serif);
        text(c.id,x,1276,14,fade,'center','Consolas');
        rack(c,x-36,1334,0);rack(c,x+36,1334,0,true);
      });
      line(38,1399,1404,'#916941');diamond(740,1399,4,gold);
      return {decoded,entries:cards.length};
    },{cards,atlas:require('./legacy-plates.json')});
    assert.deepEqual(errors,[]);
    assert.deepEqual(result,{decoded:40,entries:17});
    await page.screenshot({path:file});
    console.log(result,file);
  }finally{await browser.close();}
}
capture(process.argv[2]||path.resolve(__dirname,'../../../../records/ink-legacy.png'))
  .catch(e=>{console.error(e);process.exitCode=1;});
