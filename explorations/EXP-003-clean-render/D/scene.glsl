#version 430
out vec4 frag;
uniform float ss,frame;
#define V vec3
#define P vec2
#define PI 3.14159265
float t,u,ph,beat,zoom,ang;
float sat(float a){return clamp(a,0.,1.);}
float sq(float x){return x*x;}
float bell(float x){return exp(-x*x);}
float line(float d,float w){return bell(d/w);}
float hash(P p){
 V q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(P p){P a=floor(p),h=fract(p);h=h*h*(3.-2.*h);
return mix(mix(hash(a),hash(a+P(1,0)),h.x),mix(hash(a+P(0,1)),hash(a+1.),h.x),h.y);}
float fb(P p){return noise(p)*.5+.28*noise(p*2.1)+.15*noise(p*4.5)+.07*noise(p*9.);}
V amber=V(1.,.65,.32);
V scene(P p){
 float x=p.x,y=p.y;
 float X=x-480.-(u-.5)*165.-22.+(y-200.)*(480.-x)*.00024;
 float col=mod(X+53.,106.)-53.;
 float tower=abs(col);
 float sky=fb(P((X+y*.39)*.019,y*.004));
 float arch=length(P(col,(min(y,100.)-100.)*.588))-41.;
 float haze=(.33+sky*sky*1.30)*sat(1.32-abs(X)/587.)*(.5+.5*line(y-138.,150.));
 V c=mix(V(.045,.066,.08),V(.24,.49,.56)*haze,(1.-smoothstep(30.,47.,tower))*(1.-.82*line(col,max(1.,25.-.24*y))*(1.-smoothstep(76.,134.,y))));
 c+=amber*(.153*line(arch,2.8)+.093*line(tower-38.,2.)+.05*line(tower-45.,1.5));
 float floorY=375.+.00027*sq(x-480.);
 c=mix(c,V(.035,.052,.065),smoothstep(212.,415.,y));
 if(y>340.){
 P a=P(x-480.,y-494.-15.*u)/(1.+.05*u);
 P b=P(a.x,a.y/.418);float r=length(b),k=atan(b.y,b.x);
 float v=fb((b+P(0,23))*0.052);
 float l=fb(b*.015+v*.45);
 float f=fb(P(r*.47,k*12.));
 V stone=V(.04,.066,.079)+V(.14,.24,.284)*line(a.x+185.,115.)*line(a.y+43.,90.)*(.14+l);
 stone+=V(.19,.13,.095)*smoothstep(.55,.79,v)*f;
 float ring=r+19.*sin(k*6.+u*1.8)+30.*(l-.5);
 stone+=V(.51,.011,.028)*line(a.x-35.,139.)*(line(ring-136.,14.)+.61*line(ring-121.,70.))*(.26+v)*(.5+f);
 stone+=V(.21,.103,.069)*line(r,183.)*(v+f*.39);
 stone*=1.-.8*line(length(P(a.x,a.y*1.7)),74.);
 stone+=amber*(.58*line(r-157.,1.28)+.48*line(r-164.,1.17)+.34*line(r-160.,4.)*pow(abs(cos(k*128.)),5.)+.63*line(r-278.,1.68)+.4*line(r-289.,1.6))*(.45+v);
 c=mix(c,stone,smoothstep(-34.,45.,y-floorY));
 }
 P h=p-P(452.+58.*u,165.-5.*u);
 float r=length(h),k=atan(h.y,h.x),d=r-101.-5.*u;
 float mist=fb(p*.015+P(0.,t*.06));
 c*=1.-.68*line(r,120.);
 c+=V(1.,.68,.397)*line(r,121.)*(.491+.42*mist);
 c+=V(.211,.212,.185)*line(length(h+P(116.,53.)),146.)*(.65+mist*.56);
 c+=V(.124,.129,.119)*line(length(h+P(185.,81.)),188.);
 c+=V(1.,.82,.52)*(.22*line(d-3.,1.23)+.22*line(d+3.,1.37)+.088*line(d,7.)+.14*line(d,17.)*pow(abs(cos(k*42.+t*.2)),7.)+.33*line(d,6.)*pow(abs(cos(k*6.+t*.013)),144.));
 float fore=abs(x-480.)-mix(275.+151.*u,435.-143.*u,step(480.,x))-.00048*sq(min(y-485.,0.));
 c=mix(c,V(.039,.048,.057)+V(.114,.079,.052)*line(fore,13.)*(.37+noise(P(fore*.07,y*.028)))+V(.045,.033,.02)*line(fore-32.,5.),smoothstep(-13.,9.,fore));
 for(int i=0;i<11;i++){
 float n=float(i);
 float bx=float[11](204,245,625,640,694,800,814,847,797,-42,-62)[i];
 float by=float[11](358,420,311,309,306,302,300,301,366,361,365)[i];
 P g=p-P(bx+174.*u,by+31.*u+sin(n*12.+5.*t));
 float w=3.7+hash(P(n,10.))*2.8;
 c+=V(.97,.59,.21)*(.93*line(length(g*P(1.,.69)),w*.78)+.22*line(length(g),w*2.3)+.19*line(length(g),w*5.7))*(.83+.12*sin(n+t*9.));
 }
 for(int j=0;j<3;j++){
 float z=float(j);P cell=(p+P(u*(z*95.-84.),t*(8.+z*4.)))/(64.+z*22.);
 P l=floor(cell);float seed=hash(l+z);
 P q=fract(cell)-.16-.68*P(hash(l+21.+z),hash(l+30.-z));
 float dr=length(q)*67.;
 c+=amber*(.76*line(dr,.97+.67*z)+.24*line(dr,4.))*pow(seed,3.)*(.68+.31*cos(t*3.+seed*31.+l.x));
 }
 return c;
}

float merge(float a,float b,float w){return min(a,b)-.25*w*sq(max(0.,1.-abs(a-b)/w));}
float oval(V p,V c,V s){return (length((p-c)/s)-1.)*min(min(s.x,s.y),s.z);}
float tube(V p,V a,V b,float radius){
 V v=b-a,q=p-a;return length(q-v*sat(dot(q,v)/dot(v,v)))-radius;
}
float archTube(V p,V center,V size,float radius,float lean){
 V a=p-center;
 a.y+=a.x*lean;
 float k=clamp(atan(-a.y/size.y,a.x/size.x),.03,3.11);
 return length(a-V(size.x*cos(k),-size.y*sin(k),size.z*sin(k)))-radius;
}
P field(V p){
 V a=p;a.x-=.155*a.y;a.x*=1.+.18*smoothstep(22.,66.,a.y);
 a.x+=1.1*sin(.125*a.y+.06*a.z);
 float d=oval(a,V(-5.,3.,0.),V(53.,66.,47.));
 d=merge(d,oval(a,V(-10,50,2),V(25,38,27)),11.);
 d=merge(d,oval(a,V(-18,-17,10),V(40,46,42)),8.);
 d=merge(d,oval(a,V(19,7,-6),V(31,48,42)),6.);
 d=merge(d,oval(a,V(-18,-43,-11),V(36,34,35)),5.);
 float groove=p.y-(1.-.63*p.x+5.*sin(.074*p.x));
 d+=2.3*line(groove,3.)*smoothstep(10.,31.,p.z);
 float vessel=tube(p,V(-47,-58,-8),V(-54,-108,-13),8.);
 vessel=merge(vessel,tube(p,V(-54,-108,-13),V(-66,-195,-17),8.),3.);
 vessel=merge(vessel,tube(p,V(7,-87,-10),V(-14,-206,-23),5.6),3.);
 vessel=min(vessel,tube(p,V(25,-93,-7),V(49,-129,-14),6.3));
 vessel=merge(vessel,tube(p,V(49,-129,-14),V(69,-188,-17),5.6),4.);
 float aorta=archTube(p,V(14,-64,9),V(32,23,9),14.,.35);
 aorta=merge(aorta,oval(p,V(-17,-51,13),V(16,25,17)),4.);
 aorta=merge(aorta,tube(p,V(46,-74,9),V(39,-43,-1),12.),6.);
 float pa=archTube(p,V(34,-33,29),V(25,16,11),11.7,.32);
 pa=merge(pa,tube(p,V(59,-41,29),V(49,-31,25),8.),5.);
 pa=merge(pa,tube(p,V(10,-26,26),V(-1,-8,32),11.),7.);
 V e=p;
 e.y-=.18*e.x;
 float atrium=oval(e,V(-29,-37,38),V(28.,19.,20.));
 atrium+=.86*sin(.52*e.x-.29*e.y+.14*e.z)+.67*sin(e.y*.46+e.z*.18);
 float rightA=oval(e,V(44,-31,22),V(22.,22.,23.));
 rightA+=.75*sin(e.x*.61-.22*e.y)+.8*cos(.42*e.y+.14*e.z);
 d=merge(d,min(atrium,rightA),2.5);
 d=merge(d,aorta,3.);
 float id=1.;
 if(vessel<d)id=p.x< -29.?2.:1.;
 d=merge(d,vessel,3.);
 if(pa<d)id=2.;
 d=merge(d,pa,1.7);
 return P(d,id);
}
float skin(V p){
 return noise(p.xy*.071+p.z*.039)*.96+noise(p.xy*.197+p.z*.14)*.42+.17*noise(p.xy*.45+p.z*.28);
}
float vein(V p){
 float x=p.x,y=p.y;
 float mainpath=abs(y-(1.-.63*x+5.*sin(.074*x)+sin(x*.35)))*.83;
 float limb=abs(x+23.-.4*(y-24.)+sin(y*.24)*1.4);
 float branch=abs(x-3.-.54*y-3.*sin(y*.13));
 float thread=min(max(limb,y<13.?9.:0.)*.99,max(branch,y<5.?9.:0.)*1.2);
 thread=min(thread,abs(y-23.-.91*(x+22.)-sin(x*.3)*1.3)+max(0.,-22.-x));
 thread=min(thread,abs(y+5.+.26*x+sin(x*.24))+max(0.,x+8.));
 thread=min(thread,abs(x-32.+.22*y+2.1*sin(y*.3))+max(0.,-y-11.));
 thread=min(thread,abs(y-36.+.54*(x-16.)+2.*sin(x*.19))+max(0.,14.-x));
 return min(mainpath-3.09,thread-1.3)+max(0.,12.-p.z)+max(0.,y-59.)+max(0.,-y-24.);
}
float detail(V p){
 float v=vein(p);
 return field(p).x+skin(p)-.9*clamp(1.3-v,0.,4.1);
}
V meat(V p,float id){
 float e=.46;
 V h=V(e,0,0);
 V n=normalize(V(detail(p+h)-detail(p-h),detail(p+h.yxy)-detail(p-h.yxy),detail(p+h.zyx)-detail(p-h.zyx)));
 V view=V(-sin(ang),0,cos(ang));
 V light=normalize(V(-.71,-.78,.47));
 float fres=pow(1.-sat(dot(n,view)),2.);
 float v=vein(p);
 float pattern=fb(p.xy*.119+p.z*.05);
 float fiber=fb(P(p.x*.058,(p.y+.24*p.x+2.3*sin(p.x*.065))*.45)+pattern);
 V albedo=id>1.5?V(.35,.066,.133):V(.478,.065,.091);
 albedo=mix(albedo,V(.272,.043,.112),.93*(1.-smoothstep(-1.,1.,v)));
 albedo*=.46+.75*pattern+.29*fiber;
 float ao=.44+.56*sat((field(p+n*9.).x)/8.);
 V col=albedo*(.62+.74*sat(dot(n,light))+.14*fres)*ao+V(.013,.012,.014);
 col+=V(1.,.39,.22)*sat(-n.x)*.16;
 col+=V(.69,.15,.086)*sat(n.x)*.10;
 V r=reflect(-view,n);
 float gloss=pow(sat(dot(r,light)),22.)+.79*pow(sat(dot(r,normalize(V(.66,-.63,.31)))),39.);
 float stripe=line(r.x+.81,.14)*line(r.y+.46,.31)*smoothstep(-.5,.1,r.z);
 float sheen=.54*stripe+.62*gloss+.41*pow(sat(dot(r,normalize(V(-.44,-.67,.47)))),44.)+.34*line(r.y+.9,.062)*line(r.x,.6)+.26*line(r.x-.94,.075)*line(r.y,.35);
 col+=(V(1.,.93,.99)*sheen*(.33+fiber)+V(1.,.63,.37)*fres*.37)*ao;
 col+=V(.21,.186,.199)*line(r.y+.32,.10)*line(r.x+.29,.44)*sat(r.z*2.)*ao;
 return col;
}
V heart(P p,V col){
 if(abs(p.x)>99.||p.y>101.)return col;
 for(int i=-1;i<=1;i+=2){
 float j=float(i);
 P q=P(j*p.x-47.,p.y+59.);
 float l=dot(q,P(.42,-.9075));
 float f=dot(q,P(.9075,.42));
 if(l> -6.){
 float section=mod(l,14.)-7.;
 float d=abs(length(P(f,section*.35))-2.32);
 float d2=abs(length(P(f*.47,mod(l-7.,14.)-7.))-.56);
 float high=sin(f*1.2+section*.66)*.5+.5;
 col=mix(col,V(.084,.043,.017)+amber*high*.62,1.-smoothstep(.36,1.14,min(d,d2)));
 }}
 V dir=V(-sin(ang),0.,cos(ang));
 V o=V(p.x*cos(ang),p.y,p.x*sin(ang));
 float depth=72.;
 for(int i=0;i<68;i++){
 V q=o+depth*dir;
 P d=field(q);
 if(d.x<1.85){
 float surface=detail(q);
 if(surface<.22)return meat(q,d.y);
 depth-=min(1.83,surface*.67);
 }else depth-=.77*d.x;
 if(depth< -65.)break;
 }
 return col;
}

V gold(P p,float k,float ridge,float fac){
 float g=noise(p*1.11);
 float l=noise(p*.32);
 float rough=fb(p*.73+g);
 float kn=k+g*.036;
 float env=.33+.24*sin(11.*kn+ridge*.13)+.19*cos(kn*19.+2.);
 env+=.69*line(kn+.35,.09)+.49*line(kn-.29,.054)+.66*line(kn-.75,.16);
 float spec=abs(sin(1.55*ridge+g*1.7));
 float tone=fac*(.28+max(0.,env)*(.23+.69*spec))*(.26+l*.61+rough*.83)*(g*.96+.56);
 V col=V(.093,.055,.026)+V(.501,.347,.182)*tone;
 col+=V(.46,.49,.42)*max(0.,tone-1.)*.64;
 return col;
}
V jewel(P p){
 float r=length(p);
 float a=atan(p.y,p.x);
 float facet=cos(7.*a);
 V c=V(.52,.043,.086)*(.84+.3*facet+.23*sin(p.x*6.));
 c+=V(.63,.32,.26)*line(r-.82,.18);
 c+=V(1.,.94,.81)*line(length(p+P(.28,.39)),.34);
 c+=V(.57,.22,.092)*line(length(p-P(.38,.41)),.23);
 return c;
}
V droplet(V c,P p,P size){
 P q=p/size;
 float d=dot(q,q);
 if(d>1.)return c;
 V n=V(q,sqrt(abs(1.-d)));
 V h=reflect(V(0,0,-1),n);
 V col=V(.28,.008,.024)+V(.32,.039,.052)*(.43+.35*h.x+.24*q.y);
 col+=V(.95,.94,1.)*(.9*line(h.x+.79,.154)*line(h.y+.22,.48)*sat(h.z*5.)+.73*line(h.x-.85,.16)*line(h.y+.3,.65)*sat(h.z*4.)+.66*line(length(q+P(.34,.51)),.174));
 col+=V(.9,.55,.39)*(.59*line(d-1.,.19)+.33*line(q.y-.72,.15));
 return col;
}
V blood(V c,P p){
 float dt=ph-14.12;
 if(dt< -12.)dt+=28.8;
 float r=length(p*P(1.,3.06));
 float a=atan(p.y*3.06,p.x);
 float ring=r-7.-dt*5.36;
 if(r<97.){
 c=V(.215,.015,.03)+V(.143,.016,.027)*pow(r/99.,2.)+V(.21,.054,.039)*line(r-94.,4.)*line(a+1.1,.8);
 c+=V(.22,.18,.17)*line(r-86.,2.)*line(a+2.1,.27)+V(.15,.023,.018)*line(r-93.,2.2)*line(a+1.14,.82);
 if(dt>0.){
 float fade=(1.-smoothstep(8.,13.,dt));
 float wave=sin(ring*.29)*line(ring,26.)*fade;
 c+=V(.162,.041,.041)*wave;
 c+=V(.59,.17,.13)*fade*(line(ring,3.)+.5*line(ring-18.,3.))*(.56+.35*sin(a*4.));
 c+=V(.82,.96,1.)*fade*line(ring-16.,5.)*line(a+2.86,.38);
 c*=1.-.54*line(r,19.)*fade;
 }
 }
 if(dt>0.&&dt<12.){
 float lift=max(0.,sin(PI*sat(dt/6.)));
 for(int j=0;j<10;j++){
 float i=float(j);float th=i*.62832+u;
 float radius=13.+2.03*dt;
 P center=P(cos(th),sin(th)*.34)*radius;
 float h=(20.+11.*hash(P(i,3.)))*lift;
 float s=sat(-p.y/(h+.01));
 P q=p-center*P(.64+.68*s,1.);
 float w=(5.6+3.*hash(P(i,5.)))*(1.-.49*s)*sqrt(lift);q.x+=1.7*sin(5.*s+i);
 if(abs(q.x)<w&&abs(q.y+h*.52)<h*.57-sq(q.x/w)*1.7){
 float x=q.x/w;
 c=V(.565,.088,.098)*(.74+.23*x)+V(.87,.77,.71)*(.64*line(x+.59,.22)+.27*line(x-.92,.21)+.28*line(q.y+h,1.8));
 }
 float time=dt-.24*mod(i,3.);
 P pos=P(cos(th)*(13.+time*4.4),sin(th)*radius*.5-(8.8+hash(P(i,5.))*8.)*time+1.49*sq(time));
 if(time>0.&&time<8.)c=droplet(c,p-pos,P(2.48,2.32));
 }
 float b=max(0.,sin(PI*sat((dt-4.)/7.)));
 if(b>0.){
 c=droplet(c,p+P(0.,10.*b),P(4.*b,13.*b));
 c=droplet(c,p+P(0.,27.*b),P(3.8,3.6));
 }
 }
 return c;
}
V goblet(P p,V c){
 float x=p.x,y=p.y;
 if(abs(x)>126.||y< -54.||y>170.)return c;
 float foot=length(P(x,(y-132.)*2.06));
 float fa=atan(x,(y-132.)*2.06);
 if(foot<64.){
 float f=sin(59.*fa+.09*foot)+.44*cos(119.*fa);
 float ledge=1.2*line(foot-61.,.9)+1.42*line(foot-51.,2.)+.86*line(foot-56.,.63)+.68*line(foot-46.,1.);
 float g=.6+ledge+.18*f;
 if(foot<44.)g=1.2+.42*f;
 g+=.48*line(foot-47.,2.);
 c=gold(p,fa,foot+f,g)*1.07+V(.076,.061,.051);
 c*=1.-.65*line(foot-58.,1.);
 }
 if(y>89.&&y<=146.){
 float dy=(y-108.)/38.;
 float radius=15.+32.*sq(dy);
 float k=asin(clamp(x/radius,-1.,1.));
 float flute=cos(k*29.+.9*sin(y*.29));
 if(abs(x)<radius&&y<127.+19.*cos(k)){
 c=gold(p,k,y+.7*flute,.93+.42*flute+.52*line(y-121.-5.*cos(k),1.6));
 c*=.36+.76*smoothstep(114.,137.,y);
 c+=V(.092,.093,.061)*smoothstep(116.,135.,y);
 }
 }
 float nx=clamp(x/115.,-1.,1.);
 float z=sqrt(1.-nx*nx);
 float top=37.2*z;
 float bottom=114.*z;
 float a=asin(nx);
 float rim=length(P(x,y*3.09));
 float k=atan(x,y*3.09);
 float shift=.099+.38*u;
 if(y<0.&&rim<115.&&rim>96.){
 c=gold(p,k,rim,1.12+.69*line(rim-111.,1.1));
 c+=V(.64,.36,.16)*line(rim-113.,1.25);
 }
 if(abs(x)<112.&&y> -top+8.2&&y<top+13.){
 V glass=mix(c,V(.18,.32,.36),.28);
 glass+=V(.84,.57,.38)*(.51*line(y+top-13.,1.8)+.26*line(y+top-8.,3.1));
 float sx=x*(1.+y*.00066);
 glass+=V(.82,.93,1.)*(.61*line(sx+88.,4.)+.62*line(sx+39.-u*12.,2.)+.50*line(sx-18.-u*5.,2.4)+.78*line(sx-42.-u*21.,6.)+.45*line(sx-49.-u*21.,2.1)+.71*line(sx+63.+u*8.,6.)*line(y,7.));
 glass+=V(.67,.95,1.)*.65*line(abs(sx)-96.-4.*z,1.85);
 glass+=V(.46,.24,.16)*line(abs(sx)-103.,4.);
 float blob=abs(mod(a+shift+.34,.51)-.255)*94.;
 if(blob<3.2&&y> -top+23.+sq(blob)*.28)glass=gold(p,a,blob,1.21);
 c=glass;
 }
 c=blood(c,p-P(0.,29.6));
 if(y>top+9.&&y<=bottom+2.&&abs(nx)<1.){
 float dy=(y-top-9.)/max(.01,bottom-top-9.);
 float q=x/sqrt(max(.001,1.-sq(y/117.)));
 float bend=sin(q*.027);
 V glass=V(.268,.055,.081)*(.71+.25*noise(p*.084));
 glass+=V(.1,.081,.065)*line(dy-.48,.18);
 glass+=V(.43,.27,.16)*(.34*line(dy-.35,.04)+.38*line(dy-.69,.09)*line(q,38.));
 glass+=V(.63,.79,.88)*(.68*line(abs(q)-80.,6.)+.41*line(abs(q)-86.,3.)+.96*line(abs(q)-108.,5.)+.18*line(abs(q)-97.,4.));
 glass+=V(.26,.26,.27)*line(dy-.6,.038);
 glass+=V(.54,.36,.25)*line(dy-.26,.031)*line(q-4.,13.);
 c=glass;
 float az=asin(clamp(q/115.,-1.,1.));
 float petal=mod(az+shift+.287,.56)-.28;
 float dist=petal*105.;
 float rad=max(0.,sin(PI*sat((dy-.17)*1.22)));
 float leaf=abs(dist)-14.*pow(rad,2.1)-2.7*sin(PI*6.*dy);
 float sub=abs(abs(dist)-25.)-9.*line(dy-.91,.11);
 float ed=min(abs(leaf),min(abs(dist),abs(sub)));
 if((ed<2.95&&dy>.28&&(abs(sub)>ed||dy>.76))||y>bottom-5.){
 c=gold(p,az,ed+dy*10.,.61+.72*line(ed-1.,.55));
 c*=.75+.18*sin(dist*.95);
 }
 float gem=length(P(dist,(dy-.288)*59.));
 if(gem<5.)c=gold(p,az,gem,1.3);
 if(gem<3.)c=jewel(P(dist,(dy-.288)*59.)/3.);
 }
 float ry=y-top;
 
 
 if(abs(x)<115.&&ry> -2.7&&ry<20.4&&y> -1.){
 float stripe=1.12*line(ry-.1,2.)+.63*line(ry-5.,.73)+.5*line(ry-16.,.7)+.82*line(ry-19.,1.);
 c=gold(p,a,ry,.80+stripe);
 c+=V(.82,.57,.28)*line(ry+.62,.65)*(.26+line(a+.3,.28));
 c*=1.-.44*line(ry-2.7,1.);
 float engrave=sin(a*90.+sin(ry*.51));
 c+=amber*.15*line(ry-10.,4.)*engrave;
 }
 float a2=asin(clamp(x/115.7,-1.,1.));
 float dx=(mod(a2+shift+.14,.28)-.14)*115.;
 P j=P(dx,y-37.2*cos(a2)-11.);
 if(abs(x)<116.&&length(j)<4.6){
 c=gold(p,a2,length(j),1.19);
 if(length(j)<3.22)c=jewel(j/3.22);
 }
 return c;
}

void main(){
 P p=gl_FragCoord.xy/ss;
 t=frame/24.;u=frame/143.;ph=mod(frame+3.,28.8)-3.;
 beat=bell((ph+.42)/1.29)+.4*bell((ph-3.94)/1.11);
 zoom=1.+u*.047;
 ang=(.5-u)*.39+.044*sin(t*1.85)+.041*beat;
 V col=scene(p);
 P q=p-P(481.+3.7*sin(t*2.22)-2.*beat,158.6-4.3*u+2.3*cos(t*2.48)+1.4*bell((ph-1.7)/1.21));
 q.x+=1.9*beat-1.8;
 q/=zoom*P(1.+beat*.069,1.+beat*.018);
 col=heart(q,col);
 col=goblet((p-P(480.,352.+6.*u))/zoom,col);

 float clock=mod(frame+9.,28.8)-9.;
 if(clock<14.47){
 float dropx=481.6+2.5*sin((frame-clock)*.106)+.24*clock;
 dropx=mix(481.+3.7*sin(t*2.22)-3.9*beat+1.1,dropx,smoothstep(2.,6.,clock));
 float tip=158.6-4.3*u+2.3*cos(t*2.48)+1.4*bell((ph-1.7)/1.21)+87.*zoom*(1.+.018*beat);
 float grow=smoothstep(-9.,-.5,clock);
 float fall=max(clock-4.,0.);
 float s=smoothstep(3.,4.05,clock)*(1.-smoothstep(5.,5.98,clock));
 float width=mix(2.5,7.1,grow)-1.6*s+1.2*step(5.98,clock);
 float h=mix(3.,9.,grow)+7.*s+sin(fall*1.74)*.62;
 float dh=tip+mix(-3.,5.75,grow)+s*3.;
 dh=mix(dh,259.+3.28*fall+.91*fall*fall+u*5.,smoothstep(3.,5.7,clock));
 if(clock<5.6&&grow>.05)col=droplet(col,p-P(dropx,tip-.75),P(2.+grow,3.8));
 if(clock>5.6) col=droplet(col,p-P(dropx-2.,dh-13.-fall*1.05),P(1.3,2.26));
 if(p.y<386.+7.*u) col=droplet(col,p-P(dropx,dh),P(width,h));
 }
 
 col*=1.-.38*smoothstep(.53,1.29,length((p-P(480.,270.))/P(530.,486.)));
 frag=vec4(col+(hash(p+frame*.94)-.5)*.039,1.);
}
