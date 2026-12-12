'use strict';
((B)=>{
  const {initial,hearts,bottles,cards,piece,enemy,fight,fits}=B;
  const config={recharge:.55,stock:4,coin:12,elite:22,pass:5,replace:8};
  const nodes={},layers=[
    ['left AB','right BC'],
    ['shop AB','blade AC','left BC'],
    ['right A','elite AB','rest B'],
    ['temple AB','temple BC'],
    ['shop AB','rush BC','tide B'],
    ['rush A','elite A','shop A'],
    ['rest A'],['boss']
  ];
  layers.forEach((row,y)=>row.forEach((cell,x)=>{
    const [type,letters='']=cell.split(' '),id=(y+1)+'ABC'[x];
    nodes[id]={id,floor:y+1,lane:x,width:row.length,type,next:[...letters].map(l=>(y+2)+l)};
  }));
  const all=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
  class Run {
    constructor(seed){
      this.seed=seed>>>0;this.random=this.seed;
      this.hero=initial();this.uid=3;this.gold=0;
      this.path=[];this.open=['1A','1B'];this.stage='map';
      this.battles=[];this.history=[];this.receipts=[];
    }
    draw(pool,n=1){
      const a=[...pool],r=[];
      while(r.length<n&&a.length){
        this.random=(Math.imul(1664525,this.random)+1013904223)>>>0;
        r.push(a.splice(Math.floor(this.random/4294967296*a.length),1)[0]);
      }
      return r;
    }
    get stash(){return this.hero.items.filter(p=>!p.x)}
    get box(){return bottles[this.hero.bottle]}
    get over(){return Math.max(0,this.stash.length-config.stock)}
    enter(id){
      if(this.stage!=='map'||!this.open.includes(id))return false;
      this.path.push(id);this.node=nodes[id];this.open=this.node.next;this.history=[];
      const k=this.node.type;
      this.stage=B.enemyInfo[k]?'prep':k;
      this.tab='';this.mark=[-1,-1];this.opponent=null;
      if(this.stage==='prep')this.opponent=enemy(k);
      if(k==='shop')this.stock();
      if(k==='temple')this.mark=[this.draw([0,1,2].filter(n=>n!==this.hero.heart))[0],
        this.draw([0,1,2].filter(n=>n!==this.hero.bottle))[0]];
      this.receipts.push({id,hp:this.hero.hp,gold:this.gold});
      return true;
    }
    leave(){
      if(!['rest','blade','shop','tide','temple','loot','bonus','refit'].includes(this.stage))return false;
      this.history=[];this.stage='map';return true;
    }
    arrange(){
      if(!['map','shop','temple','refit','rest'].includes(this.stage))return false;
      this.back=this.stage;this.stage='arrange';return true;
    }
    confirm(){
      if(this.over||this.stage!=='arrange')return false;
      this.stage=this.back;this.history=[];return true;
    }
    get editable(){return ['prep','arrange'].includes(this.stage)}
    move(p){
      if(!this.editable||!this.hero.items.some(m=>m.uid===p.uid))return false;
      if(p.x&&!fits(p,this.hero.items,this.box))return false;
      this.history.push(this.hero.items);
      this.hero.items=this.hero.items.map(m=>m.uid===p.uid?{...p}:m);return true;
    }
    undo(){if(this.editable&&this.history.length)this.hero.items=this.history.pop()}
    receive(n){this.history=[];this.hero.items.push(piece(++this.uid,n))}
    item(id){return this.hero.items.find(p=>p.uid===id)}
    recycle(id){
      const p=this.item(id);
      if(!p||p.x||!this.editable&&this.stage!=='shop')return false;
      this.gold+=cards[p.n].price/2;this.hero.items.splice(this.hero.items.indexOf(p),1);
      this.history=[];return true;
    }
    start(){
      if(this.stage!=='prep'||this.over)return false;
      this.history=[];this.stage='fight';
      this.game=fight(this.hero,this.opponent);return true;
    }
    settle(){
      const f=this.game;
      if(this.stage!=='fight'||!f?.done)return false;
      const {win,me,foe,t,reason}=f,k=this.node.type;
      const cash=win?(k==='elite'?config.elite:k==='boss'?0:config.coin):0;
      const restore=win?Math.min(me.max-me.hp,me.max*config.recharge):0;
      const report={node:this.node.id,win,t,reason,start:this.hero.hp,left:me.hp,restore,cash,
        spec:structuredClone(this.hero),inputs:f.inputs,events:f.events,me:me.ledger,enemy:foe.ledger};
      this.battles.push(report);this.report=report;
      this.hero.hp=me.hp+restore;this.gold+=cash;this.stage='report';
      return true;
    }
    after(){
      if(this.stage!=='report')return;
      if(!this.report.win||this.node.type==='boss'){this.stage='end';return}
      this.loot=this.draw(this.node.type==='elite'?all(8,17):all(1,12),3);
      this.stage='loot';
    }
    reward(n){
      if(this.stage!=='loot'||(n!==0&&!this.loot.includes(n)))return false;
      if(n)this.receive(n);else this.gold+=config.pass;
      if(this.node.type==='elite')this.stage='bonus';else this.leave();
      return true;
    }
    can(cost,blood=false){return blood?this.hero.hp-cost>=1-1e-8:this.gold>=cost}
    pay(cost,blood=false){
      if(!this.can(cost,blood))return false;
      if(blood)this.hero.hp=Math.max(1,this.hero.hp-cost);else this.gold-=cost;
      return true;
    }
    stock(){
      this.shelf=[...this.draw(all(1,14),3),...this.draw(all(15,17)),...this.draw(all(8,11))];
    }
    reroll(blood){
      if(this.stage!=='shop'||!this.pay(4,blood))return false;
      this.stock();return true;
    }
    buy(i){
      if(this.stage!=='shop')return false;
      const n=this.shelf[i];
      if(!n||!this.pay(i===4?7:cards[n].price,i===4))return false;
      this.shelf[i]=0;this.receive(n);return true;
    }
    options(p){
      if(!p)return {};
      const m=cards[p.n];
      if(m.relic)return {};
      const opts={};
      if(m.hit)opts.hit=6;
      if(m.shield)opts.shield=6;
      if(this.stage==='shop'){
        if(!p.spout)opts.spout=8;
        if(m.hit&&!p.pierce&&!m.pierce&&!m.vamp&&!m.ward&&!m.spill&&!m.surge)opts.pierce=12;
      }
      return opts;
    }
    refine(uid,key){
      const p=this.item(uid),opts=this.options(p);
      if(!['shop','rest'].includes(this.stage)||!Object.hasOwn(opts,key))return false;
      if(this.stage==='shop'&&!this.pay(opts[key]))return false;
      p[key]=(p[key]||0)+1;
      this.history=[];if(this.stage==='rest')this.leave();
      return true;
    }
    markAgain(axis){
      if(this.stage!=='temple'||![0,1].includes(axis)||!this.pay(5,true))return false;
      this.mark[axis]=this.draw([0,1,2].filter(n=>n!==this.mark[axis]&&n!==this.hero[axis?'bottle':'heart']))[0];
      return true;
    }
    replacePlan(axis,n){
      const a=this.hero,bonus=this.mark[axis]===n;
      if(!axis){
        const max=hearts[n].max+(bonus?6:0);
        return {heart:n,max,hp:Math.max(1,Math.min(max,Math.floor(a.hp*max/a.max+1e-8)))};
      }
      const box=bottles[n];
      return {bottle:n,extra:bonus?1:0,items:a.items.map(p=>!p.x||fits(p,a.items,box)?p:{...p,x:0,y:0})};
    }
    replace(axis,n){
      if(this.stage!=='temple'||![0,1].includes(axis)||![0,1,2].includes(n))return false;
      const k=axis?'bottle':'heart';
      if(this.hero[k]===n)return false;
      Object.assign(this.hero,this.replacePlan(axis,n));
      this.gold+=config.replace;this.history=[];this.stage='refit';this.arrange();return true;
    }
    improve(axis){
      if(!['temple','bonus','rest'].includes(this.stage)||![0,1].includes(axis)||axis&&this.stage==='rest')return false;
      if(axis)this.hero.extra++;else this.hero.max+=6;
      this.leave();return true;
    }
    rest(){
      const a=this.hero;
      if(this.stage!=='rest'||a.hp>=a.max-1e-7)return false;
      a.hp=Math.min(a.max,a.hp+a.max*.4);this.leave();return true;
    }
    pact(){
      if(!['blade','tide'].includes(this.stage))return false;
      const blade=this.stage==='blade';
      if(!this.pay(blade?6:7,true))return false;
      for(const n of blade?[9]:[12,17])this.receive(n);
      this.leave();return true;
    }
  }
  Object.assign(B,{Run,nodes,config});
})(typeof module==='undefined'?BL:require('./cards.js'));
