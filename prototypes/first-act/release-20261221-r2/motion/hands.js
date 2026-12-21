// Four MCP joints fan around the rim. Angles below are world angles,
// not cumulative joint bending. Keep phalanx lengths during release.
const grip=[
 [[-26,-38],[2,-32],[17,-16],[14,0]],
 [[-29,-26],[-1,-18],[5,2],[-1,17]],
 [[-36,-14],[-12,-6],[-11,10],[-18,22]],
 [[-47,-5],[-29,1],[-28,12],[-34,20]]
];
const widthsHeld=[[9,8.1,6.8,5.7],[9.6,8.6,7.3,6.2],[8.5,7.7,6.6,5.45],[6.9,6.1,5.1,4.45]];
// Straighten the middle joint first. The tip trails, then curls back
// toward the palm once the wrist clears the load.
function peel(t,span,extension,rest,hold=0){
 return extension.map((angle,j)=>{
  const a=[.03,0,.059][j];
  const u=soft(t,a,span+[.01,0,.037][j]);
  return angle*u+(rest[j]-angle)*soft(t-hold,span+.055+j*.022,span+.29+j*.022);
 });
}
function clasp(foe,q,behind){
 const p=skin[+foe];
 if(behind){
  // Opposing thumb passes behind the lip. Open out before drawing away.
  digit([[-63,-17],[-43,-12],[-24,-5],[-9,-1]],[12,10,8,7],
   [13,23,26],soft(q,.04,.28),foe,'palm');
  return;
 }
 const shell='M-115 -42Q-87 -40 -75 -46Q-54 -49 -26 -47L-18 -40 -20 -21 -31 -9 -44 2Q-60 6 -79 -7L-107 -8Z';
 solid(p.shade,shell,2.5);
 cut(shell,()=>{
  fill(p.half,'M-107 -39Q-74 -42 -55 -55L-13 -55 -21 -21 -47 -6Q-73 -19 -100 -17Z');
  fill(p.body,'M-94 -37L-74 -42Q-55 -54 -23 -53L-23 -34 -48 -25 -63 -30 -79 -27Z');
  fill(p.light,'M-91 -40Q-55 -50 -26 -47L-56 -43 -73 -39Z');
  fill(p.deep,'M-105 -18Q-77 -21 -65 -12L-49 -6 -57 1 -105 0Z');
  for(let i=0;i<4;i++){
   const [x,y]=grip[i][0],w=-35+i*5;
   fill(p.shade,'M-90 '+w+'Q-65 '+(w+1)+' '+x+' '+y+'l0 5Q-69 '+(w+3)+' -90 '+w);
   line(i===3?p.body:p.light,1.1,'M-85 '+(w-1)+'Q-64 '+(w-2)+' '+(x-4)+' '+(y-3));
  }
  for(let i=0;i<12;i++)line(p.deep,.6,'M'+(-84+i*2.5)+' '+(-14+sin(i*.38)*2)+'l-5 -6');
  line(foe?'#261525':'#62272A',1.25,'M-79 -40L-70 -37 -65 -27 -58 -24 -54 -17 M-65 -27L-66 -21');
  line(p.light,.7,'M-71 -40L-65 -33 -64 -28 -56 -24 M-67 -30L-62 -32');
 });
 line(p.rim,1,'M-99 -42Q-78 -44 -67 -47L-48 -48');
 if(foe)for(let i=0;i<3;i++)turn(-84+i*13,-43-4*i,.19-.11*i,()=>{
  solid('#301B29','M-7 3L-6 -3 -12 -14 -2 -8 4 -4 5 3Z',1.68);
  fill('#754B4E','M-12 -14L-2 -8 4 -4 5 1 0 -5Z');
  line('#C68A70',.8,'M-11 -13L-3 -9 4 -4');
 });
 sleeve(-96,-25,-.04,foe);
 const lag=foe?[.103,.064,.027,0]:[.066,.062,.037,0];
 const open=[[-15,-39,-66],[-12,-48,-74],[-8,-49,-74],[-5,-47,-74]];
 for(let i=0;i<4;i++){
  const t=q-lag[i],u=soft(t,0,.143);
  const angles=peel(t,.23+.014*i,open[i],[-5+i*2,-27+i*2,-48+i*4],.046);
  const [x,y]=grip[i][0];
  const radii=widthsHeld[i].slice();
  radii[3]*=.84+.16*u;
  digit(grip[i],radii,angles,1,foe,'back',i===2&&!foe);
  turn(x,y,.14+i*.12,()=>{
   fill(p.half,'M-19 3L-8 -4 1 -6 6 4Q0 10 -7 6Z');
   fill(p.body,'M-19 -1Q-6 -10 0 -8L5 -5 2 -1 -4 3 -9 0Z');
   fill(p.light,'M-11 -5L-3 -8 2 -7 4 -5 -2 -5 -5 -2Z');
   line(p.rim,.76,'M-9 -6L-2 -8 2 -7');
   line(p.shade,.92,'M-4 2Q-1 5 3 3 M-8 1L-6 3');
  });
 }
}
// Cupped palm. Far two fingers support the back, near two wrap the apex.
const cradle=[
 [[-19,7],[6,4],[22,-5],[28,-18]],
 [[-16,14],[12,12],[30,1],[34,-14]],
 [[-19,19],[7,17],[24,9],[33,-3]],
 [[-26,26],[-6,27],[8,24],[17,17]]
];
function offering(foe,q,front){
 const p=skin[+foe],loose=soft(q,.006,foe?.35:.29);
 const finger=i=>{
  const t=q-[.082,.108,.066,.02][i];
  const extension=[[9,25,46],[7,29,50],[6,22,39],[4,13,24]][i];
  const angles=peel(t,.272,extension,[2,12,17],.147);
  digit(cradle[i],widthsHeld[i],angles,1,foe,
    i<2?'palm':'back',i===2&&!foe);
 };
 if(!front){
  const palm='M-118 24L-87 15Q-72 6 -53 5L-21 -1 -10 13 -13 31Q-34 38 -59 35L-79 38 -103 54Z';
  solid(p.shade,palm,2.8);
  cut(palm,()=>{
   fill(p.half,'M-104 27L-53 1 -21 0 -18 29Q-65 32 -84 39L-99 45Z');
   fill(p.body,'M-97 22L-48 -2 -17 2 -29 17 -50 15 -67 21 -78 23Z');
   fill(p.deep,'M-101 45L-80 34Q-57 32 -32 32L-13 29 -20 44 -100 57Z');
   line(p.light,1.2,'M-91 20Q-65 5 -43 5 M-88 29L-72 23');
  });
  finger(0);finger(1);
  return;
 }
 const heel='M-89 28Q-73 10 -60 8Q-51 7 -43 12L-27 14 -18 28Q-29 42 -57 37L-79 34Z';
 fill(p.half,heel);
 fill(p.body,'M-84 27Q-62 6 -48 12L-33 21Q-46 21 -52 26L-67 29Z');
 line(p.shade,1.15,'M-76 28Q-58 33 -40 23 M-66 32L-56 33');
 finger(2);finger(3);
 fill(p.half,'M-61 29Q-41 21 -25 20L-17 25 -23 32 -46 35Z');
 fill(p.body,'M-55 29Q-44 24 -30 22L-26 25Q-37 31 -55 29Z');
 line(p.deep,1,'M-54 33Q-41 38 -30 33 M-39 31L-29 30');
 // First ray rises from the wrist; the pad braces the side of the heart.
 digit([[-67,20],[-46,9],[-32,-3],[-17,-6]],[13,10.6,8.3,6.6],
  [3,-22,-37],loose,foe,'thumb');
 fill(p.half,'M-87 27Q-75 12 -54 5L-39 10Q-51 30 -70 31Z');
 fill(p.body,'M-83 24Q-66 11 -49 5L-41 10Q-53 20 -66 21Z');
 fill(p.light,'M-82 21Q-61 8 -51 6L-58 11 -69 14Z');
 line(p.shade,1.2,'M-72 25Q-52 23 -45 13 M-61 26Q-51 23 -48 20');
 for(let i=0;i<7;i++)line(p.shade,.62,'M'+(-69+i*2)+' '+(29-sin(i*.41)*2)+'l4 -4');
 if(foe)line('#221823',1.7,'M-74 18L-67 20 -60 15 -52 15 M-60 15L-57 9');
 sleeve(-92,34,-.38,foe);
}
