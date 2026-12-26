// WebGL 2 port of our EXP-003 A implicit heart. No image inputs.
function makeHeart(){
 const canvas=document.createElement('canvas');canvas.width=100;canvas.height=106;
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 const curves=[
 [[-.17,.26,0],[-.5,.99,.25],[.48,1.22,.02],[.24,.48,-.16],.134,.14,2,11],
 [[.07,.19,.13],[-.14,.85,.61],[.85,.73,.15],[.38,.37,-.19],.124,.061,3,11],
 [[-.19,.68,.029],[-.55,.73,.01],[-.6,.35,.06],[-.36,.26,.02],.091,.118,2,6],
 [[-.43,.27,-.1],[-.45,.7,-.19],[-.72,1.18,-.21],[-.8,2,-.25],.103,.052,3,6],
 [[.06,.89,0],[.15,1.14,-.1],[.29,1.3,-.1],[.31,2,0],.088,.038,2,5],
 [[-.095,.833,.05],[-.14,1.1,.18],[-.38,1.34,.32],[-.44,2,.34],.069,.026,2,5]];
 function code([a,b,c,d,r,s,m,n]){
  let str='',v=a; n=Math.ceil(n*.72);
  const vec=p=>'vec3('+p.map(x=>x.toFixed(5))+')';
  for(let i=1;i<=n;i++){
   let t=i/n,u=1-t,w=a.map((x,j)=>x*u*u*u+3*b[j]*u*u*t+3*c[j]*u*t*t+d[j]*t*t*t);
   str+='hit(h,seg(q,'+vec(v)+','+vec(w)+','+(r+(s-r)*(i-1)/n).toFixed(5)+','+(r+(s-r)*t).toFixed(5)+'),'+m+'.);\n';v=w;
  }
  return str;
 }
 const frag=`#version 300 es
precision highp float;
uniform float clock;
out vec4 outColor;
#define PI 3.14159265
#define TAU 6.2831853
float S(float a,float b,float x){float v=clamp((x-a)/(b-a),0.,1.);return v*v*(3.-2.*v);}
#define sat(x) clamp(x,0.,1.)
float sq(float x){return x*x;}
float len2(vec2 p){return dot(p,p);}
float g(float x){return exp(-x*x);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 p){
vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){return .53*noise(p)+.26*noise(p*2.12)+.14*noise(p*4.22)+.07*noise(p*8.3);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-.25*h*h*k;}
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(.000001,length(p/r/r));}
float seg(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 v=b-a;float t=sat(dot(p-a,v)/dot(v,v));return length(p-a-t*v)-mix(ra,rb,t);}
void hit(inout vec2 h,float d,float m){if(d<h.x)h=vec2(d,m);}
float T=0.,pulse,kick,age,fall,water;
void setup(float t){
T=t;
float phase=fract((T+.18)/1.20);
pulse=g((phase-.155)*18.)+.54*g((phase-.286)*21.);
kick=g((phase-.197)*14.)+.32*g((phase-.31)*18.);
fall=fract(phase-.258)*1.20;
age=mod(fall-.46+1.2,1.2);
water=-1.202+.004*sin(T*3.);
}
vec3 localHeart(vec3 p){
vec3 q=p-vec3(.035*sin(T*2.1),1.109+.025*sin(T*2.1)+.018*pulse,0);
q.xz=rot(.18*sin(T*1.55)+.189*kick*S(.48,-.55,q.y))*q.xz;
q.xy=rot(.22-.039*sin(2.1*T)-.045*pulse)*q.xy;
float vent=S(.39,-.25,q.y);
q.xz*=1.+vent*(.211*kick-.043*pulse)-(1.-vent)*.099*pulse;
q.y+=.062*kick*vent;
return q;}
vec2 veins(vec3 q){
float y=q.y,x=q.x+.08;
float line=.17*sin(3.2*y+.14)+.06*sin(7.6*y)+.012*sin(31.*y)+.004*sin(59.*y);
float u=x-line;
float mainV=length(vec2(u,max(max(-.69-y,y-.255),0.)))-(.019+.016*y);
float b=abs(u);float a=y+.54*b+.24*b*b+.034*sin(14.*b+11.*y);
float branch=abs(fract(a*3.26+(u<0.?.2:.54))-.5)/5.46-.009+.017*b;
branch=max(max(branch,abs(a+.097)-.413),b-.445);
float sub=abs(fract((a+.48*b)*10.+sin(a*38.)*.15)-.5)/17.-.0015;
sub=max(max(sub,branch-.068),.058-b);
return vec2(sm(mainV,branch,.012),sub);}
vec2 heart(vec3 p){
vec3 q=localHeart(p);
vec3 a=q;a.x-=(.075-.145*q.y);
a.xz*=1.+.47*max(-q.y,0.);
float d=ell(a-vec3(0,-.082,0),vec3(.474,.714,.463));
vec3 b=q-vec3(-.227,.072,.023);b.xy=rot(-.29)*b.xy;
d=sm(d,ell(b,vec3(.36,.50,.42)),.148);
d+=.009*sin(19.*q.x+4.*sin(6.*q.y))*sin(9.*q.y+q.z*6.)+.005*sin(38.*q.z+q.x*8.)*sin(25.*q.y);
vec2 v=veins(q);float gate=S(.07,.29,q.z);
float raised=min(v.x,v.y);d+=gate*(.045*g((q.x-.17*sin(q.y*3.2)+.125)*12.)*S(-.658,-.22,q.y)-.013*S(.014,-.01,v.x)-.0028*S(.006,-.002,v.y));
vec2 h=vec2(d,(v.x<.002&&gate>.5)?3.:((v.y<-.0005&&gate>.5)?2.:1.));
vec3 e=q-vec3(-.335,.39,.196);e.xy=rot(.35)*e.xy;
float aur=ell(e,vec3(.287,.217,.241));
e=q-vec3(.34,.393,.176);e.xy=rot(-.41)*e.xy;
aur=min(aur,ell(e,vec3(.211,.231,.209)));
aur+=.014*sin(41.*q.y+9.*q.x)*sin(32.*q.x+q.z*14.)+.006*sin(69.*q.z);
hit(h,aur,2.);
if(q.y>.02){
//VESSELS
}
h.x*=.66;return h;}

void main(){
 setup(clock);
 vec3 p=vec3((gl_FragCoord.xy-vec2(50.,46.))/43.+vec2(0.,1.09),1.02);
 if(abs(p.x)>.95 || p.y<.12) discard;
 vec2 h;
 for(int i=0;i<60;i++){h=heart(p);if(h.x<.0025||p.z<-.8)break;p.z-=max(.001,h.x);}
 if(h.x>.008||p.z<-.8)discard;
 vec2 e=vec2(.012,0.);
 vec3 n=normalize(vec3(heart(p+e.xyy).x-heart(p-e.xyy).x,heart(p+e.yxy).x-heart(p-e.yxy).x,heart(p+e.yyx).x-heart(p-e.yyx).x));
 vec3 q=localHeart(p);
 float f=1.-clamp(n.z,0.,1.);
 float a=dot(n,normalize(vec3(-.54,.72,.48)));
 float hot=dot(n,normalize(vec3(-.48,.48,.79)));
 float edge=dot(n,normalize(vec3(.95,.3,-.1)));
 float fiber=sin(83.*(q.y+.58*abs(q.x)+.21*sin(3.*q.x)+.25*q.z)+1.2*sin(q.y*19.));
 float k=.36+.46*a+.056*fiber+.06*pulse-.18*step(2.5,h.y)+.1*(hash(gl_FragCoord.xy)-.5);
 vec3 col=vec3(37,12,40);
 if(k>.00)col=vec3(71,14,48);
 if(k>.22)col=vec3(116,17,53);
 if(k>.39)col=vec3(170,22,57);
 if(k>.53)col=vec3(213,33,57);
 if(k>.71)col=vec3(243,52,57);
 if(k>.83)col=vec3(255,95,67);
 if(hot>.94&&k>.48)col=vec3(255,149,98);
 if(hot>.98)col=vec3(255,218,164);
 if(edge>.64)col=vec3(165,56,91);
 if(edge>.82||f>.72)col=vec3(255,136,87);
 if(edge>.93||f>.90)col=vec3(255,220,137);
 if(f>.97)col=vec3(95,32,59);
 outColor=vec4(col/255.,1.);
}`.replace('//VESSELS',curves.map(code).join(''));
 const prog=gl.createProgram();
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s);
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 void main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}`);
 shader(gl.FRAGMENT_SHADER,frag);
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.clearColor(0,0,0,0);
 const loc=gl.getUniformLocation(prog,'clock'),memo=new Map();
 return t=>{
  // Quantise one heartbeat to 30 poses. Cache only frames rendered by this context.
  const j=Math.floor(t*25)%30;
  if(!memo.has(j)){
   gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(loc,j/25);gl.drawArrays(gl.TRIANGLES,0,3);
   const f=document.createElement('canvas');f.width=100;f.height=106;
   f.getContext('2d').drawImage(canvas,0,0);memo.set(j,f)
  }
  return memo.get(j);
 };
}
