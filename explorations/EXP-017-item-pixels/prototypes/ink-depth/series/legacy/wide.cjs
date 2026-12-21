'use strict';
const {C,black,at,both,paint,line,chip,oval,jewel,faces,bolt,pipe,rim,foot,glass,layer}=require('./ink.cjs');
const twins=s=>both(s,100);

function hammer(){
  const fang=faces('M58 62L27 52 14 36 5 8 25 28 36 31 66 33Z','bone')+
    chip('M8 14L27 31 42 35 31 41 18 32Z','bone',5)+
    chip('M9 16L17 33 43 52 29 49 17 37Z','bone',1)+
    line('M21 31L27 37 26 42M29 33L32 37',C('bone',1),1.6);
  const clamp=faces('M-6 -25L7-25 5 19 8 25-8 25-5 15Z','iron',1.5)+
    chip('M-5-23L-2-24-3 18-6 22Z','silver')+bolt(0,-18)+bolt(0,19);
  return [
    layer('反冲骨角','shell',-9,12,twins(fang)+foot(100,88,1.9)),
    layer('铸铁锤身','iron',0,20,faces('M32 27Q100 21 168 27L162 68 148 80 52 80 37 67Z','iron')+
      glass('M42 33H158L152 63 139 74H61L48 63Z',41,32,119,43)+rim(100,77,96,'gold',.8)),
    layer('横卧长骨','shell',5,10,faces('M56 9Q64 -2 73 10L80 15 124 13 137 5 150 6 156 16 151 21 154 30 139 35 128 27 74 29 62 37 49 33 46 26 50 19 48 13Z','bone')+
      chip('M51 15L65 8 74 17 110 17 73 22 64 18 57 24Z','bone',5)+
      chip('M53 31L61 24 71 25 63 33Z M115 24L130 19 144 30 137 30Z','bone',1)+
      line('M124 15L134 18 130 22 137 23M69 13L65 20 71 22',C('bone',0),1.65)),
    layer('铁箍与锤钉','steel',11,7,twins(at(clamp,67,53,-6))+at(clamp,100,53,0,1.28,1)+
      faces(jewel(100,52,17),'gold')+glass(jewel(100,52,12),88,40,24,24))
  ];
}
function dam(){
  const post=faces('M14 15H37L44 48 51 73 69 87 46 86 26 74Z','silver')+
    chip('M16 18L22 19 31 69 49 84 28 73Z','silver',5)+
    chip('M32 27L39 43 46 75 36 69Z','iron',0)+bolt(31,56,4)+bolt(40,74,4)+
    faces('M52 24H64L70 68 65 79 57 65Z','silver',1.6)+bolt(60,36,3.6);
  const tooth=faces('M-9 -7L9 -7 8 7-8 7Z','silver',1.6)+chip('M-8-6H8L5-3H-7Z','silver',5);
  return [
    layer('城墙铁板','iron',-6,22,faces('M16 17L184 17 174 70 149 92H51L26 70Z','iron')+
      faces('M24 22H176L165 68 145 85H55L35 68Z','gold')+
      glass('M29 26H171L160 65 143 79H57L40 65Z',29,24,142,56)),
    layer('六垛双梁','steel',5,12,twins(post+at(tooth,31,14)+at(tooth,58,14)+at(tooth,84,14))+
      rim(100,23,160,'iron',.98)+rim(100,87,88,'silver',.75)),
    layer('圣印','brass',12,7,twins(faces('M100 48L73 30 78 48 97 58Z','gold')+
      bolt(82,44,3.5,'teal'))+faces('M100 13L109 28 105 47 111 58 100 83 89 58 95 47 91 28Z','gold')+
      chip('M100 16L99 47 95 33Z M92 58L99 55 100 79Z','gold',5)+
      faces(jewel(100,49,12),'iron')+faces(jewel(100,49,9,.7),'teal',1))
  ];
}
function pitcher(){
  const hook=pipe('M59 63Q28 66 19 39C9 7 48 6 48 28Q48 40 36 34',10)+
    faces('M14 48L28 41 34 50 19 56Z','silver')+bolt(34,33,5,'teal');
  const wave=faces('M-30 -7Q-9 -7 0 3Q9-7 30-7L19-1 0 10-19-1Z','silver',1.55)+
    chip('M-24-5L-6-2 0 4 16-3 0 7Z','silver',5);
  return [
    layer('对置虹吸弯管','bronze',-7,15,twins(hook)+foot(100,88,1.58)),
    layer('宽腹浊罐','bronze',1,21,faces('M67 13H133L151 27Q178 63 128 82L103 88 69 82Q23 60 49 27Z','gold')+
      glass('M68 18H132L147 32Q161 63 125 76L100 81 72 76Q38 59 54 32Z',47,16,103,66)+
      rim(100,13,76,'gold',1.1)+rim(100,20,82,'silver',.47)),
    layer('抱腹龙骨','steel',9,9,twins(pipe('M63 23Q46 66 92 81',6,'iron')+bolt(60,39,4.3,'silver'))+
      faces('M84 74L100 80 116 74 109 84 100 89 91 84Z','iron')),
    layer('三叠涌浪','steel',15,5,at(wave,100,36)+at(wave,100,50,0,.8)+at(wave,100,62,0,.6))
  ];
}
function anchor(){
  const fluke=faces('M102 91Q48 81 33 55L20 60 20 23 52 43 40 48Q53 66 100 73Z','silver')+
    chip('M23 28L24 53 32 46 38 53 52 65 38 47 45 43Z','silver',5)+
    paint('M22 55L33 51Q47 74 100 80L100 87Q54 81 33 54Z',C('iron',0))+
    bolt(69,76,3.2);
  return [
    layer('双侧血晶与锚座','bronze',-7,16,foot(100,88,2.03)+twins(faces(jewel(47,47,31,.55),'gold')+
      glass(jewel(47,47,25,.46),35,22,24,50))),
    layer('铁锚血舱','iron',0,16,faces('M45 25H155L149 66 135 81H65L51 66Z','iron')+
      glass('M51 29H149L143 63 134 72H66L57 63Z',50,27,100,45)+rim(100,24,119,'iron',.85)+
      twins(pipe('M49 24Q49 74 79 77',4)+bolt(52,39,4))),
    layer('两爪锚冠','steel',8,9,twins(fluke)),
    layer('锚柄与锚眼','steel',14,9,faces('M93 21H107L110 77 100 97 90 77Z','iron')+
      faces(oval(100,15,13)+oval(100,15,6),'silver')+
      chip('M89 14Q91 4 102 4L96 7Z M94 32L97 35 96 81 92 76Z','silver',5)+
      faces('M68 23L100 28 132 23 133 34 100 39 67 34Z','silver',1.6)+
      bolt(100,32,7)+twins(bolt(71,29,3.4)))
  ];
}
function pump(){
  const bearing=faces('M-6-25H6L5 20-4 26-7 17Z','silver')+
    bolt(0,-20,3.8)+bolt(0,16,3.8)+[0,1,2,3].map(i=>line('M6 0h'+(i%2?7:12),C('silver',4),1.9))
      .map((s,i)=>at(s,0,-9+7*i)).join('');
  const spoke=faces('M-4-6L-3-27H3L4-6Z','gold',1.4);
  return [
    layer('活塞和回流管','bronze',-7,14,pipe('M108 74Q165 106 171 56L171 23Q171 9 150 9H136Q119 9 117 29',9)+
      foot(85,88,1.85)+pipe('M76 29V7',15,'silver')+rim(76,9,49,'gold',1.1)+
      pipe('M47 68Q10 84 15 37Q16 23 44 26',7)),
    layer('偏置血缸','bronze',0,20,faces('M36 24Q79 18 122 25L124 68 107 84H45L31 67Z','gold')+
      glass('M40 28H116L115 66 105 77H50L40 66Z',39,27,78,50)+
      rim(78,24,95,'iron')+rim(78,79,84,'gold',.89)),
    layer('标尺与压力阀','steel',9,10,at(bearing,39,50)+at(bearing,117,50,0,-1,1)+
      pipe('M77 22V78',8,'iron')+faces(oval(77,50,15),'gold')+faces(oval(77,50,11),'amber',1.5)+
      line('M77 51L83 42',black,2.6)+bolt(77,50,3.7,'silver')+chip('M68 49L71 43 78 41 73 45Z','bone',5)),
    layer('外置飞轮','bronze',16,8,at(Array.from({length:5},(_,i)=>at(spoke,0,0,18+i*72)).join('')+
      faces(oval(0,0,31)+oval(0,0,23),'gold')+bolt(0,0,10,'silver')+
      faces('M-3 4L14-16 18-12 3 6Z','iron',1.3)+bolt(16,-14,5),151,51))
  ];
}
module.exports={5:hammer,6:dam,7:pitcher,13:anchor,14:pump};
