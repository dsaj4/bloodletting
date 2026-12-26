globalThis.proof = (()=>{
  const surface=(width=1024,height=576)=>Object.assign(document.createElement('canvas'),{width,height});
  function draw(lib,[name,t,view,mode=0]) {
    const c=surface();
    if(name==='sheet') return lib.ritualSheet();
    if(name==='cups') lib.createBattleStudy(c).silversmith();
    else if(name==='rack') lib.createBattleStudy(c).cutaway(!!t);
    else if(name==='hands') lib.createOpening(c).render(t,0);
    else lib.createBattleStudy(c).render(name,t,view,mode);
    return c;
  }
  function frame(spec) { return draw(Vespers,spec).toDataURL(); }
  async function board(name,versions,images) {
    for(const group of Object.values(images)) for(const key of Object.keys(group)){
      const img=new Image();
      img.src=group[key];
      await img.decode();
      group[key]=img;
    }
    const still=name==='read', small=still||name==='action';
    const sample=images[versions[0]][name];
    const w=small?384:sample.width,h=small?(still?1375:1258):sample.height;
    const pair=!small,cell=w+(pair?0:12);
    const sheet=surface(pair?w:cell*versions.length,pair?2*(h+38):h);
    const g=sheet.getContext('2d');
    g.fillStyle='#0c090d';g.fillRect(0,0,sheet.width,sheet.height);
    versions.forEach((v,i)=>{
      const data=images[v];
      g.save();g.translate(pair?0:cell*i+6,pair?i*(h+38):0);
      g.fillStyle='#d8b890';g.font='bold 15px "Microsoft YaHei",sans-serif';
      const caption=pair?(i?'候选':'原稿'):['原稿','上轮留稿','本轮'][i];
      g.fillText(caption + '   /   R' + v + (pair?'      '+name.toUpperCase():''),12,25);
      function put(key,y,sy=0,sx=0,sw=1024,sh=576,dh=216,gray=false){
        g.filter=gray?'grayscale(1)':'none';
        g.imageSmoothingEnabled=sw>w;g.imageSmoothingQuality='high';
        g.drawImage(data[key],sx,sy,sw,sh,0,y,w,dh);
      }
      if(pair) put(name,38,0,0,w,h,h);
      else if(still){
        put('duel',38);put('duel',258,0,0,1024,576,216,true);
        put('full',478,3,249,535,449,322);
        put('hook',804,0,69,384,176,176);
        put('bone',984,65,469,524,251,184);
        put('ward',1172,79,470,541,270,192);
      }else{
        put('start',38,87,298,416,178,164);
        put('fork',206,87,298,416,178,164);
        put('bead',374,216,287,452,176,150);
        put('hit',528);put('cast',748);
        put('block',968,89,506,463,161,134);
        put('call',1106,334,380,282,108,147);
      }
      g.restore();
    });
    return sheet.toDataURL();
  }
  return {draw,frame,board};
})();
