'use strict';
const {C,black,at,both,paint,line,chip,oval,jewel,faces,bolt,pipe,rim,foot,glass,layer}=require('./ink.cjs');
const stem=(x=50,y=89,k=1)=>at(faces('M-8-26L8-26 10-3-10-3Z','gold')+foot(0,0,1),x,y,0,k,1);
const studded=(x,y,w,m='gold')=>rim(x,y,w,m)+bolt(x-w*.38,y,2.65)+bolt(x+w*.38,y,2.65);
const pair=(s,x=50)=>both(s,x);

function blade(){
  const e=faces('M30 24L14 11 2 9 10 31 38 52Z','silver')+
    chip('M4 11L24 25 36 46 10 29Z','silver',2)+chip('M4 11L26 37 11 29Z','silver',5)+
    paint('M17 28L12 20 28 34 26 36Z',black);
  return [
    layer('分流刃','steel',-6,11,pair(e)+stem(50,89,.88)),
    layer('血刃杯','bronze',1,15,faces('M14 26Q50 17 86 26L78 47 76 56 50 78 23 55Z','gold')+
      glass('M20 29H80L70 52 50 72 28 52Z',19,27,62,46)+studded(50,23,73,'silver')),
    layer('交错下刃','steel',7,6,pair(faces('M12 25L30 51 58 73 48 77 22 56 14 39Z','silver',1.7)+
      chip('M15 30L29 53 44 66 25 56Z','silver',5)+bolt(22,43,3.3))+bolt(50,69,5))
  ];
}
function shield(){
  return [
    layer('上挑护耳','bronze',-6,10,pair(faces('M14 8Q3 41 25 68L35 62 19 30Z','gold')+
      chip('M14 12L18 40 12 29Z','gold',5))+stem()),
    layer('盾身','steel',1,16,faces('M19 18L49 6 82 18 79 49 68 67 50 82 30 67 21 51Z','silver')+
      faces('M25 22L49 11 77 22 74 48 63 66 50 76 26 51Z','iron',1.45)+
      glass('M30 26L50 17 71 26 68 49 50 69 32 48Z',29,16,43,53)),
    layer('护脊','bronze',8,7,faces('M46 14L52 13 55 40 50 76 46 45Z','gold',1.35)+
      pair(bolt(26,29,3.5,'silver')+bolt(30,51,2.5))+bolt(50,39,7,'gold')+
      chip('M19 20L42 10 36 15 21 24Z','silver',5))
  ];
}
function spout(){
  return [
    layer('反卷尾柄','bronze',-6,12,pipe('M23 55C-3 47 3 21 16 19Q28 15 25 36',7)+stem(42,89,.96)),
    layer('偏心流皿','bronze',0,15,faces('M16 33L66 28 95 13 72 42 60 66 43 76 25 66Z','gold')+
      glass('M22 38L67 32 57 61 42 70 31 61Z',21,31,47,40)+studded(41,32,54,'silver')),
    layer('右斜导嘴','shell',7,7,faces('M59 42L66 28 81 16 97 12 92 23 76 39 66 44Z','bone')+
      paint('M66 34L87 19 96 14 84 27Z',black)+chip('M68 29L83 17 94 14 80 21Z','bone',5)+
      pipe('M18 47Q38 83 66 43',4)+bolt(64,44,6,'teal'))
  ];
}
function bells(){
  const bell=faces('M-6 2Q-6-8 0-9Q6-8 6 2L10 7-10 7Z','gold',1.5)+
    chip('M-3-6L-1-7-2 3-6 5Z','gold',5)+line('M-8 5L7 5',black,1)+bolt(0,9,2.4);
  return [
    layer('响耳与足','bronze',-7,13,stem(50,90,.82)+pair(pipe('M27 46Q6 24 21 9',5))),
    layer('铃杯','bronze',1,17,faces('M25 14L75 14Q107 53 71 73L50 82 24 70Q-3 48 25 14Z','gold')+
      glass('M27 18L73 18Q95 41 72 63L50 73 28 64Q8 43 27 18Z',19,15,64,55)+studded(50,14,51)),
    layer('三枚碎铃','brass',9,8,rim(50,51,80,'gold',.58)+pair(bolt(22,51)+
      line('M22 54L22 61',C('gold',4),1.5)+at(bell,22,65,17,.95))+
      pipe('M50 54L50 69',4)+at(bell,50,74,0,1.17))
  ];
}
function fang(){
  const tooth=faces('M13 20L34 23Q28 44 44 62Q21 54 13 20Z','bone',2)+
    chip('M16 22L25 24Q22 41 36 55L22 43Z','bone',5)+chip('M28 24L34 24Q28 46 44 61L31 49 26 37Z','bone',1);
  return [
    layer('齿根','bronze',-6,12,stem(50,89,.78)+faces('M15 27L85 27 73 69 51 82 26 67Z','iron')),
    layer('獠牙杯','bronze',0,16,faces('M12 17L88 17 80 49 64 72 50 81 31 65 20 51Z','gold')+
      glass('M19 21L80 19 74 49 51 74 28 51Z',17,17,64,57)),
    layer('成对上牙','shell',8,8,pair(tooth+faces('M36 17L45 20 42 34Z','bone',1.2))+
      studded(50,16,78,'iron')+bolt(50,17,5.2)+bolt(50,75,4))
  ];
}
function crystal(){
  return [
    layer('提梁','bronze',-5,12,stem(50,89,.81)+pair(pipe('M43 78C9 76 9 18 20 20L39 32',5))),
    layer('悬晶瓶','jade',0,13,faces('M37 7L63 7 64 25 77 39 76 65 51 84 24 62 24 37 37 24Z','teal')+
      glass('M49 18L72 42 68 61 49 79 28 54 32 34Z',26,17,47,58)+studded(50,11,37)),
    layer('切晶骨架','brass',7,6,pair(faces('M36 22L21 40 25 65 47 84 50 80 32 58 28 42Z','gold',1.5)+
      bolt(26,44,3))+rim(50,20,30,'gold',.55)+bolt(50,80,4,'teal'))
  ];
}
function wall(){
  function cell(x,y){
    return at(faces('M0-16L14-9 14 8 0 16-14 8-14-8Z','amber',1.65)+
      glass('M0-12L10-6 10 6 0 12-10 6-10-6Z',-11,-11,23,24),x,y);
  }
  return [
    layer('琥珀杯壁','bronze',-5,15,stem()+faces('M13 12L87 12 85 62 70 82 30 82 16 61Z','amber')+
      faces('M21 19L79 19 78 59 59 80 38 80 21 64Z','iron',1.5)),
    layer('三联六角腔','brass',2,12,cell(35,38)+cell(65,38)+cell(50,64)),
    layer('壁柱','bronze',9,6,pair(pipe('M16 13Q10 71 34 80',5)+bolt(19,61))+
      studded(50,13,76)+rim(50,81,43,'gold',.68))
  ];
}
module.exports={1:blade,2:shield,3:spout,4:bells,8:fang,10:crystal,11:wall};
