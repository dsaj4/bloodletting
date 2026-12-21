'use strict';
const {C,black,at,both,paint,line,chip,oval,jewel,faces,bolt,pipe,foot,layer}=require('./ink.cjs');
const radial=(n,s)=>Array.from({length:n},(_,i)=>at(s(i),50,45,360*i/n)).join('');

function halo(){
  const ray=faces('M-6-5L-8-15 0-42 8-15 6-5Z','bone',1.7)+
    chip('M0-39L-6-15-2-8 0-10Z','bone',5)+chip('M1-32L5-16 2-9Z','bone',1);
  return [
    layer('立柱与光环','brass',-6,11,foot(50,89,1.08)+pipe('M50 45V87',6)+
      faces(oval(50,45,29)+oval(50,45,23),'gold')+
      radial(8,i=>i%2?faces('M0-32L4-26 0-6-4-26Z','gold',1.3)+bolt(0,-26,3,'teal'):'')),
    layer('四芒瓷星','shell',1,12,radial(4,()=>ray)),
    layer('净玉','jade',9,8,faces(jewel(50,45,17),'gold')+
      faces(oval(50,45,10),'teal',1.6)+chip('M43 46L45 40 52 38 48 42Z','teal',5))
  ];
}
function dial(){
  const tick=faces('M-2-23L0-34 2-23 0-19Z','gold',.86);
  const spike=faces('M0-43L5-30 0-20-5-30Z','silver',1.38)+chip('M0-39V-25L-3-30Z','silver',5);
  return [
    layer('戒律盘托','bronze',-8,12,foot(50,89,1.18)+both(pipe('M33 86Q13 58 16 33',5))),
    layer('黑铁盘','iron',0,15,faces(oval(50,45,35),'iron')+faces(oval(50,45,33)+oval(50,45,29),'gold',1.3)+
      paint(oval(50,45,26),C('iron',0))+faces(oval(50,45,19)+oval(50,45,15),'gold',1.1)),
    layer('二十刻','bronze',6,6,radial(20,i=>i%5?tick:spike)),
    layer('枯骨指针','shell',11,6,faces('M50 21L56 43 50 65 44 43Z','bone')+
      chip('M50 25L46 43 50 40Z','bone',5)+bolt(50,45,5.2))
  ];
}
module.exports={15:halo,16:dial};
