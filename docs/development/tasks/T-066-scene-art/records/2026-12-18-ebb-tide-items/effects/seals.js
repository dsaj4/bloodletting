// A sign appears behind an actual cast only. The same cut is struck on the
// receiving side. These broken circles never replace the interactive gold rim.
const cuts={
  15:'M0 -6L4 2 0 5 -4 2Z M0 -1V5', 16:'M-5 -4L0 6 5 -4 0 -2Z',
  17:'M-5 0H5M0 -5V5',18:'M-4 -3L0 -6 4 -3 3 4 0 6 -3 4Z M0 -3V3',
  19:'M-4 -4L3 4M4 -4L-3 4M0 -6V6',20:'M-6 -3L0 4 6 -3M-6 1L0 6 6 1',
  21:'M-6 -3Q-4 4 0 5Q4 4 6 -3L0 1Z M0 -5V0',22:'M-4 -4L-2 5M4 -4L2 5M-4 -2H4',
  23:'M0 -6V6M-6 0H6M-3 -3H3V3H-3Z',24:'M-5 -5L0 2 5 -5M0 1V6M-1 -2H1',
  25:'M0 -6V6M-5 -3L5 3M5 -3L-5 3',26:'M-6 4L-2 -4 -2 4 2 -4 2 4 6 -4',
  27:'M0 -6L-1 3 -4 5 -5 1 -3 -3H3L5 1 4 5 1 3 0 -6',
  28:'M-4 5L4 -5M-3 -5L6 2 4 5 -5 -2Z',
  29:'M0 -6L4 -3 3 4 0 6 -3 4 -4 -3Z M0 -3V3M-2 0H2',
  30:'M-5 -4L0 0 -5 4M0 -4L5 0 0 4',31:'M-5 5L5 -5 2 2M-5 -2L2 5',
  32:'M-5 -4L0 2 5 -4M-5 4L0 -2 5 4',
  33:'M-3 -4H3L5 1 0 5 -5 1Z',34:'M-5 3L-3 0 -3 -3 0 -5 3 -3 3 0 5 3ZM-1 5H1',
  36:'M-5 4V-3L0 -6 5 -3V4ZM0 -4V4',37:'M-5 -2H2L5 2H-2ZM1 2L3 6',
  38:'M-5 -3H5V0H-5ZM0 0V6',39:'M0 5V-4M-5 0L0 -5 5 0M-5 4L0 0 5 4',
  40:'M-6 2L0 -5 6 2 0 5ZM-2 2L0 -5 2 2',41:'M0 -5V2Q-3 8 -5 1L-2 2',
  42:'M-5 0Q-5 -6 0 -6T5 0V5M-5 -2V3L-3 1',43:'M0 -6V4M-5 0L0 5 5 0M-3 -3H3',
  44:'M-5 -3L0 5 5 -3ZM-2 0H2',45:'M-5 3L0 -4 5 3M0 -4V6',
  46:'M-5 5L5 -5M-4 -5L5 4M-4 -5Q-3 3 5 4',47:'M0 5L-5 0 -2 -5 0 0 2 -5 5 0Z',
  48:'M0 5V0L-3 -3 0 -6 3 -3 0 0',49:'M-6 -4L0 6 6 -4 0 1Z M0 -6V4',
  50:'M-5 -3L0 -5 5 -3 3 2 0 5 -3 2Z M-3 2L0 -1 3 2',
  51:'M0 -6V6M-6 0H6M-4 -4L4 4M4 -4L-4 4',52:'M0 -5L4 -2 -4 2 0 5 4 2 -4 -2Z',
  53:'M0 5V-1Q-4 0 -6 -5L0 -3 6 -5Q4 0 0 -1',54:'M-4 -3L0 4 4 -3M0 4V6',
  55:'M-5 2Q0 1 3 -5L5 4Q-1 2 -5 4Z',104:'M-4 -5L3 5 5 2 3 1M4 -5L-3 5 -5 2 -3 1',
  105:'M-6 0L0 -4 6 0 0 4Z M0 -2V2',106:'M-3 6V-5L5 -3 -2 1',107:'M-6 -2L-2 4 0 0 2 4 6 -2',
  108:'M-5 0L-2 -3 0 0 -2 3ZM0 0L2 -3 5 0 2 3Z',109:'M-4 -4V1L0 6 4 1V-4M0 -5V2',
  110:'M-4 0Q-3 -6 2 -4T2 2L-2 5 -2 3M0 0L2 -1',
  111:'M-6 0L6 0M0 -6V6M-3 -3L3 3M3 -3L-3 3',
  112:'M-6 -4L-4 2 0 5 4 2 6 -4 1 0 0 -5 -1 0Z',
  114:'M-5 -2H5L2 1 0 6 -2 1ZM0 -5V-3',115:'M0 5L-5 0 0 -5 5 0 0 4 -2 0 1 -2',
  116:'M-6 -4L0 0 6 -4 4 3 0 1 -4 3Z M0 -2V5',117:'M0 -6L2 0 0 6 -2 0Z',
  118:'M-4 -4H4V4H-4ZM-2 -1H2M-2 1H1'
};
cuts[35]=cuts[34];cuts[113]=cuts[34];
function colour(k,e){
  if(k===53&&e?.last)return salt;
  if(k===16&&e?.cutOff||k===47&&e?.shell||k===51||k===106||k===111)return rust;
  if(k===44&&e?.proof?.drawn||k===45&&e?.notes.includes('猎潜'))return salt;
  if([15,17,21,22,23,25,27,29,32,39,40,42,43,47,48,49,50,52,54,105,107,108,112,114,115,116,117,118].includes(k))return salt;
  if([18,19,34,35,36,37,38,55,104,109,110,113].includes(k))return gold;
  return ash
}
function seal(k,x,y,r,P,u,alpha=1,accent=0){
  if(!cuts[k]||u<=0||alpha<=0||r<=0)return;
  const t=calm?.27:u;
  const n=k===53?7:k%3+4,turns=(k%2?1:-1)*(.21+1.06*easeOut(t*2));
  const z=r*(.62+.38*easeOut(t/.22))/16;
  const opening=calm?1:clamp(t/.16);
  faded(alpha,()=>at(x,y,z,z,()=>{
    halo(P,27,.73);
    for(let j=0;j<n;j++){
      const a=tau*j/n+turns;
      ring(P[1],1.8,0,0,14.1,14.1,a,a+opening*4.8/n);
      ring(P[3],.64,0,0,14.4,14.4,a,a+opening*4.4/n);
      stampAt(...waveAt(a,14.2),a,1,1,()=>{
        face(P[2],[0,-1.4,3.9,0,0,1.4,-1.8,0],P[0],.37);
        streak(P[4],.73,-1,0,2.2,0)
      })
    }
    ring(P[2],.64,0,0,11.8,11.8,0,tau*opening);
    for(let i=0;i<3;i++){
      const a=(2*i+1)*Math.PI/3-turns*.3;
      ring(P[4],.54,0,0,12.9,12.9,a,a+.75)
    }
    line(P[3],1.15,cuts[k]);
    if(r>14)for(const j of [-1,1])stampAt(14.6*j,0,0,.48,.48,()=>cutLine(P[4],1.49,cuts[k],P[0]));
    if(accent)flare(0,-14.3,2.4+accent*3.3,P)
  }))
}
