// Finite offline scene sample. Victory samples already include the automatic recharge and coins.
const Journey = (() => {
  const {nodes,threats,start,shop,pact,pactCost,contents,upgrade}=specimen;
  const payment = (s,cost,hp)=> hp ? Math.round(s.heartL*100)-100*cost>=100 : s.gold>=cost;
  function reset(low=false){
    const base=low?pact.syntheticLowBalance:start;
    return {...structuredClone(base),low,maxL:courtSample.maxL,sold:[],plus:0,receipt:'',picked:null,armed:false,log:[]}
  }
  function view({at,screen,next,heartL,gold,stash}){
    return {at,screen,next:[...next],heartL,gold,stash:[...stash]}
  }
  function full(){return {...reset(),...structuredClone(courtSample.full)}}
  function canEnter(s,id){
    return s.screen==='map'&&s.next.includes(id)&&(s.at===start.at||(s.at==='2B'&&id==='3C')||(s.at==='3C'&&id==='4B')||(s.at==='3B'&&s.victory?.elite&&nodes[id].type==='temple')||(s.at==='4B'&&id==='5C'))
  }
  function pass(s,id){
    if(!canEnter(s,id))return false;
    s.receipt='';
    s.at=id;s.next=nodes[id].next.slice();s.screen=nodes[id].type;s.picked=null;
    if(s.screen==='temple')Rite.enter(s);
    if(s.screen==='tide'){s.marks=[-1,-1];s.history=[];s.future=[]}
    return true
  }
  const smith=s=>!s.units||s.units.some(m=>m.id===upgrade.id);
  function receive(s,id){
    if(s.units)Rite.receive(s,id);else s.stash.push(id)
  }
  function spoils(elite=false){
    const victory=lootSample[elite?'elite':'regular'];
    const s={...reset(),...structuredClone(victory.fork),victory};
    Rite.setup(s);
    return s
  }
  function prize(s){
    if(s.screen!=='loot'||!s.victory)return;
    if(s.picked==='coins')return {cash:s.victory.pass};
    if(Number.isInteger(s.picked)){
      const id=s.victory.gifts[s.picked];
      if(id)return packSample[id]
    }
  }
  function take(s){
    const p=prize(s);
    if(!p)return false;
    if(p.id)receive(s,p.id);else s.gold+=p.cash;
    s.receipt=p.id?p.name+'已入仓':'放弃器物，凝血 +'+p.cash;
    s.screen=s.victory.elite?'bonus':'map';
    s.picked=null;s.lens=false;
    return true
  }
  function blessing(s){
    if(s.screen!=='bonus'||!s.victory?.elite)return;
    if(s.picked==='heart')return {from:s.maxL,to:s.maxL+6,name:'心血上限'};
    if(s.picked==='bottle'){
      const from=templeSample.bottles[s.bottle].w*2+s.extra;
      return {from,to:from+1,name:'每行容量'}
    }
  }
  function bestow(s,skip=false){
    if(s.screen!=='bonus'||!s.victory?.elite)return false;
    if(!skip){
      const b=blessing(s);if(!b)return false;
      if(s.picked==='bottle')s.extra++;else s.maxL=b.to;
      s.receipt=b.name+' '+b.from+' → '+b.to
    }else s.receipt='未强化，保留战利品';
    s.screen='map';s.picked=null;
    return true
  }
  function offer(s){
    if(s.screen!=='shop')return;
    if(s.picked==='forge'&&smith(s))return {...upgrade,name:contents[upgrade.id].name,unit:'凝血'};
    if(Number.isInteger(s.picked)&&!s.sold.includes(s.picked))return shop.shelf[s.picked];
  }
  function charge(s){
    const item=offer(s);
    if(!item)return false;
    const {unit,cost,id,name}=item,blood=unit==='L',forge=s.picked==='forge';
    if(!payment(s,cost,blood))return false;
    if(blood)s.heartL=+(s.heartL-cost).toFixed(2);
    else s.gold-=cost;
    if(forge)s.plus++;
    else {receive(s,id);s.sold.push(s.picked)}
    s.log.push(forge?'斜嘴创击 +1':name);
    s.receipt=(forge?name+' · 创击升至 '+(upgrade.hit+s.plus):name+'已入仓')+
        '　'+(blood?'心血 −'+cost+' L':'凝血 −'+cost);
    s.picked=null;
    return true
  }
  function oath(s){
    if(s.screen!=='blade'||!s.armed||!payment(s,pactCost,true))return false;
    s.heartL=+(s.heartL-pactCost).toFixed(2);
    const id=pact.paid.stash.at(-1);
    receive(s,id);
    s.receipt=contents[id].name+'已入仓　心血 −'+pactCost+' L';
    s.screen='map';s.armed=false;
    return true
  }
  const tideCost=7, gifts=['VSL-0012','RLC-0003'];
  function tide(s){
    if(s.screen!=='tide'||!s.armed||!payment(s,tideCost,true))return false;
    s.heartL=+(s.heartL-tideCost).toFixed(2);
    for(const id of gifts)receive(s,id);
    s.receipt=gifts.map(id=>packSample[id].name).join('与')+'已入仓　心血 −'+tideCost+' L';
    s.screen='map';s.armed=false;
    return true
  }
  function items(s){
    if(s.units)return s.units.map(m=>Bloodlines.card(s,m));
    const ids=[...courtSample.equipped,...s.stash];
    return ids.map(id=>{
      const item=courtSample.cast.find(m=>m.id===id);
      return {...item,value:item.value+Number(id===s.temper)}
    })
  }
  function treatment(s){
    if(s.screen!=='rest')return;
    if(s.picked==='heal'&&s.heartL<s.maxL)return {key:'blood',name:'回充心血',from:s.heartL,to:Math.min(s.maxL,+(s.heartL+.4*s.maxL).toFixed(2))};
    if(s.picked==='grow')return {key:'heart',name:'心血上限',from:s.maxL,to:s.maxL+6};
    if(s.picked==='hone'){
      const item=items(s).find(i=>i.id===s.target);
      if(item)return {key:item.key==='shield'?'ward':'hit',name:item.name+(item.key==='shield'?' 护盾':' 创击'),from:item.value,to:item.value+1}
    }
  }
  function tend(s){
    const result=treatment(s);
    if(!result)return false;
    if(s.picked==='heal')s.heartL=result.to;
    else if(s.picked==='grow')s.maxL=result.to;
    else s.temper=s.target;
    s.receipt=result.name+' '+result.from+' → '+result.to;
    s.picked=s.target=null;s.screen='map';return true
  }
  function leave(s){
    if(!['shop','blade','rest','temple','tide'].includes(s.screen))return false;
    if(s.screen==='temple'){s.axis=null;s.receipt='离开器脏圣所，保留原装'}
    if(s.screen==='rest'){s.target=null;s.receipt='离开养血庭，未改动资源'}
    if(s.screen==='tide')s.receipt='封住瓶口，无损离开';
    if(s.screen==='blade')s.receipt='收刀离开　心血与凝血未变';
    if(s.screen==='shop'&&s.log.length===0)s.receipt='离开工坊　未交易';
    if(s.log.length>1)s.receipt='工坊交易　'+s.log.join('、');
    s.screen='map';s.picked=null;s.armed=false;
    return true
  }
  const places={
    shop:['调流工坊','挑一件新器入仓，或花凝血精修旧器。'],
    blade:['血契奇遇','试刃。用心血换取一件穿盾器物，也可收刀离开。'],
    rest:['养血亭','回充心血、扩容心脏或免费淬炼一件器物。'],
    temple:['器脏圣所','更换心脏或瓶身，或保留原装进行强化。'],
    tide:['血契奇遇','听潮。接受深渊的馈赠，或封好瓶口。']
  };
  const cautions={left:'左刃快攻，留意连续创击。',right:'小盾掩护血刃，等护盾消退再出手。',rush:'高频创击，兼有强灌和割裂。',
    elite:'重盾与回心交替。穿盾和强灌都有用武之地。',boss:'重炮同时攻心、攻瓶。留一次震荡打断预警。'};
  function site(s,id){
    const {type}=nodes[id],info=threats[type],open=s.next.includes(id),here=s.at===id;
    const distant=info&&!['elite','boss'].includes(type)&&+id[0]>+s.at[0]+2;
    const name=distant?'常规遭遇':info?.name||places[type][0];
    const label=distant?'':info?.tag||'';
    const desc=distant?'接近到两层之内，才能看清敌情。':info?cautions[type]:places[type][1];
    const state=here?'所在位置':open?'可前往':id===start.at?'已走过':+id[0]<=+s.at[0]+1?'道路已封':'前方节点';
    return {type,open,here,name,label,desc,state,distant}
  }
  return {reset,full,spoils,prize,take,blessing,bestow,smith,canEnter,items,treatment,tend,payment,view,pass,offer,charge,oath,tide,tideCost,gifts,leave,site}
})();
