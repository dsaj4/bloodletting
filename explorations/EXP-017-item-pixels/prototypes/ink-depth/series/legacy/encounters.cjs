'use strict';
const {C,black,at,both,paint,line,chip,oval,jewel,faces,bolt,rim,foot,glass,layer}=require('./ink.cjs');

function auger(){
  const spine='M49 2L58 25 56 32 62 43 53 54 43 45 39 34 43 29Z';
  const thorn=faces('M16 64L9 27 22 39 24 45 37 51 38 73Z','silver')+
    chip('M12 33L21 43 24 53 19 53 19 48Z','silver',5)+
    faces('M33 48L22 26 35 33 42 49Z','bone',1.6)+chip('M25 30L34 35 38 43Z');
  return [
    layer('穿甲骨锥','shell',-5,13,faces(spine,'bone')+
      chip('M49 5L50 37 43 32 46 21Z','bone',5)+chip('M49 9L57 25 52 31 50 43Z','bone',1)+
      paint('M43 28L49 23 46 27 50 29Z',black)+
      both(faces('M44 42L32 34 27 17 40 30 43 26 45 39Z','bone',1.7))),
    layer('对开刃翼','steel',-2,11,both(thorn)+faces('M40 71L60 71 59 90 41 90Z','gold')+foot(50,90,.89)),
    layer('锥座血窗','iron',3,12,faces('M16 45L28 40 49 44 73 40 85 45 78 66 63 81 50 86 34 81 21 67Z','iron')+
      glass('M22 49L36 47 50 50 76 46 73 61 62 74 49 80 32 70Z',21,43,55,38)),
    layer('咬合银齿','steel',9,5,both(faces('M15 44L36 43 45 46 31 49 17 50Z','silver',1.6)+
      chip('M16 45L34 44 29 46 16 47Z','silver',5)+faces('M16 50L26 60 31 72 42 80 35 82 19 69Z','bone',1.6)+
      chip('M18 54L25 62 26 67 22 65Z')+bolt(21,48,3.2))+bolt(50,46,4.9))
  ];
}

function claw(){
  const finger=(x,y,r,k)=>at(
    faces('M-3 28L-7 15-5 9-7 1-2-12 6-19 13-18 21-11 23-4 17-10 10-11 5-6 5 5 7 9 4 19 5 25Z','bone',1.72)+
    chip('M-3 10L-5 1-1-10 7-17 12-16 3-11 1 0Z','bone',5)+
    chip('M1 6L3-6 10-12 16-11 11-10 6-5 6 6Z','bone',1)+
    chip('M-5 14L-1 12 1 18-1 24Z')+
    paint('M-6 10L2 7 6 8 0 9-2 12ZM-3-11L3-8 5-7 0-8Z',black)+
    line('M0 15L-3 19M2-8L-2-4M1 1L-3 6',C('bone',1),.9),x,y,r,k);
  return [
    layer('铰接底掌','bronze',-6,14,faces('M38 72L62 72 65 89 35 89Z','gold')+foot(50,89,1.07)+
      faces('M9 54Q7 30 21 23L23 41 50 63 71 36 80 15Q98 31 91 58L78 77 53 87 31 78Z','gold')),
    layer('深水玻璃','jade',1,17,faces('M22 22Q50 17 77 23L88 47 79 68 59 80 36 79 17 62 14 45Z','iron')+
      glass('M24 24L74 23Q96 53 70 71L43 79Q7 65 19 39Z',17,18,67,62)+rim(49,22,53,'silver',.83)),
    layer('外钩骨节','shell',7,8,finger(25,36,-23,1.36)+finger(82,42,168,1.03)),
    layer('扣合指骨','shell',12,6,finger(39,54,-19,1.1)+finger(60,58,19,.87)+
      faces('M22 67Q46 85 77 69L71 80 50 88 32 82Z','gold',1.8)+bolt(50,81,4.8))
  ];
}
function altar(){
  return [
    layer('浸蚀碑身','slate',-5,17,faces('M15 87L20 31 51 3 80 28 86 84 71 93 31 94Z','iron')+
      chip('M17 79L21 31 49 6 27 38Z','silver',4)+chip('M50 5L80 29 83 77 72 47Z','silver',2)),
    layer('鎏金内框','bronze',1,9,faces('M22 82L26 33 50 11 74 34 78 82Z','gold')+
      paint('M28 78L31 35 50 20 69 35 72 78Z','#10151c',black,2)+
      chip('M29 77L31 35 50 21 40 56 50 70Z','teal',1)+
      faces('M10 86L19 80 81 80 90 87 90 95 12 95Z','iron')+rim(50,85,78,'gold',.56)+
      both(bolt(18,85,3.7)+bolt(26,35,2.8))+bolt(50,15,3.2)),
    layer('祭痕与琥珀','shell',7,6,both(faces('M31 30L47 43 50 48 68 62 57 60 52 54 49 52 32 41Z','bone',1.55))+
      faces('M49 22L55 40 52 70 47 77 46 42Z','gold',1.7)+
      faces(jewel(50,49,15,.75),'gold',1.3)+paint(jewel(50,49,11,.66),'#5b1123',black,1.6)+
      paint('M50 39L56 49 50 58 49 48Z','#bd4444')+chip('M50 40L48 48 44 50 46 44Z','bone',5)+
      both(line('M33 67L37 71 40 65',C('gold',2),1.2)))
  ];
}
module.exports={9:auger,12:claw,17:altar};
