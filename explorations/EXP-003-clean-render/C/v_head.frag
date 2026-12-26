#version 430
in vec2 uv;
out vec4 color;
uniform float clock;
float time;
#define PI 3.14159265
#define TAU 6.2831853
#define sat(x) clamp(x,0.,1.)
float S(float a,float b,float t){float v=sat((t-a)/(b-a));return v*v*(3.-2.*v);}
float sq(float a){return a*a;}
float g(float x){return exp(-x*x);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return .52*noise(p)+.26*noise(p*2.1)+.14*noise(p*4.4)+.08*noise(p*9.);}
const vec3 gold=vec3(1.,.51,.18),ice=vec3(.34,.79,1.),red=vec3(1,.016,.006);
vec3 key=normalize(vec3(.65,.8,.37));
vec3 studio(vec3 r){
 float a=atan(r.x,r.z);
 float h=r.y;
 float w=cos(a*5.+1.);
 return ice*(.04+.13*pow(sat(-r.z),4.)+2.*g((h-.36)*38.)*S(.25,.6,w)
 +3.*g((w+.62)*10.)*S(-.35,.3,h))+
 gold*(.035+8.*pow(sat(dot(key,r)),32.)+3.*g((a+1.55)*9.)+2.*g((h+.3)*30.))
 +red*.35*pow(sat(-h),3.);
}
vec3 metal(vec3 n,vec3 d,float ao,float patina){
 float fr=pow(1.-abs(dot(n,d)),4.);
 vec3 base=mix(vec3(.6,.281,.096),vec3(.97,.845,.62),fr);
 return ao*(base*(.047+.18*max(dot(n,key),0.)+studio(reflect(d,n))*1.21))*(.3+patina);
}
vec2 roundWall(vec3 o,vec3 d,float rad){
 float a=dot(d.xz,d.xz),b=dot(o.xz,d.xz);
 vec3 p=o+d*((-b+sqrt(max(0.,b*b-a*(dot(o.xz,o.xz)-rad*rad))))/max(a,.001));
 return vec2(rad*atan(p.x,-p.z),p.y);
}
vec3 nave(vec3 ro,vec3 d){
 vec2 q=roundWall(ro,d,8.);
 q.y-=2.;
 float id=floor(q.x/3.8+.5);
 vec2 p=vec2(q.x-id*3.8,q.y);
 float a=abs(p.x);
 float arch=length(vec2(a+.88,max(0.,p.y-.6)))-2.37;
 float lead=abs(sin(p.x*6.))+S(1.8,2.7,p.y);
 float tracery=abs(length(vec2(a-.63,p.y-1.1))-.54);
 float lit=S(.0,.36,lead)*S(.0,.22,tracery)*S(.05,-.34,arch);
 vec3 bg=ice*vec3(.32,.67,.77)*(.023+lit*(.23+fb(q*3.)))*S(-2.,1.8,p.y);
 bg+=ice*.095*g((arch-.35)*5.)+gold*.05*g((arch-.5)*8.);
 bg+=ice*.08*g((q.x+2.2)*.52)*S(-3.,2.,q.y);
 for(int i=0;i<4;i++){
  float f=float(i);
  vec2 k=roundWall(ro,d,4.75+f*1.01);
  float j=floor(k.x/.58);
  vec2 h=vec2(fract(k.x/.58)*.58-.29,k.y);
  float r=hash(vec2(j,f));
  h.y-=.22+2.55*r*r;
  h.x+=.073*(hash(vec2(f,j+43.))-.5);
  float l=length(h*vec2(1.,.81));
  float b=.05+f*.014;
  bg+=gold*vec3(.74,.36,.14)*(S(b+.034,b-.02,l)+.21*g(l*5.))*(.2+.8*r+r*.09*sin(6.*time+43.*r));
 }
 return .28*bg+vec3(.003,.005,.007);
}
vec3 floorLight(vec3 p,vec3 d){
 vec2 q=p.xz;
 float r=length(q),a=atan(q.y,q.x);
 float f=fb(q*4.);
 float veins=g((f-.54)*40.);
 float ring=min(abs(r-1.85),min(abs(r-1.96),abs(r-2.55)));
 float etch=g(ring*90.)+.65*g((r-2.27-.2*cos(a*22.))*120.);
 vec3 c=mix(vec3(.01,.014,.022),ice*.076,f*f+.12*veins);
 c+=etch*gold*(.24+2.*pow(f,5.));
 float t=1.2*r-1.5;
 float pulse=g((mod(time+.76,1.5)-.24)*5.);
 float k=r+.15*f+.025*sin(32.*a+time)+pulse*.095;
 float caust=g((k-1.81-.13*sin(7.*a))*13.)+.6*g((k-2.14)*22.)+pow(sat(sin(22.*a+2.*sin(7.*a)+f)),5.);
 c+=red*(.112+caust*.72)*(1.+.64*pulse)*g((t-.6)*.87)*(.5+.4*cos(a*2.-1.));
 c+=ice*.12*g((q.x-2.6-f)*1.9)*S(-3.,0.,-q.y);
 return c*(.31+f)*S(.93,1.48,r)+red*.045*g((r-1.)*5.);
}
float smin(float a,float b,float k){float h=sat(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1.-h);}
float ell(vec3 p,vec3 s){return (length(p/s)-1.)*min(s.x,min(s.y,s.z));}
float rod(vec3 p,vec3 a,vec3 b,float r,float t){
 vec3 v=b-a;float h=sat(dot(p-a,v)/dot(v,v));return length(p-a-h*v)-mix(r,t,h);
}
float phase,beat,systole,fallY,dropH,dropR,age;
vec3 center;
vec3 local(vec3 p){
 p-=center;
 p.xy=rot(-.28+.06*beat)*p.xy;
 p.xz=rot(.29+.055*sin(time*2.))*p.xz;
 return p;
}
float heart(vec3 p){
 vec3 q=p;
 q.xz*=1.+.215*beat*S(.41,-.34,p.y);
 q.y*=1.-.073*beat;
 float radius=.625+.23*clamp(q.y,-.83,.34);
 float m=ell(q-vec3(.035,-.09,0),vec3(radius,.82,.51+.15*clamp(q.y,-.8,.4)));
 m=smin(m,ell(q-vec3(-.32,.065,.135),vec3(.354,.528,.386)*(1.-.164*systole)),.093);
 m=smin(m,ell(q-vec3(.41,.30,-.07),vec3(.336,.369,.41)*(1.-.171*systole)),.088);
 m=smin(m,ell(q-vec3(-.416,.45,-.125),vec3(.324,.275,.338)*(1.-.189*systole)),.064);
 vec3 v=p-vec3(-.055,.48,.123);
 float a=length(vec2(length(v.xy)-.292,v.z))-.146-.021*systole;
 m=smin(m,max(a,-v.y-.054),.044);
 m=smin(m,rod(p,vec3(-.075,.23,.31),vec3(.20,.565,.315),.164,.124),.089);
 m=smin(m,rod(p,vec3(.2,.565,.315),vec3(.595,.704,.011),.124,.097),.045);
 m=smin(m,rod(p,vec3(-.51,.35,.075),vec3(-.62,.88,-.045),.166,.101),.048);
 for(int i=-1;i<2;i++){
  float k=float(i);
  m=smin(m,rod(p,vec3(-.06+.158*k,.688,.124),vec3(.072+.254*k,1.077-.068*k,.042),.076,.049),.045);
 }
 vec3 u=normalize(vec3(.395,.139,-.304));
 vec3 w=normalize(vec3(-.11,.53,-.12));
 m=max(m,-rod(p,vec3(.595,.704,.011)+u*.19,vec3(.595,.704,.011)-u*.079,.066,.053));
 m=max(m,-rod(p,vec3(-.62,.88,-.045)+w*.14,vec3(-.62,.88,-.045)-w*.062,.079,.061));
 return m;
}
float mesh(vec3 p){
 float f=heart(local(p));
 float a=ell(p-vec3(.16,fallY,.04),vec3(dropR,dropH,dropR));
 float thread=rod(p,vec3(.16,2.432,.04),vec3(.16,fallY+.063,.04),.064,.039);
 if(fallY>2.147)f=smin(f,thread*(1.)+S(2.252,2.147,fallY)*.07,.042);
 return smin(f,a,.066);
}
vec3 normal(vec3 p){
 vec2 e=vec2(.001,0);
 return normalize(vec3(mesh(p+e.xyy)-mesh(p-e.xyy),mesh(p+e.yxy)-mesh(p-e.yxy),mesh(p+e.yyx)-mesh(p-e.yyx)));
}
float vessels(vec2 p){
 float u=p.x-.14*sin(4.*p.y+.6)-.048*sin(10.*p.y)-.029*sin(16.*p.y+.4);
 float d=abs(u);
 float h=p.y-.32+.13*p.x+.06*cos(6.*p.x);
 d=min(d,abs(h));
 vec2 b=vec2(abs(u),p.y+.58*abs(u)+.047*sin(15.*p.x)+.01*sin(16.*p.y+15.*p.x));
 d=min(d,abs(fract(b.y*4.1+.54)-.5)*.42+.009+.019*b.x);
 return d;
}
float relief(vec2 p){
 float v=vessels(p);
 return .034*g(33.*v)+.002*fb(p*65.)+.001*sin(155.*(p.x+.29*p.y)+6.*noise(p*10.));
}
vec3 wet(vec3 n,vec3 d,vec3 pigment,float gloss){
 vec3 r=reflect(d,n);
 float fr=1.-abs(dot(n,d));
 return pigment+studio(r)*(.062+.62*pow(fr,4.))*gloss+gold*5.*pow(sat(dot(key,r)),105.)*gloss;
}
vec3 muscle(vec3 p,vec3 d){
 vec3 n=normal(p);
 vec3 q=local(p);
 vec2 uv=q.xy+q.z*vec2(.16,.04);
 float v=vessels(uv);
 float veins=abs(sin(21.*uv.x+6.*noise(uv*6.)+10.*uv.y))*.046;
 float secondary=abs(sin(57.*uv.y+11.*fb(uv*15.)+.6))*.041;
 float mask=S(.6,.25,q.y)*S(.03,.22,q.z);
 vec2 e=vec2(.002,0);
 vec2 gr=vec2(relief(uv+e)-relief(uv-e),relief(uv+e.yx)-relief(uv-e.yx))/.004;
 n=normalize(n-vec3(gr,.0)*(.19+.75*mask));
 float m=fb(uv*16.);
 float ao=sat(mesh(p+.125*n)*8.);
 float diff=sat(.46+.63*dot(n,key));
 vec3 dye=mix(vec3(.058,.001,.006),vec3(.385,.009,.007),m)*(.065+diff*diff)*(.5+ao*.5);
 dye=mix(dye,vec3(.067,.004,.018),mask*g(v*33.)*.93);
 dye=mix(dye,vec3(.021,.004,.024),mask*(g(veins*137.)*.53+g(secondary*177.)*.21));
 dye+=red*(.07+.2*beat)*pow(1.-abs(dot(n,d)),2.);
 vec3 side=normalize(vec3(-.98,.64,-.67));
 dye+=ice*pow(sat(dot(side,n)),4.)*.62;
 dye+=red*pow(sat(dot(-side,n)),11.)*.28;
 dye+=red*beat*g(length(q-vec3(-.073,-.164,.414))*3.1)*.46;
 dye*=.35+.65*ao;
 return wet(n,d,dye,ao*(.18+.67*m));
}
