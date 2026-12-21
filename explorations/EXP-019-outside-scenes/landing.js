  // J switches the renderer only. ?view=original starts with the r1 drawing.
  let landingLights=new URLSearchParams(location.search).get('view')!=='original';
  window.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()!=='j'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||
       Front.active||Ending.active||Voyage.fighting||state.screen!=='map'||
       anim||drag||drawer.open)return;
    landingLights=!landingLights;
    draw();
  });

  // A broken gold ellipse on the water, with a reflected spark at either end.
  // Keep the red seal exclusive to the player's current position.
  function landing(water,scale,active){
    const r=round(20*scale), light=active?'#fff2bf':'#ffda89';
    at(0,water,()=>{
      stamp(Pixels.lamp('#b35a1e',26,7),0,0,scale);
      both(()=>{
        line('#613221',0,4,r-6,3,r,1,r,-1,r-5,-3,7,-4);
        line('#d4873b',1,3,r-6,2,r,0,r-5,-2,9,-3);
        line(light,5,3,r-6,2,r-2,1);
        px(r-4,4,'#a35a2d',3);
        px(r-2,6,'#794124',2);
        stamp(Pixels.lamp('#ee932e',active?9:6),r,0);
        star(r,0,light);
      });
    });
  }
