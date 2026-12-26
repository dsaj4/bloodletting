// Three advanceable, unmodified combats. Pause the ordinary replay while
// inspecting. Restore its state before returning, even after a backward scrub.
const gallery=[];
function folio(records,t,angle,render,portraitsOnly=false){
  playing=false;
  const saved={run,readHead,fx,clock};
  try{
    records.forEach((record,i)=>{
      if(!gallery[i]||t<gallery[i].game.t){
        const hero=structuredClone(record.spec),opponent=BL.enemy(nodes[record.node].type);
        gallery[i]={stage:'fight',game:BL.fight(hero,opponent),hero,opponent,editable:false,head:0,fx:[]}
      }
      run=gallery[i];
      const f=run.game;
      f.advance(t);clock=f.t;
      readHead=run.head;fx=run.fx;
      readEvents();
      run.head=readHead;run.fx=fx=fx.filter(v=>clock-v.start<1.65);
      const hit=fx.findLast(v=>v.type==='fire'&&v.side===1&&v.damage>0);
      const piece=Art.portrait(f.me,clock,hit?clock-hit.start:10,angle);
      const img=portraitsOnly?null:Art.upperRack([f.me,f.foe],{fx,hover:null,ended:false},clock);
      render(i,piece,img,f)
    })
  }finally{
    ({run,readHead,fx,clock}=saved)
  }
}
