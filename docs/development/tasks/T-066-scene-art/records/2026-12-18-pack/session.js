// Only these named specimens are staged. B closes the actual pack and returns to the map.
(()=>{
  const variant=parent.specimenChoice();
  Bench.mode=variant.mode;
  Bench.map();
  if(anim)finish();
  const sample=variant.sample,r=Voyage.run;
  const group=(...ps)=>{r.hero.items=ps.map(([n,x,y,angle=0],i)=>BL.piece(i+1,n,x,y,angle));r.uid=ps.length};
  if(sample==='solo'||sample==='join'||sample==='pocket'){
    r.item(1).x=r.item(1).y=1;
    if(sample!=='solo')r.item(3).y=3;
    if(sample==='pocket'){r.receive(3);r.receive(4)}
  }else if(sample==='split'){
    r.hero.heart=r.hero.bottle=1;r.hero.hp=r.hero.max=BL.hearts[1].max;
    group([1,1,1],[5,2,3],[2,5,3],[3,6,1],[4,0,0],[8,0,0],[12,0,0],[7,0,0])
  }else if(sample==='tower'){
    r.hero.heart=r.hero.bottle=2;r.hero.hp=r.hero.max=BL.hearts[2].max;
    group([5,1,4],[1,3,1],[15,2,6],[3,0,0],[4,0,0])
  }else if(sample==='overflow'){
    for(const n of [8,3,2,4,12])r.receive(n)
  }
  Voyage.sync(state);
  Refit.open(state,false);
  if(anim)finish();
  if(['join','solo','pocket'].includes(sample))state.picked=state.units.find(p=>p.uid===(sample==='solo'?2:3)).id;
  window.showPackMode=n=>{
    if(drag)return;
    if(n!==Bench.mode)Bench.flow.stop();
    Bench.mode=n;
    if(state.screen==='arrange'&&!Voyage.fighting)update();
  };
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||Voyage.fighting)return;
    if(e.code==='KeyH')parent.toggleStrip();
    if(state.screen==='arrange'&&['Digit1','Digit2','Digit3'].includes(e.code))parent.mode(+e.key-1)
  });
  function loaded(){
    if(!Voyage.packArt){requestAnimationFrame(loaded);return}
    update();window.sampleId=sample;window.packLoaded=true
  }
  loaded()
})();
