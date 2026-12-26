#version 450 compatibility
uniform float time;
uniform float grid;
uniform float masks;
vec3 coverage=vec3(0.);
#define PI 3.14159265
#define TAU 6.2831853
#define S smoothstep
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
float T=0.,pulse,kick,age,fall,water;vec2 lens;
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
float liquidHeight(vec2 p){
float r=length(p);
float r0=r-age*1.82;
return water+.004*cos(8.*r-T*6.)*exp(-r*2.)+.027*S(.87,1.,r)
+.055*sin(27.*r0)*g(r0*3.)*exp(-age*1.8)
-.094*g(r*6.)*g((age-.064)*20.)
+.267*g(r*14.)*g((age-.216)*16.)
+.034*sin(26.*(r+.92*age))*g((r+age-1.52)*4.)*S(.98,.24,age);}
vec2 blood(vec3 p){
vec2 h=vec2(1.,4.);
float sway=.035*sin(T*2.1);
vec3 tip=vec3(.018+sway,.299+.025*sin(T*2.1)-.047*kick,.018);
float grow=S(.56,1.198,fall);
float s=fall/.46;
vec3 drop=vec3(.015+.035*sin((T-fall)*2.1)+.018*s,.193-.11*s-1.298*s*s+(.025*sin((T-fall)*2.1)-.012)*sq(1.-s),.018-.014*s);
if(fall<.49){
float stretch=.985+.97*g((s-.133)*10.)+.34*sin(18.*s)*exp(-1.88*s);
hit(h,ell(p-drop,vec3(.086/sqrt(stretch),.095*stretch,.086/sqrt(stretch))),4.);
if(fall<.112)h.x=sm(h.x,seg(p,tip+vec3(0,.047,0),drop,.036-.36*fall,.028-.36*fall),.027);
if(fall>.107)hit(h,length(p-drop-vec3(-.026,.128+.113*s,.03))-.018*S(.107,.147,fall)*S(.49,.46,fall),4.);
}
vec3 bead=tip-vec3(0,.104*grow-.012,0);
float radius=.021+.061*grow;
float beadD=ell(p-bead,vec3(radius,radius*(1.+.113*grow),radius));
beadD=sm(beadD,seg(p,tip+vec3(0,.086,0),bead,.048,.011+.018*grow),.038);
hit(h,beadD,4.);
if(p.y<-.48&&age<.52){
float r=length(p.xz);float a=atan(p.z,p.x);
float rim=.113+.68*age;
float e=sin(9.*a+.7)+.42*sin(5.*a-.5);
float ht=(.174+.069*e)*g((age-.113)*12.);
float y=p.y-water;
hit(h,max(abs(r-rim-.41*y)-.018-.016*S(.154,.0,y),max(y-ht,-y-.075))*.64,4.);
float n=11.;float sector=floor(a*n/TAU+.5);float theta=sector*TAU/n;
float seed=hash(vec2(sector,9.));
float elapsed=age-.049;
vec2 pos=vec2(cos(theta),sin(theta))*(.188+elapsed*(.67+seed*.98));
float height=.047+(2.38+seed*1.79)*elapsed-9.8*elapsed*elapsed;
vec3 b=p-vec3(pos.x,water+height,pos.y);
b.xz=rot(-theta)*b.xz;b.xy=rot(.62+elapsed*4.)*b.xy;
hit(h,ell(b,vec3(.012+.013*seed,.032+.022*seed,.015+.011*seed)),4.);
if(age>.186)hit(h,length(p-vec3(.012,water+.225+1.93*(age-.186)-9.6*sq(age-.186),.01))-.041,4.);
}
return h;}

float tor(vec2 p,float x,float y,float r){return length(p-vec2(x,y))-r;}
float widthFactor(float y){return 1.+.30*S(-1.872,-1.106,y);} 
float glassLocal(vec3 p){float l=length(p-vec3(0,-.786,0));return max(abs(l-1.102)-.041,p.y+.808);}
float glassDist(vec3 p){p.xz/=widthFactor(p.y);return glassLocal(p)*.77;}
vec2 vessel(vec3 p){
p.xz/=widthFactor(p.y);
float r=length(p.xz);vec2 k=vec2(r,p.y);float y=p.y;
float a=atan(p.z,p.x);
float l=length(k+vec2(0,.786));
float wall=l-1.145;
vec2 h=vec2(glassLocal(p),6.);
if(y<-1.225)hit(h,max(l-1.058,y-water),5.);
else hit(h,max(l-1.058,.73*(y-liquidHeight(p.xz))),5.);
float band=max(abs(wall)-.018,abs(y+.886)-.059);
band=min(band,tor(k,1.113,-.807,.046));
band=min(band,tor(k,1.142,-.839,.017));
band=min(band,tor(k,1.135,-.947,.021));
band=min(band,tor(k,1.127,-.987,.009));
float rep=fract(a*24./TAU+.5)-.5;
float stripe=abs(rep)*.2984;
band=min(band,tor(vec2(stripe,y),0.,-.891,.037)+max(0.,abs(wall-.022)-.007));
band=min(band,tor(vec2(wall-.018,y),.003,-.89,.013));
float relief=abs(y+.888)-.036*abs(cos(24.*a));
band=min(band,max(abs(wall-.021)-.008,abs(relief)-.006));
hit(h,band,7.);
float gem=length(vec3(wall-.054,stripe,y+.89))-.024;
hit(h,gem,8.);
float lower=max(abs(wall)-.026,y+1.681);
lower=min(lower,tor(k,.72,-1.679,.037));
lower=min(lower,tor(k,.772,-1.642,.014));
lower=min(lower,tor(k,.82,-1.586,.023));
lower=min(lower,tor(k,.522,-1.817,.037));
float petal=S(1.67,1.09,-y);
float fan=abs(fract(12.*a/TAU+.5)-.5)*2.;
float arc=(fan-.55*(1.-petal*petal)-.055*sin(13.*petal))*.222;
float spine=fan*.241-.012-.027*sq(1.-petal);
float tip=max(max(abs(wall-.012)-.024,min(abs(arc)-.017,spine)),y+1.11);
lower=min(lower,tip*.83);
float point=length(vec3(wall-.019,fan*.259,y+1.12))-.043;
lower=min(lower,point);
lower=min(lower,max(abs(wall-.009)-.011,abs(y+1.545+.115*cos(12.*a))*.6-.011));
hit(h,lower,7.);
hit(h,length(vec3(wall-.056,fan*.259,y+1.12))-.024,8.);
float foot=tor(k,.602,-2.276,.063);
foot=min(foot,tor(k,.658,-2.308,.02));
foot=min(foot,tor(k,.479,-2.219,.024));
foot=min(foot,tor(k,.246,-2.004,.064));
foot=min(foot,tor(k,.265,-1.963,.021));
foot=min(foot,max(r-(.154+5.5*sq(y+2.044)+.021*cos(36.*a)),abs(y+2.102)-.166)*.55);
foot=min(foot,max(r-.57,abs(y+2.293)-.044));
foot=min(foot,max(r-.239,abs(y+1.96)-.088));
hit(h,foot,7.);h.x*=.765;return h;}
vec2 chain(vec3 p,float scale){
p/=scale;
float i=floor(p.y/.16+.5);
p.y-=i*.16;
p.xz=rot(i*PI*.5+.55)*p.xz;
float d=length(vec2(length(vec2(p.x,max(0.,abs(p.y)-.048)))-.055,p.z))-.015;
return vec2(scale*d,7.);}
vec2 world(vec3 p){
if(abs(p.x)>1.74||abs(p.z)>1.74)return vec2(max(abs(p.x),abs(p.z))-1.61,0.);
vec2 h=vec2(.51,0.);
if(p.y>-.16){if(abs(p.x)<1.15&&abs(p.z)<.92){vec2 v=heart(p);hit(h,v.x,v.y);}
else h.x=.24;
if(p.y>1.46){
vec3 c=p-vec3(.044,1.82,-.04);
c.x=abs(c.x)-.493-.47*c.y;
vec2 ch=chain(c,.76);
hit(h,max(ch.x*.85,-c.y-.18),7.);
hit(h,length(vec2(length(vec2(c.x,c.y+.17))-.112,c.z))-.023,7.);hit(h,seg(c,vec3(.012,-.261,0),vec3(-.154,-.376,.078),.029,.058),7.);
}}
if(p.y<-.196){vec2 b=vessel(p);hit(h,b.x,b.y);}
else h.x=min(h.x,p.y+.36);
if(p.y<.53){vec2 bl=blood(p);hit(h,bl.x,bl.y);}
else h.x=min(h.x,p.y-.43);
return h;}
vec3 norm(vec3 p,float m){
vec2 e=vec2(.00085,-.00085);
vec3 a=e.xyy,b=e.yyx,c=e.yxy,d=e.xxx;
if(m==6.)return normalize(a*glassDist(p+a)+b*glassDist(p+b)+c*glassDist(p+c)+d*glassDist(p+d));
return normalize(a*world(p+a).x+b*world(p+b).x+c*world(p+c).x+d*world(p+d).x);}
vec3 brass=vec3(.97,.548,.19),cold=vec3(.328,.77,.875),warm=vec3(1.,.67,.393);
vec3 env(vec3 v,float blur){
float u=atan(v.z,-v.x),y=v.y;
vec3 light=vec3(.034,.052,.073)+cold*(.09+.29*max(y,0.));
light+=vec3(1.,.85,.67)*(2.+9.*g((y-.39)*4.))*g((u-2.55)/(.067+blur));
light+=cold*6.*g((u-.615)/(.10+blur))*S(.12,.17,y)*S(.93,.81,y);
light+=warm*4.*g((u+.38)/(.06+blur))*g((y+.075)*1.86);
light+=vec3(1.,.87,.66)*7.*g((y-.84)/(.037+blur))*S(.17,.32,sin(u*5.));
light+=vec3(.95,.2,.075)*4.*g((y+.41)/(.039+blur))*S(-.3,-.8,v.z);
light+=vec3(1.,.59,.24)*2.*g((y+.79)/(.03+blur))*S(.12,.65,sin(u*8.));
return light;}
vec3 spec(vec3 r,vec3 l,float power){return vec3(pow(max(dot(r,l),0.),power));}
vec3 shade(vec3 p,vec3 rd,vec3 n,float m){
float f=pow(1.-sat(dot(-rd,n)),4.);
vec3 a=normalize(vec3(1.2,1.38,.79)),b=normalize(vec3(-.97,.6,-.75)),c=normalize(vec3(.52,.24,-1.));
vec3 r=reflect(rd,n);float A=sat(dot(n,a)),B=sat(dot(n,b)),C=sat(dot(n,c));
vec2 uv=p.xy+p.z*vec2(.67,.41);
if(m==7.){
float grit=grid>1.5?.52:fb(uv*89.);
vec3 al=mix(vec3(.134,.074,.049),vec3(.93,.516,.241),S(.18,.78,grit));
float fres=.29+.36*f;
return al*(env(r,.051)*fres+warm*(A*.32+C*.27)+cold*B*.28+spec(r,a,46.)*3.7+spec(r,b,52.)*cold*5.)*mix(.44,.91,grit);}
if(m==8.)return vec3(.33,.008,.012)*(.43+1.7*A)+env(r,.03)*(.21+.58*f);
if(m==4.||m==5.){
vec3 gl=env(r,.011);
float glint=sq(sin(13.*p.x+4.*p.y+7.*p.z+T));
vec3 red=vec3(.63,.007,.009)*(.068+.56*B+.46*C+.17*A+.17*f);
if(m==5.){
float l=length(p.xz)/widthFactor(p.y);
float thickness=max(.02,-1.05-p.y);
float caust=pow(sat(-dot(rd,normalize(p-vec3(0,-.786,0)))),2.);
float depth=S(-1.17,-1.29,p.y);
float edge=S(.68,1.05,l);
red=vec3(.139,.002,.004)*(.267+.22*edge)*(.63+.3*A+.26*B);
red+=vec3(.168,.002,.003)*edge*edge*.27;
red=mix(red,vec3(.093,.0007,.003)*exp(-thickness*3.)+vec3(.047,.002,.002)*g((l-.824)*18.),depth);
red+=vec3(.92,.009,.005)*(.59*caust+.046)*g((p.x-.57)*6.)*depth;
red+=vec3(1.,.014,.006)*.48*g((p.x+.821)*7.)*depth;
red*=.37+.63*S(-1.67,-1.36,p.y);
gl*=.16+.28*B;
if(grid>1.5&&p.y>-1.283){
float edgeWave=abs(n.x*.77+n.z*.65);
red+=vec3(.253,.013,.041)*S(.085,.494,edgeWave)*S(1.24,.86,l);
red+=vec3(.17,.009,.005)*g((l-.918)*37.);
}
}
return red+gl*(.043+.39*f)+vec3(.84,.036,.017)*spec(r,c,62.)*(m==5.?.11:1.34)+spec(r,a,130.)*3.6+spec(r,b,95.)*cold*3.;}
vec3 q=localHeart(p);uv=q.xy+q.z*vec2(.83,.72);
float grain=grid>1.5?.51:fb(uv*57.);
float veins=fb(uv*10.+grain*.32);
float fiber=sin(144.*q.y+76.*q.x+23.*sin(5.*q.x+q.y)+grain*6.);
n=normalize(n+vec3(grain-.5,fiber*.2,veins-.5)*.177);
r=reflect(rd,n);
vec3 color=(m==1.?vec3(.44,.018,.021):(m==2.?vec3(.29,.026,.023):vec3(.114,.027,.055)));
color*=.34+veins+.23*grain+.073*fiber;
float capillary=abs(sin(54.*q.x+23.*q.y+13.*veins));
color*=.89+.11*S(.08,.29,capillary);
color+=vec3(.055,.002,.001)*S(-.38,.38,q.y);
float cavity=1.;
for(int i=1;i<=3;i++){float s=.036*i;cavity*=.58+.42*sat(heart(p+n*s).x*1.56/s);}
vec3 light=color*(.096+1.14*pow(sat((dot(n,a)+.36)/1.36),2.)+.47*B);
light+=vec3(1.1,.059,.018)*(C*1.79+.28*B+.125*f);
light+=env(r,.012)*(.036+.166*f)*(.38+grain)+spec(r,a,102.)*1.44+spec(r,a,12.)*.14+spec(r,b,78.)*1.41*cold+spec(r,c,22.)*warm;
light+=vec3(1.,.105,.037)*g((q.x-.427)*9.)*S(.26,.0,q.z)*.236;
if(grid>1.5&&m==3.)light*=vec3(.47,.68,1.3);return light*cavity;}

float line(float d,float w){return g(d/w);}
vec3 backdrop(vec3 ro,vec3 rd){
vec3 at=ro+rd*((-3.7-ro.z)/rd.z);
vec2 uv=at.xy-vec2(0,.59);
float x=abs(uv.x),y=uv.y;
float haze=fb(uv*.87-vec2(.064*T,.016*T));
float radial=length(uv);
float a=atan(uv.y,uv.x);
float shaft=fb(vec2(uv.x*1.16+y*.65+.017*T,.18*y+.048*T));
vec3 col=vec3(.007,.013,.024)+vec3(.031,.082,.091)*(.21+haze)*g(.19*x)*(.51+shaft*1.3);
float pillar=abs(fract((x-.6)/1.49)-.5);
float roof=y+sq(pillar)*5.;
float lit=S(.19,.30,pillar)*S(2.5,1.77,roof)*S(1.67,2.7,x);
col*=.3+.67*S(.12,.24,pillar)+.8*lit;
col+=vec3(.145,.283,.259)*lit*(.34+.54*haze)*S(-2.,2.,y);
col+=brass*.193*(line(pillar-.121,.014)+line(pillar-.171,.009))*(.2+haze);
col+=vec3(.095,.183,.191)*pow(shaft,3.)*S(-5.,1.3,y);
col*=.73+.27*S(-3.1,-.7,y);
vec3 gold=vec3(1.,.56,.199);
vec2 h=(ro+rd*((-1.66-ro.z)/rd.z)).xy-vec2(0,.817);
float ring=length(h);float an=atan(h.y,h.x);
float halo=.66*line(ring-1.123,.013)+.86*line(ring-1.192,.006)+.094*line(ring-1.27,.008);
halo+=.157*pow(abs(cos(78.*an)),14.)*S(1.135,1.149,ring)*S(1.21,1.17,ring);
halo+=.117*pow(abs(cos(48.*an)),16.)*S(1.23,1.26,ring)*S(1.58,1.29,ring);
halo+=.612*line(ring-1.195,.055)*pow(abs(cos(12.*an)),112.);
halo+=.44*line(ring-1.124,.075)*pow(abs(cos(6.*an)),40.);
if(grid>1.5){
halo+=1.17*line(ring-1.142,.015)+.36*line(ring-1.248,.012);
halo+=.93*line(ring-1.195,.123)*pow(abs(cos(12.*an)),81.);
halo+=.72*line(ring-1.212,.143)*pow(abs(cos(6.*an)),240.);
}
col+=gold*halo*(.42+.72*noise(vec2(6.*an,.06*T)));
col+=vec3(.24,.083,.022)*g((ring-.82)*1.85)*(.5+.4*sin(an*5.));
col+=vec3(.36,.13,.038)*g(ring*1.13);
col+=vec3(.37,.31,.19)*g(length(h-vec2(1.,.67))*.842)*(grid>1.5?.59:1.);
col*=.18+.82*S(-4.,-.79,y);col*=.42+.58*g(.2*x);
for(int i=0;i<12;i++){
float seed=hash(vec2(i,11));
vec2 pos=vec2(1.95+seed*4.52,-3.68+1.42*hash(vec2(i,10)));
pos.x*=i%2==0?-1.:1.;
vec2 d=uv-pos;float radius=.028+hash(vec2(i,4))*.061;
float flame=length(d*vec2(1.,.71));
float stick=S(radius+.029,radius-.035,abs(d.x))*S(-.024,-.102,d.y);
col=mix(col,vec3(.063,.043,.029)*g((d.y+.09)*3.1)+vec3(.012),stick*.7);
col+=brass*(.116*g((d.y+.112)*31.)+.072*g((d.y+.195)*24.))*stick;
col+=vec3(1.,.346,.063)*(2.2*S(radius+.023,radius-.012,flame)+.26*g(flame*4.4))*(.77+.25*sin(T*6.4+i));
}
float stain=fb(vec2(x*7.6+sin(y*2.)*.13,y*.92));
float arch=abs(1.1-length(vec2((pillar-.45)*3.1,max(0.,y-.55))));
col+=brass*.22*g(arch*28.)*S(.54,1.,y)*(.36+.6*stain);
col*=.73+.44*stain;
col+=vec3(.051,.088,.11)*.63*S(.4,.7,shaft)*S(-3.,2.5,y);
return col;}
vec3 ground(vec3 p,vec3 rd){
vec2 u=p.xz;
float r=length(u),a=atan(u.y,u.x);
float grit=fb(u*18.2);
float marble=fb(u*2.19+grit*.28);
float stripe=sin(44.*r+sin(12.*a)*.18);
float seam=line(r-1.65,.009)+line(r-1.73,.006)+line(r-2.86,.018)+line(r-2.98,.008);
seam+=line(r-1.69,.043)*pow(abs(cos(93.*a)),11.);
float sh=S(.537,.98,r);
vec3 col=vec3(.022,.041,.046)*(.28+.93*marble)*(.64+grit);
col+=brass*seam*(.21+.42*grit);
col+=vec3(.144,.079,.032)*g((marble-.69)*59.)*S(.39,.72,grit);
col+=cold*.073*g((u.x-2.28-.24*u.y+.55*grit)*1.6);
vec2 ca=u-vec2(-.62,.51);
float cr=length(ca*vec2(.86,1.1));
float flick=(.115*sin(21.*age+8.*a)+.079*sin(11.*age+1.))*exp(-age*3.2)*S(0.,.113,age)+.022*sin(T*3.4+5.*a);
float caustic=g((cr-.98+flick)*3.2)*(.3+.84*sq(cos(11.*a+2.*r)));
caustic+=1.6*g((cr-1.14+.08*sin(8.*a)+flick)*26.)+.47*g((cr-.79+.18*sin(11.*a)+flick)*18.);
col+=vec3( .467,.003,.001)*caustic*(.13+.91*grit);
col+=vec3(.22,.005,.001)*g((u.x+.47*u.y)*1.23)*g(u.y*.44)*grit;
col*=sh*(.47+.53*g(.24*r));
float panel=sq(sin(9.4*(u.x-.16*u.y)+.13*grit));
col+=vec3(.025,.031,.029)*panel*panel*g((u.y+2.09)*.82)*grit;
col+=brass*.084*sq(stripe)*g((r-.89)*7.)*grit;
return col;}
vec3 background(vec3 ro,vec3 rd){
if(rd.y<-.0001){
float f=(-2.336-ro.y)/rd.y;
vec3 at=ro+f*rd;
if(f>0.&&at.z>-3.62)return mix(ground(at,rd),backdrop(ro,rd),S(-1.38,-3.62,at.z));}
return backdrop(ro,rd);}
vec3 trace(vec3 ro,vec3 rd){
vec3 throughput=vec3(1),light=vec3(0);
bool inside=false;
for(int layer=0;layer<6;layer++){
vec3 p=ro;vec2 h=vec2(1.,0.);
for(int i=0;i<148;i++){
h=inside?vec2(-glassDist(p),6.):world(p);
if(h.x<.00055||p.z< -1.72||p.y< -2.336||abs(p.x)>3.12)break;
p+=rd*h.x*.937;}
if(h.x>.0006||h.y==0.||p.y< -2.336||p.z< -1.72){
light+=throughput*background(ro,rd);break;}
if(layer==0&&masks>.5){coverage=h.y<5.5?vec3(1,0,0):(h.y==6.?vec3(0,0,1):vec3(0,1,0));return vec3(0);}
vec3 n=norm(p,h.y);if(dot(n,rd)>0.)n=-n;
if(h.y!=6.){light+=throughput*shade(p,rd,n,h.y);break;}
vec3 bounce=reflect(rd,n);
vec3 next=refract(rd,n,inside?1.48:1./1.48);
float f=.064+.936*pow(1.-sat(-dot(n,rd)),5.);
if(inside)throughput*=exp(-length(p-ro)*vec3(.44,.16,.09));
if(dot(next,next)<.01){rd=bounce;ro=p+.002*n;continue;}
vec3 flash=env(bounce,.007);
if(!inside){
flash+=vec3(.69,.84,.92)*(.65+1.72*g((bounce.x-.45)*6.))*g((bounce.y+.47)*13.);
flash+=vec3(.61,.94,1.)*g((abs(bounce.x)-.54)*42.)*3.7;
flash+=vec3(1.,.87,.69)*g((abs(bounce.x)-.596)*83.)*1.6;
}
light+=throughput*f*flash;
throughput*=1.-f;rd=next;inside=!inside;ro=p-.0018*n;
}
return light;}
vec3 camera(vec2 uv){
float drift=(T-3.)*.061+radians(45.)*(T/(143./24.)-.5);
vec3 ro=vec3(10.*sin(drift),2.86+.14*sin(T*.72),10.*cos(drift));
vec3 fw=normalize(vec3(0.,.047,0.)-ro),right=normalize(cross(fw,vec3(0,1,0))),up=cross(right,fw);
vec3 rd=normalize(fw*(1.916+.014*T)+uv.x*right+uv.y*up);
vec3 shift=(grid>1.5?.026:.071)*(lens.x*right+lens.y*up);rd=normalize(rd*10.27-shift);ro+=shift;vec2 axis=vec2(sin(drift),cos(drift));vec3 front=ro+rd*((1.69-dot(ro.xz,axis))/dot(rd.xz,axis));
vec3 color;
if(abs(uv.x)<.364)color=trace(front,rd);
else color=background(ro,rd);
vec2 trim=(ro+rd*((1.95-ro.z)/rd.z)).xy;
float x=abs(trim.x);
float q=x-.37*max(0.,trim.y-1.);
float boundary=3.51+.063*sin(1.14*trim.y);
float border=S(boundary-.064,boundary+.05,q);
float shade=.013+.006*sin(q*71.);
vec3 filig=vec3(shade*.41,shade*.71,shade);
filig+=vec3(.159,.084,.034)*(.58*g((q-boundary-.101)*48.)+.32*g((q-boundary-.157)*31.))*(.84+.52*sin(6.9*trim.y));
filig+=vec3(.093,.043,.014)*pow(abs(sin(trim.y*9.2)),7.)*g((q-boundary-.146)*9.9);
color=mix(color,filig,.91*border);
return color;}
vec3 atmosphere(vec2 uv){
vec3 sum=vec3(0.);
for(int k=0;k<4;k++){
float j=float(k);
vec2 pos=uv*(7.+3.*j)+vec2((T-3.)*(.77-.53*j)+.08*sin(T*1.45+j),T*(.22+.07*j));
vec2 cell=floor(pos);
vec2 cent=vec2(.14+.72*hash(cell+vec2(57.,j)),.13+.73*hash(cell+vec2(16.,j)));
float seed=hash(cell+86.*j);
float r=length(fract(pos)-cent);
float mote=g(r/(.012+.033*seed))*.49+.091*g(r/.104);
sum+=vec3(.93,.55,.21)*mote*S(.808,.989,seed)*sq(sin(seed*36.+1.61*T));
}
return sum;}
vec3 film(vec3 c){return sat((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14));}
#define SAMPLES 32
void main(){
vec3 col=vec3(0.);
vec2 uv=(gl_FragCoord.xy*grid-vec2(480.,270.))/540.;
for(int i=0;i<SAMPLES;i++){
float n=float(i)+.5;
vec2 jit=vec2(fract(n*.75487766),fract(n*.5698403))-.5;
lens=sqrt(n/float(SAMPLES))*vec2(cos(n*2.39996),sin(n*2.39996));setup(time+.014*(n/float(SAMPLES)-.5));coverage=vec3(0.);vec3 sampleColor=camera(uv+jit*grid/540.);col+=masks>.5?coverage:sampleColor;}
col/=float(SAMPLES);if(masks>.5){gl_FragColor=vec4(col,1.);return;}col+=atmosphere(uv)*(grid>1.5?1.32:.81);
col*=1.16*g(1.31*length(uv));
col=pow(film(col),vec3(.4545));
if(grid<1.5)col+=(hash(gl_FragCoord.xy+time)-.5)*.023;
gl_FragColor=vec4(col,1);}










