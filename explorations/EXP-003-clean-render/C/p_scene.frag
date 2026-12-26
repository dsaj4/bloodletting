
vec3 eye;
float region=0.;
float halo(vec3 p){
 p-=vec3(0.,3.39,-.64);
 float r=length(p.xy);
 float a=atan(p.y,p.x)+time*.042;
 float tor=length(vec2(r-1.155,p.z))-.024;
 float rim=length(vec2(r-1.077,p.z))-.008;
 float crest=length(vec2(r-1.277-.097*cos(a*18.),p.z))-.009;
 float f=fract(a*36./TAU+.5)-.5;
 float k=abs(f)*.20;
 float prong=rod(vec3(k,r,p.z),vec3(0,1.128,0),vec3(0,1.45+.104*cos(a*18.)+.123*S(-1.,.15,p.y),0),.021,.001);
 float j=abs(fract(a*18./TAU+.5)-.5)*.44;
 float gem=abs(j)+abs(r-1.154)*.46+abs(p.z)*.85-.055;
 return min(min(tor,rim),min(crest,min(prong,gem*.68)));
}
float cable(vec3 p){
 vec3 a=vec3(abs(p.x),p.y,p.z);
 float k=.37+.215*(p.y-3.54);
 vec2 b=vec2(a.x-k,p.z+.094);
 float f=length(b)-.031;
 f=min(f,length(vec2(length(b)-.038,mod(p.y,.129)-.0645))-.013);
 f=min(f,length(vec2(p.x+.135,p.z-.051))-.025);
 return max(f,3.59-p.y);
}
float collars(vec3 p){
 vec3 q=local(p);
 vec3 u=normalize(vec3(.395,.139,-.304));
 vec3 w=normalize(vec3(-.11,.53,-.12));
 vec3 b=q-vec3(.595,.704,.011);
 vec3 c=q-vec3(-.62,.88,-.045);
 float f=length(vec2(length(b-u*dot(b,u))-.096,dot(b,u)+.013))-.017;
 f=min(f,length(vec2(length(b-u*dot(b,u))-.106,dot(b,u)+.062))-.011);
 f=min(f,length(vec2(length(c-w*dot(c,w))-.103,dot(c,w)+.025))-.018);
 f=min(f,length(vec2(length(c-w*dot(c,w))-.112,dot(c,w)+.088))-.013);
 return f;
}
float display(vec3 p){
 float d=min(cable(p),collars(p));
 if(abs(p.z+.64)<.18)d=min(d,halo(p));
 else d=min(d,abs(p.z+.64)-.08);
 return d;
}
vec3 displayN(vec3 p){
 vec2 e=vec2(.001,0.);
 return normalize(vec3(display(p+e.xyy)-display(p-e.xyy),display(p+e.yxy)-display(p-e.yxy),display(p+e.yyx)-display(p-e.yyx)));
}
// Inverse-map radial dimensions into the original lathe profile.
// Base, including every foot, remains undeformed through y=.36.
float scaleAt(float y){return 1.+.30*S(.36,1.19,y);}
float filigree(vec3 p){
 p.xz/=scaleAt(p.y);
 float r=length(p.xz);
 float a=atan(p.z,p.x);
 float y=p.y;
 float k=fract(a*16./TAU+.5)-.5;
 float s=abs(k)*.555;
 float q=cos(a*32.);
 float l=length(vec2(r-1.413,y-1.217))-.037;
 l=min(l,length(vec2(r-1.415,y-1.142))-.019);
 l=min(l,length(vec2(r-1.414-.011*sin(a*80.),y-1.193+.019*sin(a*80.)))-.015);
 l=min(l,length(vec2(r-1.407,y-1.079+.058*cos(16.*a)))-.014);
 l=min(l,length(vec3(r-1.417,y-1.053,s))-.048);
 l=min(l,(abs(r-1.445)*.78+s+abs(y-1.114)*.53-.081)*.65);
 float base=length(vec2(r-1.245,y-.102))-.091;
 base=min(base,length(vec2(r-1.366,y-.197))-.057);
 base=min(base,length(vec2(r-1.398,y-.275))-.025);
 base=min(base,length(vec2(r-1.401,y-.322))-.009);
 float flute=length(vec2(r-1.411,y-.404-.106*cos(16.*a)))-.019;
 float curve=.6-.195*cos(16.*a);
 float brocade=length(vec2(r-1.41,y-curve))-.011;
 float lozenge=abs(s-.273)+.66*abs(y-.714)+abs(r-1.425)-.049;
 flute=min(flute,min(brocade,lozenge*.65));
 base=min(base,flute);
 base=min(base,.61*(abs(r-1.411)+abs(y-.429)*.46+s-.112));
 base=min(base,length(vec3(r-1.454,y-.418,s))-.064);
 float leg=abs(fract(a*4./TAU+.5)-.5)*2.21;
 base=min(base,rod(vec3(r,y,leg),vec3(1.418,.37,0),vec3(1.433,1.141,0),.051,.021));
 base=min(base,rod(vec3(r,y,leg),vec3(1.509,.074,0),vec3(1.435,.323,0),.079,.045));
 return min(base,l);
}
float glass(vec3 p){
 p.xz/=scaleAt(p.y);
 float r=length(p.xz);
 vec2 b=abs(vec2(r-1.319,p.y-.716))-vec2(.047,.566);
 float wall=length(max(b,0.))+min(max(b.x,b.y),0.)-.035;
 float base=max(r-1.326,abs(p.y-.193)-.079);
 float lip=length(vec2(r-1.324,p.y-1.303))-.069;
 return smin(min(wall,base),lip,.017);
}
vec3 shellNormal(vec3 p,bool m){
 vec2 e=vec2(.001,0.);
 if(m)return normalize(vec3(filigree(p+e.xyy)-filigree(p-e.xyy),filigree(p+e.yxy)-filigree(p-e.yxy),filigree(p+e.yyx)-filigree(p-e.yyx)));
 return normalize(vec3(glass(p+e.xyy)-glass(p-e.xyy),glass(p+e.yxy)-glass(p-e.yxy),glass(p+e.yyx)-glass(p-e.yyx)));
}
float level=.916;
float wave(vec2 q){
 vec2 b=q-vec2(.16,.04);
 float r=length(b);
 float a=atan(b.y,b.x);
 float edge=.033*exp(39.*min(0.,length(q)-1.235*scaleAt(level)));
 float t=age;
 float asy=sin(3.1*floor((time+.78)/1.5)+.8);
 float front=r-1.91*t;
 float ripple=.084*sin(29.*front-.42)*g((front+.13)*4.8)*exp(-1.58*t);
 float crater=-.162*g((t-.052)*18.)*g(r*6.);
 float crown=(.266+.076*sin(7.*a+.3+asy)+.036*sin(11.*a+asy))*g((r-.094-.92*t)*16.)*g((t-.128)*13.);
 float jet=(.39+.056*asy)*g((t-.257)*12.)*g(r*12.);
 return level+edge+ripple+crater+crown+jet;
}
float fluid(vec3 p){
 float boundary=1.239*scaleAt(p.y);
 float r=length(p.xz);
 if(p.y>level+.42 || r>1.65)return max(r-boundary,p.y-level-.394);
 return max(r-boundary,(p.y-wave(p.xz))*.37);
}
vec3 serum(vec3 p,vec3 d){
 vec2 e=vec2(.001,0),q=p.xz;
 vec3 n=normalize(vec3(wave(q-e)-wave(q+e),.002,wave(q-e.yx)-wave(q+e.yx)));
 float r=length(q);
 if(r>1.235*scaleAt(p.y)&&p.y<wave(q)-.002){
  n=normalize(vec3(q.x,0,q.y));
  float a=atan(q.x,q.y);
  float path=abs(dot(n,d));
  vec3 body=red*(.028+.59*exp(-path*3.)+.47*g((p.y-.885)*16.)+.21*g((p.y-.345)*14.));
  body*=.56+.36*sq(cos(11.*a+2.*p.y))+.16*noise(vec2(a*27.,p.y*3.));
  return body+red*pow(sat(cos(a*7.+p.y*1.57)),13.)*.27;
 }
 vec3 rfl=reflect(d,n);
 vec3 c=red*(.035+.064*sat(dot(n,key))+.038*g(r*2.));
 float fres=.04+.76*pow(1.-sat(dot(n,-d)),4.);
 vec3 env=studio(rfl)*vec3(.55,.32,.33);
 env+=vec3(1.,.58,.36)*(.44+.42*cos(q.x*6.))*g((q.y+.21)*7.);
 if(rfl.y<.28)env*=vec3(.61,.12,.06);
 float rack=dot(rfl,key);
 env+=ice*(g((rfl.x+.17)*18.)*.32+.075)*S(.15,.45,rfl.y);
 env+=gold*(.61*g((rfl.z+.68)*21.)+2.*pow(sat(rack),27.));
 float line=S(.016,.13,abs(n.x)+abs(n.z));
 c+=fres*env+red*.081*g((r-1.182*scaleAt(level))*20.);
 c+=line*(red*(.096+.19*S(.0,1.,n.x))+vec3(.59,.52,.43)*.42*pow(sat(-rfl.z),16.));
 return c;
}
float balls(vec3 ro,vec3 d,out vec3 n){
 float hit=30.;
 if(age>.54)return hit;
 for(int i=0;i<14;i++){
  float f=float(i);
  float u=hash(vec2(f,7.));
  float t=age-.033-u*.061;
  if(t<.0)continue;
  float a=TAU*f/14.+.11+floor((time+.78)/1.5)*1.8;
  float h=t*(2.35+u*2.-9.25*t);
  if(h<0.)continue;
  vec2 q=vec2(.16,.04)+vec2(cos(a),sin(a))*(.112+t*(1.34+.5*sin(f*75.)));
  vec3 p=ro-vec3(q.x,level+h,q.y);
  float rad=.014+.031*hash(vec2(4.,f));
  float b=dot(p,d);
  float disc=b*b-dot(p,p)+sq(rad);
  if(disc>0.&&-b-sqrt(disc)<hit&&-b-sqrt(disc)>.001){
   hit=-b-sqrt(disc);
   n=normalize(p+d*hit);
  }
 }
 return hit;
}

vec3 roomBase(vec3 o,vec3 d){
 vec3 bg=nave(o,d);
 if(d.y>=-.001||o.y<0.)return bg;
 vec3 p=o-d*o.y/d.y;
 return mix(floorLight(p,d),bg,S(2.5,5.95,length(p.xz)));
}
vec3 room(vec3 o,vec3 d){
 vec3 col=roomBase(o,d);
 return vigil(col,o,d);
}
vec3 cup(vec3 o,vec3 d){
 vec3 origin=o,dir=d;
 vec3 c=vec3(0.),through=vec3(1.);
 bool inside=false;
 for(int j=0;j<7;j++){
  vec3 n;
  float hit=balls(o,d,n);
  float t=0.;
  int mat=0;
  vec3 p;
  for(int i=0;i<228;i++){
   p=o+d*t;
   if(p.y<0.||p.y>1.61||length(p.xz)>2.19)break;
   float m=filigree(p);
   float b=abs(glass(p));
   float f=fluid(p);
   float k=min(m,min(b,f));
   if(t>=hit){
    mat=4;break;
   }
   if(k<.00082){
    mat=k==m?1:k==f?3:2;break;
   }
   t+=.69*k;
  }
  if(mat==0)break;
  if(mat==1){
   region=2.;
   n=shellNormal(p,true);
   vec3 a=metal(n,d,.81,.21+.66*noise(vec2(atan(p.z,p.x)*120.,p.y*98.)));
   if(p.y>.364&&p.y<.48&&length(p.xz)/scaleAt(p.y)>1.481)a=wet(n,d,red*.29,.83);
   if(p.y>1.02&&p.y<1.19&&length(p.xz)/scaleAt(p.y)>1.485)a=wet(n,d,red*.23,.81);
   return c+through*a;
  }
  if(mat==3){region=3.;return c+through*serum(p,d);}
  if(mat==4)region=4.;
  if(mat==4)return c+through*wet(n,d,red*(.75+1.3*pow(abs(dot(n,key)),2.)),1.4);
  region=5.;
  n=shellNormal(p,false)*(inside?-1.:1.);
  float a=atan(p.z,p.x);
  n=normalize(n+vec3(-n.z,0,n.x)*(.038*sin(32.*a)+.011*sin(64.*a)));
  vec3 r=reflect(d,n);
  vec3 tr=refract(d,n,inside?1.49:1./1.49);
  float fr=.066+.934*pow(1.-sat(-dot(d,n)),5.);
  if(inside)through*=exp(-vec3(.86,.36,.32)*t);
  if(dot(tr,tr)<.5){
   d=r;
  }else{
   float u=abs(dot(n,d));
   vec3 strip=vec3(.63,.92,1.)*(g((r.x+.76)*16.)+g((r.x-.562)*34.)+.46*g((r.x+.625)*70.));
   float line=g((r.y+.33)*67.)*S(.32,.7,r.x);
   vec3 reflected=studio(r)*.73+strip*(2.1+1.5*sin(p.y*3.2+a))+line*gold*1.8;
   c+=through*fr*(reflected+vec3(.03,.085,.13));
   through*=1.-fr;
   inside=!inside;
   d=tr;
  }
  o=p+.004*d;
 }
 return c+through*(inside||length(o-origin)>.01?roomBase(o,d):room(eye,dir));
}
float entry(vec3 ro,vec3 d,float radius){
 float a=dot(d.xz,d.xz),b=dot(ro.xz,d.xz);
 float disc=b*b-a*(dot(ro.xz,ro.xz)-radius*radius);
 return disc<0.?100.:(-b-sqrt(disc))/a;
}
vec3 trace(vec3 ro,vec3 d){
 float t=entry(ro,d,1.99);
 vec3 p=ro+d*t;
 if(t<50.&&p.y>.8){
  for(int i=0;i<114;i++){
   p=ro+d*t;
   if(length(p.xz)>2.05||p.y<.78)break;
   float b=display(p);
   float h=mesh(p);
   float k=min(b,h);
   if(k<.0011){
    if(b<h){
     region=2.;
     vec3 n=displayN(p);
     return metal(n,d,.78,.63)+gold*.026;
    }
    if(p.y<2.307){
     region=4.;
     vec3 n=normal(p);
     return wet(n,d,red*(.255+1.54*g((dot(n,key)+.41)*4.)),1.88);
    }
    region=1.;return muscle(p,d);
   }
   t+=k*.76;
  }
 }
 float k=entry(ro,d,2.16);
 if(d.y<-.01)k=max(k,(1.59-ro.y)/d.y);
 vec3 q=ro+d*k;
 if(k<50.&&length(q.xz)<2.18&&q.y>.0&&q.y<1.605)return cup(q,d);
 return room(ro,d);
}
void main(){
 // Ordered subframe exposure for fast-moving fluid and muscle.
 float j=mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),4.);
 time=clock+(j-1.5)*.0035;
 phase=mod(time+.22,1.5);
 beat=.98*g((phase-.238)*11.)+.54*g((phase-.41)*17.)+.83*g((phase-.999)*11.)+.46*g((phase-1.17)*17.);
 systole=g((phase-.135)*13.)+.51*g((phase-.326)*14.)+.81*g((phase-.899)*12.)+.48*g((phase-1.09)*14.);
 center=vec3(-.079,3.226+.043*beat,.0);
 float f=sat((phase-.36)/.632);
 float load=S(.01,.36,phase);
 fallY=2.389-.108*load-1.443*f*f;
 dropH=.031+load*(.084+.108*g((f-.162)*9.)+.034*sin(18.*f));
 dropR=(.028+.087*load)*sqrt(.107/dropH);
 age=mod(phase-.961,1.5);
 if(phase>=.972){fallY=2.422;dropH=.047;dropR=.032;}
 vec3 ro=vec3(-1.85+3.70*(.63*time/6.+.37*S(0.,6.,time)),5.32+.44*S(0.,6.,time),9.45);
 float orbit=radians(45.)*clamp(time*24./143.,0.,1.);
 ro.xz=rot(-orbit)*ro.xz;
 vec3 w=normalize(vec3(.0,2.062,0.)-ro);
 vec3 u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
 vec2 q=(uv-.5)*vec2(1.777778,1.);
 vec3 d=normalize(w*1.871+q.x*u+q.y*v);
 eye=ro;
 vec3 col=trace(ro,d);
 vec3 atmosphericO=ro,atmosphericD=d;
 atmosphericO.xz=rot(.32*orbit)*ro.xz;
 atmosphericD.xz=rot(.32*orbit)*d.xz;
 
 col=motes(shafts(col,atmosphericO,atmosphericD),atmosphericO,atmosphericD);
 color=vec4(max(col,0.),region);
}
