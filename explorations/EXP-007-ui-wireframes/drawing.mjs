// All geometry is in document coordinates. Layers remain named SVG groups.
export const ink='#151515', bg='#191919', faint='#262626', dark='#343434',
  mid='#525252', line='#737373', quiet='#989898', soft='#bdbdbd',
  paper='#dedede', white='#fafafa', none='none';
export function drawing(title,w=960,h=540) {
  const a=[];
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const add=v=>a.push(v);
  const style=(f,s,t,extra)=>`fill="${f}"${s===none?'':` stroke="${s}" stroke-width="${t}"`} ${extra}`;
  const rect=(x,y,w,h,f=dark,s=none,r=0,t=1,e='')=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${style(f,s,t,e)}/>`);
  const oval=(x,y,rx,ry,f=mid,s=none,t=1,e='')=>add(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(f,s,t,e)}/>`);
  const circle=(x,y,r,...rest)=>oval(x,y,r,r,...rest);
  const path=(d,f=none,s=soft,t=1,e='')=>add(`<path d="${d}" ${style(f,s,t,e)}/>`);
  const ln=(x,y,X,Y,s=line,t=1,e='')=>path(`M${x} ${y}L${X} ${Y}`,none,s,t,e);
  const label=(x,y,txt,size=16,color=paper,weight=500,anchor='middle',extra='')=>add(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="central" fill="${color}" ${extra}>${esc(txt)}</text>`);
  const left=(x,y,txt,size,color,weight)=>label(x,y,txt,size,color,weight,'start');
  const right=(x,y,txt,size,color,weight)=>label(x,y,txt,size,color,weight,'end');
  const g=(id,fn,attr='')=>{add(`<g id="${esc(id)}" ${attr}>`);fn();add('</g>')};
  const pill=(x,y,w,h,txt,hi=false,size=16)=>{rect(x,y,w,h,hi?paper:dark,hi?white:line,4);label(x+w/2,y+h/2,txt,size,hi?ink:paper,hi?700:500)};
  const grid=(x,y,w,h,n,m,s=mid,fill=faint)=>{rect(x,y,w,h,fill,s,3);for(let i=1;i<n;i++)ln(x+w*i/n,y,x+w*i/n,y+h,s);for(let j=1;j<m;j++)ln(x,y+h*j/m,x+w,y+h*j/m,s)};
  const lines=(x,y,w,n,gap=13,c=quiet,t=3)=>{for(let i=0;i<n;i++)rect(x,y+gap*i,w*([.95,.78,.88,.57][i%4]),t,c,none,1)};
  const dash='stroke-dasharray="6 6"';
  const gem=(x,y,r,f=paper,s=none)=>path(`M${x} ${y-r}l${r} ${r} -${r} ${r} -${r} -${r}Z`,f,s,1.5);
  const focus=(x,y,w,h,c=white,l=11,t=3)=>path(`M${x+l} ${y}h-${l}v${l}M${x+w-l} ${y}h${l}v${l}M${x} ${y+h-l}v${l}h${l}M${x+w-l} ${y+h}h${l}v-${l}`,none,c,t);
  const base=()=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round" font-family="'Microsoft YaHei','PingFang SC','Noto Sans CJK SC',sans-serif" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
${a.join('\n')}
</svg>\n`;
  rect(0,0,w,h,bg);
  return {add,rect,oval,circle,path,ln,label,left,right,g,pill,grid,lines,dash,gem,focus,base};
}
