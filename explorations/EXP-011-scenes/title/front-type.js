/* Original cut capitals. Each contour lives in a 100-unit em. The counters
   and faceted terminals stay legible down to the small map review size. */
const Inscription=(()=>{
  const glyph={
    B:[77,'M-8 -17L19 -6 Q65 -17 70 17 Q73 35 47 44 Q73 45 75 67 Q78 94 37 102 L22 104 L-3 123 L3 98 L6 49 L-5 44 L6 40 L6 -3 Z M26 2V41 Q50 40 50 20 Q49 -1 26 2Z M26 49V95 Q52 94 53 72 Q55 49 26 49Z M14 14L11 23L14 31L17 23Z'],
    L:[66,'M-3 -2L14 1L36 -2 L24 7V89 L47 86L66 72 L58 104 Q35 93 14 99 L-2 104 L5 92L5 58L0 54L5 50L5 8Z'],
    O:[78,'M38 -5 Q76 5 76 48 Q78 88 38 105 Q1 91 1 54 Q-2 12 38 -5 Z M35 4 Q18 13 22 55 Q24 87 42 96 Q59 82 55 42 Q51 12 35 4Z'],
    D:[81,'M-2 -3L14 1 Q77 -6 78 45 Q81 85 38 98 L19 104 L-1 97 L6 90 V55 L0 50 L6 45 V9 Z M26 7V87L33 94 Q59 87 56 48 Q55 8 26 7 Z'],
    E:[69,'M0 -2 Q33 3 60 -4 L64 20 L50 10 L25 8V44 L42 42 L54 35 L51 60 L44 52 L25 50V91 L50 89 L68 75 L62 104 Q25 95 -2 102 L5 91V54 L0 49 L5 44V8Z'],
    T:[76,'M-1 -6Q38 4 77 -6 L74 23 L65 9L47 7 V91L54 101L39 97 L28 109 V7L11 9 L0 23Z'],
    I:[36,'M-1 -3L19 2L38 -3L28 7V44L34 50L28 56V92L39 103L18 98L-3 103L8 90V56L3 50L8 44V8Z'],
    N:[84,'M-4 -4L24 2L65 69L63 7L54 -3L71 1L87 -3 L75 9V102L62 96L16 24L18 91L30 101 L10 98 L-4 104 L7 91V9Z'],
    G:[86,'M71 -13L72 23 L55 2Q25 -3 25 49 Q24 85 50 96 L59 86V57L40 50 L50 44L91 41L79 53V101L86 118L60 99L47 106 Q1 93 2 52 Q2 9 47 -7 L58 -5 Z M67 60L64 67L67 75L70 67Z']
  };
  function carve(){
    const rows=[...('BLOODLETTING')],advance=(ch,i)=>glyph[ch][0]+(i===7?-1:i===4?12:5);
    const width=rows.reduce((n,ch,i)=>n+advance(ch,i),-5),composite=new Path2D();
    let x=-width*.5;
    rows.forEach((ch,i)=>{
      const tall=i===0||i===11?1.24:i===5?1.105:1;
      const sway=Math.abs(i-5.5)**2*.13;
      composite.addPath(new Path2D(glyph[ch][1]),new DOMMatrix([1,0,0,tall,x,48-48*tall+sway]));
      x+=advance(ch,i)
    });
    const layer=(dy,fill,line,w)=>{
      c.save();c.translate(0,dy);c.strokeStyle=line;c.lineWidth=w;c.stroke(composite);
      c.fillStyle=fill;c.fill(composite,'evenodd');c.restore()
    };
    const g=c.createLinearGradient(0,-11,0,112);
    for(const [u,col] of [[0,'#f5c990'],[.27,'#ffefcd'],[.56,'#f5d29b'],[.84,'#c88c51'],[1,'#e2a765']])g.addColorStop(u,col);
    layer(6,'#25101a','#05040a',9);
    layer(3,'#27111b','#73402c',4);
    layer(1,'#895435','#130912',3.4);
    layer(-.6,g,'#481e1b',1.3);
    c.save();c.clip(composite,'evenodd');
    c.translate(1.55,1.6);c.lineWidth=2.1;c.strokeStyle='#fff9d1';c.stroke(composite);
    c.translate(-3,-2);c.strokeStyle='#7e4229';c.stroke(composite);
    for(let i=0;i<5900;i++){
      const X=noise(73*i+7)*width-width/2,Y=noise(i*31+12)*156-25;
      const k=i%13?.85:2;
      c.fillStyle=i%3?'#6827134a':'#fffce66b';
      c.fillRect(X,Y,k,noise(i)*2.5);
      if(!(i%27))stroke([X,Y,X+6,Y-8],i%2?'#4124267a':'#fff1c749',1.4)
    }
    c.restore()
  }
  function word(){
    blot(800,475,740,172,.98);
    at(800,398,carve,1.17,1.10);
    for(const f of [1,-1])at(800,563,()=>{
      shape([130,0,182,-2,352,0,188,2],'#b47640',null);
      stroke([150,-5,176,-5,201,0,214,5,236,5],'#804c31',1.6);
      jewel(141,0,6,'#b56139');jewel(186,0,4,'#a83325');
      shape([209,0,236,-5,256,0,239,4],'#85452d',null)
    },f,1)
  }
  return {word}
})();
