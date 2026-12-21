'use strict';
// Draw at one hundred design units per cell. Each layer is an independent
// solid with its own projection, bevel, UVs and dark back.
const colors={
  gold:['271e1d','62472c','ab7a3e','e4ad5b','ffebac','fff5d5'],
  bone:['30272b','6a5040','a48767','e0c39a','fff2cc','fffdee'],
  iron:['101119','24232d','384252','68717d','a6b4c2','ffefd7'],
  silver:['0e0f18','303341','5d6670','96a2ac','d7dad5','fff9e9'],
  teal:['0b121b','14282c','195051','348781','84d5be','ffffdf'],
  red:['240811','5e0816','950311','dc0717','f02a30','fff4d9'],
  amber:['231d16','5a3a20','9c6925','da9637','ffd478','ffffd7']
};
const C=(m,i)=>'#'+colors[m][i],black='#0e0b12';
const defs=Object.entries(colors).map(([m,p])=>{
  const stops=m==='red'?[[0,0],[10,2],[29,4],[44,3],[46,2],[58,3],[87,1],[100,0]]:
    [[0,0],[10,2],[21,3],[24,4],[31,2],[47,1],[49,2],[56,3],[63,2],[74,1],[90,0],[96,2],[100,1]];
  return '<linearGradient id="'+m+'" x1="0%" x2="93%" y1="12%" y2="72%">'+
    stops.map(([x,i])=>'<stop offset="'+x+'%" stop-color="#'+p[i]+'"/>').join('')+'</linearGradient>';
}).join('');
const group=(s,t)=>'<g transform="'+t+'">'+s+'</g>';
const at=(s,x,y,r=0,k=1,ky=k)=>group(s,'translate('+x+' '+y+') rotate('+r+') scale('+k+' '+ky+')');
const flip=(s,x=50)=>group(s,'translate('+2*x+' 0) scale(-1 1)');
const both=(s,x)=>s+flip(s,x);
const paint=(d,c,stroke='none',w=0)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" fill-rule="evenodd"/>';
const line=(d,c,w)=>paint(d,'none',c,w);
const chip=(d,m='bone',i=4)=>paint(d,C(m,i));
const oval=(x,y,w,h=w)=>'M'+(x-w)+' '+y+'a'+w+' '+h+' 0 1 0 '+(2*w)+' 0a'+w+' '+h+' 0 1 0 '+(-2*w)+' 0Z';
const jewel=(x,y,r,k=1)=>'M'+x+' '+(y-r)+'l'+r*k+' '+r+' -'+r*k+' '+r+' -'+r*k+' -'+r+'Z';
const faces=(d,m='gold',w=2.2)=>line(d,black,w*2)+line(d,C(m,1),w*1.17)+
  paint(d,'url(#'+m+')',C(m,3),.68)+line(d,C(m,4),.25);
const bolt=(x,y,r=3,m='gold')=>at(paint(oval(0,0,3.7),black)+
  paint(oval(0,0,2.75),'url(#'+m+')',C(m,2),.5)+chip('M-2.3 0L-1-2 1-1.9 0-.6Z',m,5),x,y,0,r/3);
const pipe=(d,w=7,m='gold')=>line(d,black,w+4)+line(d,C(m,1),w+1)+line(d,C(m,2),w-.9)+
  at(line(d,C(m,4),w*.18),-.75,-w*.26)+at(line(d,C(m,0),.75),1.1,w*.3);
const rim=(x,y,w,m='gold',h=1)=>at(faces('M-32-4Q-3-7 32-4L31 3Q7 6-31 3Z',m,1.85)+
  chip('M-31-3Q-13-5 17-4L3-2-26-1Z',m,4)+paint('M-31 1L-9 2 31 0 25 3-22 3Z',C(m,0))+
  line('M-19 0L-15-4M-11 0L-8-3M14 2L17-2',C(m,1),.66),x,y,0,w/64,h);
const foot=(x=50,y=89,w=1)=>at(faces('M-10-12L9-12 12-5 22-1 24 5Q0 10-23 5L-22 0-14-4Z','iron')+
  rim(0,3,48,'gold',.63)+bolt(0,2,2.7),x,y,0,w,1);
let serial=0;
function glass(d,x,y,w,h){
  const id='window'+(++serial);
  const facets=paint('M0 1H92L48 29 12 77 40 18Z','#780517')+
    paint('M100 4L92 58 45 100 0 100 28 86Z','#600515')+
    paint('M26 15L68 3 43 36 7 68Z','#e71522')+
    paint('M35 90L80 37 96 23 86 63Z','#ae0412')+
    paint('M7 57L17 20 43 7 26 23 20 25Z','#fff5dd')+
    paint('M31 28L63 6 43 21ZM58 87L88 61 80 75Z','#fa4344')+
    paint('M12 67L20 42 24 40Z','#ffd6bf');
  return line(d,black,5.2)+paint(d,'url(#red)')+'<clipPath id="'+id+'">'+paint(d,'white')+
    '</clipPath><g clip-path="url(#'+id+')">'+at(facets,x,y,0,w/100,h/100)+
    line(d,'#390716',4.5)+line(d,'#190912',1.8)+'</g>';
}
function scratch(seed,width){
  // Short tapered cuts and irregular dark speckles on exposed materials.
  let out='';
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<width*2;j++){
    const x=rnd()*width,y=rnd()*100,z=.2+.88*rnd(),n=1+Math.floor(rnd()*4);
    let d='';
    for(let i=0;i<n;i++){
      const v=(x+i*1.4).toFixed(1);
      d+='M'+v+' '+(y+i*.4).toFixed(1)+'l'+(2.5*z).toFixed(2)+' -'+(3.6*z).toFixed(2)+' -.7 1.9Z';
    }
    out+='<g opacity="'+(j%4?.30:.45)+'">'+paint(d,j%4?'#08080b':'#f7deb4')+'</g>';
  }
  return out;
}
const layer=(name,edge,z,thick,art)=>({name,edge,z,thick,art});
function svg(width,layers){
  const content=layers.map(({name,art},i)=>'<g id="part'+i+'" transform="translate(0 '+(100*i)+')"><title>'+name+'</title>'+art+'</g>').join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width*5+'" height="'+layers.length*500+
    '" viewBox="0 0 '+width+' '+layers.length*100+'"><defs>'+defs+'</defs>'+content+'</svg>';
}
module.exports={C,black,at,both,flip,paint,line,chip,oval,jewel,faces,bolt,pipe,rim,foot,glass,layer,svg,scratch};
