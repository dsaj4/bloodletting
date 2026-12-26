// Batch 1. Source paths and fingerprints are in qa/inputs.json.
// Coordinates follow the cards: (1,1) is the bottom left cell, even for tall pieces.
'use strict';
const BL = (() => {
  const key = (prefix, n) => prefix + '-' + String(n).padStart(4, '0');
  const hearts = [
    ['常搏凡心',60,2,'单口居中，恒定放血。适合让一件重器直接承接。'],
    ['双瓣裂心',54,2.4,'左右双口各 1.2 L/s。用横放大炉接住两股血。'],
    ['沉钟慢心',72,1.6,'每 6 秒的最后 1.5 秒重搏，流速升至 2.8 L/s。']
  ].map(([name,max,q,desc],i)=>({name,max,q,desc,id:key('HRT',i+1)}));
  const bottles = [
    ['标准透明瓶',5,5,'水位平稳，方便左右分流。'],
    ['宽腹圣坛瓶',7,4,'水涨得慢，给洁净圣物留出高处。'],
    ['细颈血漏瓶',3,7,'水涨得快，沉底器物更早苏醒。']
  ].map(([name,w,h,desc],i)=>({name,w,h,desc,id:key('BTL',i+1)}));
  const cards = [null];
  function card(name,cap,mods,desc) {
    const n=cards.length, relic=!cap;
    cards.push({n,name,cap,relic,desc,wide:cap>4,
      price:relic?16:n<=4?8:n<=7?14:12, id:relic?key('RLC',n-14):key('VSL',n), ...mods});
  }
  card('分流血刃杯',4,{hit:5},'创击 5。留满可将来流平分到左右两列。');
  card('凝血护盾杯',4,{shield:7},'护盾 7，持续 3 秒。可留到敌方蓄势时再用。');
  card('斜嘴导流皿',4,{flow:-.4,spout:1,hit:2},'创击 2，敌心减流 0.4 L/s，持续 4 秒。旋转改变导流方向。');
  card('震响碎铃杯',4,{hit:2,quake:3},'创击 2。震洒敌器 3 L，优先打断预警。受震件稳固 3 秒。');
  card('重击骨锤',8,{hit:14},'创击 14。横放可跨列接血，竖放可给侧面留出水路。');
  card('圣坝壁垒缸',8,{shield:17,drain:4},'护盾 17，抽去底水 4 L。能让洁净圣物重新亮起。');
  card('倾渊浊罐',8,{flood:10,flow:.8},'强灌 10 L。敌心加流 0.8 L/s，持续 4 秒。');
  card('嗜血獠牙杯',4,{hit:2,vamp:.5},'创击 2。全炉实伤的 50% 回心，至多为炉容量的 90%。');
  card('破甲骨锥皿',4,{hit:3,pierce:1},'创击 3。整炉创击穿过护盾，直达敌心。');
  card('漫溢血晶瓶',4,{hit:3,spill:.6},'创击 3。按全炉创击的 60% 额外强灌，受盾挡也有效。');
  card('血壁琥珀杯',4,{shield:2,ward:1},'护盾 2。再获得等同整炉容量的护盾。');
  card('深渊骨爪',4,{hit:2,claw:1},'创击 2。浸没抽满后改为创击 3、强灌 3 L。');
  card('沉渊血锚',8,{hit:8,surge:.4},'创击 8。浸没抽满时，全炉创击和强灌增加 40%。');
  card('回心血泵',6,{pump:1},'回心 2 L，抽去至多 8 L 底水。每抽 2 L 再回心 1 L，得 1 盾。');
  card('洁净圣徽',0,{},'四向各照第一炉。洁净时，照到的炉已有的护盾、回心各加 2。淋血或沾底水失效。');
  card('干涸戒律盘',0,{},'四向各照第一炉。洁净时，照到的炉已有的创击加 2。淋血或沾底水失效。');
  card('沉底血祭碑',0,{},'四向各照第一炉。淹顶点亮后，照到的炉浸没抽满再触发，额外创击 3。退到底缘下熄灭。');
  const piece=(uid,n,x=0,y=0,r=0,ai='')=>({uid,n,x,y,r,ai,spout:cards[n].spout||0});
  const dimensions=p=>cards[p.n].wide ? (p.r%2 ? [1,2]:[2,1]) : [1,1];
  const direction=p=>p.spout ? (p.r>=2 || !cards[p.n].wide && p.r===1 ? -1:1):0;
  function turn(p) {
    const phases=cards[p.n].wide&&p.spout?4:cards[p.n].wide||p.spout?2:1;
    return {...p,r:(p.r+1)%phases};
  }
  function cells(p) {
    const [w,h]=dimensions(p);
    return Array.from({length:w*h},(_,i)=>[p.x+i%w,p.y+Math.floor(i/w)]);
  }
  function fits(p,items,b) {
    const [w,h]=dimensions(p);
    return p.x>=1 && p.y>=1 && p.x+w-1<=b.w && p.y+h-1<=b.h &&
      !items.some(o=>{
        if(!o.x||p.uid===o.uid)return false;
        const [a,d]=dimensions(o);
        return p.x<o.x+a && o.x<p.x+w && p.y<o.y+d && o.y<p.y+h;
      });
  }
  function loadout(heart,bottle,positions,bonus=0) {
    const max=hearts[heart].max+bonus;
    return {heart,bottle,max,hp:max,extra:0,items:positions.map((a,i)=>piece(i+1,...a))};
  }
  const initial=()=>loadout(0,0,[[1,3,5],[5,2,3],[2,4,2]]);
  const enemyInfo={
    left:[1,'狂血客 · 左刃','双刃快攻','左杯每 3.3 秒出手。留住上杯，让下层骨锤蓄满，再用血刃补刀。'],
    right:[1,'狂血客 · 右盾','快攻护盾','右杯留满，向下供给护盾和血刃。等敌盾熄灭再打出重击。'],
    rush:[1,'割喉狂血客','快攻割裂','残血时双刃齐发。浊罐强灌 10 L 并割裂心脏，别让它拖到第二次。'],
    elite:[2,'圣坛巨坝','高防圣坝','大坝可筑 31 盾。圣徽照到血泵，戒律盘增强顶刃。带上穿盾器物，或等盾消退。'],
    boss:[3,'深渊巨潮兽','重炮浸潮','巨炮发动创击 17 和强灌 10 L。预警时敲铃打断或举盾，泄洪会唤醒双爪。']
  };
  function enemy(type) {
    const [num,name,tag,desc]=enemyInfo[type];
    const layouts={
      left:[1,0,[[1,2,5],[1,4,5,0,'hold'],[1,3,3]]],
      right:[1,0,[[1,2,5],[2,4,5,0,'hold'],[2,3,3],[1,5,3]]],
      rush:[1,0,[[1,2,5],[1,4,5,0,'rush'],[1,5,3],[7,3,1,1],[1,1,3]]],
      elite:[2,1,[[15,1,4],[16,7,4],[1,4,4,0,'dam'],[6,3,2],[11,5,2],[14,1,1],[1,6,1]]],
      boss:[0,0,[[1,3,5,0,'finish'],[5,2,3],[10,4,3],[12,1,1],[17,3,1],[12,5,1]],6]
    };
    return {...loadout(...layouts[type]),id:key('ENM',num),name,tag,desc,type,num};
  }
  return {hearts,bottles,cards,piece,cells,dimensions,direction,turn,fits,initial,loadout,enemy,enemyInfo};
})();
if(typeof module!=='undefined')module.exports=BL;
