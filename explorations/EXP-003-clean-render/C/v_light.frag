
vec3 vigil(vec3 col,vec3 ro,vec3 d){
 // Monumental gilt pillars and tapers at the edge of the altar
 for(int passID=0;passID<6;passID++){
  int i=passID%3;
  float side=i==1?1.:-1.;
  float z=-2.1;
  vec3 w=ro+d*((z-ro.z)/d.z);
  float x=w.x*side-5.2;
  float y=w.y;
  float edge=.46+.14*S(.7,.68,y)+.2*S(.45,.34,y);
  float rib=.38*g((y-.69)*21.)+.69*g((y-.88)*28.)+.45*g((y-.59)*15.);
  float shape=abs(x)-edge-rib*.11;
  float q=cos(41.*x);
  vec3 colu=vec3(.008,.009,.014)*(.4+.5*q);
  colu+=gold*(rib+.05*pow(.5+.5*q,5.))*S(.53,-.5,x)*.25;
  colu+=ice*g((shape+.054)*39.)*.037;
  if(passID<3){col=mix(col,colu,S(.035,-.035,shape)*S(-.02,.12,y));continue;}
  for(int j=0;j<3;j++){
   float f=float(j);
   vec3 o=vec3(side*(3.94-.44*f),0.,-1.19+f*.48);
   if(i==2)o=vec3(-3.56-.36*f,0.,1.85+.43*f);
   if(i==1)o.z-=.41*f;
   vec3 axis=normalize(vec3(ro.x-o.x,0.,ro.z-o.z));
   vec3 pos=ro+d*(dot(o-ro,axis)/dot(d,axis))-o;
   vec3 p=vec3(dot(pos,vec3(axis.z,0.,-axis.x)),pos.y,0.);
   if(abs(p.x)>.89)continue;
   float k=.57+.42*sin(f*7.7+.2*side);
   float h=1.83-.309*f+.18*side+.12*sin(side*7.+2.*f);
   float t=p.y-.036*g(p.y*11.)*sq(4.5*p.x);
   float x=p.x*side;
   float a=abs(x);
   float b=.015+.009*f;
   float metalBase=.067+.068*g((t-.18)*13.)+.122*S(.12,.085,t);
   metalBase+=.027*g((t-.42)*16.)+.154*S(.49,.585,t)*S(.65,.618,t);
   float n=sin(121.*x);
   float u=sat(.5+1.85*x);
   float spec=.61*g((u-.225)*9.)+.72*g((u-.87)*21.)+.086*(.8+n);
   vec3 brass=gold*vec3(.91,.84,.69)*(.018+.11*spec+.35*g((t-.607)*63.)+.18*g((t-.12)*51.));
   brass+=vec3(.175,.184,.26)*g((x+metalBase)*49.);
   col*=1.-.79*g(a*2.75)*g(t*8.);
   col+=gold*.091*g((a+.03)*5.2)*g((t+.33)*1.8);
   col=mix(col,brass,S(metalBase+b,metalBase-b,a)*S(-b,b,t)*S(.64+b,.64-b,t));
   float top=h+.048*noise(vec2(f*33.,x*17.));
   float width=.097+.023*noise(vec2(t*3.,f*31.));
   vec3 wax=vec3(.22,.107,.054)*(.23+.35*S(.0,-.09,x)+.037*n);
   wax+=vec3(1.,.37,.09)*1.44*exp(-max(.0,h-t)*9.)*(1.-sat(a*5.));
   wax+=vec3(.7,.42,.34)*.16*g((x+.048)*130.)*S(1.,1.26,t);
   col=mix(col,wax,S(width+b,width-b,a)*S(.60,.66,t)*S(top+b,top-b,t));
   float dy=t-h-.158;
   float sway=sin(5.*time+33.*k)+.44*sin(time*17.+side*37.);
   float dx=x+sway*(.013+.122*dy);
   float flame=length(vec2(dx,dy*.35))+.124*dy;
   float r=length(vec2(x,dy*.74));
   vec3 fire=vec3(1.,.40,.058)*(4.*S(.054+b,.055-b,flame)+.54*g(r*6.)+.13*g(r*2.8))*(.72+.06*sway);
   col+=fire+vec3(2.,1.8,.99)*g(flame*29.);
  }
 }
 return col;
}
vec3 motes(vec3 col,vec3 ro,vec3 d){
 for(int i=0;i<6;i++){
  float j=float(i);
  float z=3.4-.93*j;
  vec3 layer=ro+d*((z-ro.z)/d.z);
  vec2 q=layer.xy;
  q.y-=time*(.086+.028*j);
  q.x+=.057*sin(j*27.+time*1.33+q.y);
  q+=j*16.1;
  float k=hash(floor(q));
  vec2 center=.035+.93*vec2(k,hash(floor(q)+.17));
  float r=length(fract(q)-center);
  float focus=abs(z);
  float size=.004+.004*focus;
  float val=pow(sat(.5+.5*sin(k*530.+time*1.56)),3.)*S(.4,.95,k);
  col+=gold*val*(2.5*g(r/size)+.16*g(r/.037))/(1.+focus*focus*.43);
 }
 return col;
}
vec3 shafts(vec3 col,vec3 ro,vec3 d){
 vec2 p=(ro+d*((-2.7-ro.z)/d.z)).xy;
 float a=-p.x+1.04*p.y+.12*sin(.42*time);
 float l=.036*g((a-1.21)*1.21)+.022*g((a-.22)*3.1)+.028*g((a-1.91)*4.1);
 float f=noise(vec2(a*4.,.075*time));
 return col+ice*l*(.4+1.12*f)*S(-1.,3.,p.y);
}
