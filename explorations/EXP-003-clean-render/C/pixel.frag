#version 430
in vec2 uv;
out vec4 color;
uniform sampler2D plate;
uniform float frame;
float glint(vec2 p,vec2 center,float size){
 vec2 q=abs(floor(p)-floor(center));
 if(min(q.x,q.y)<.5&&max(q.x,q.y)<=size)return max(q.x,q.y)<1.?2.:1.;
 return 0.;
}
float shine(vec2 pix){
 float hit=0.;
 float u=frame/144.;
 float orbit=radians(45.)*frame/143.;
 vec3 ro=vec3(-1.85+3.7*(.63*u+.37*smoothstep(.0,1.,u)),5.32+.44*smoothstep(.0,1.,u),9.45);
 ro.xz=mat2(cos(orbit),-sin(orbit),sin(orbit),cos(orbit))*ro.xz;
 vec3 w=normalize(vec3(0,2.062,0)-ro);
 vec3 x=normalize(cross(w,vec3(0,1,0))),y=cross(x,w);
 for(int j=0;j<10;j++){
  float f=float(j);
  float a=.36+f*2.39996;
  vec3 p=j<5?vec3(1.842*cos(a),1.238,1.842*sin(a)):vec3(1.157*cos(a-frame*.042/24.),3.39+1.157*sin(a-frame*.042/24.),-.64);
  vec3 b=p-ro;
  vec2 pos=vec2(160.,90.)+336.78*vec2(dot(b,x),dot(b,y))/dot(b,w);
  float size=3.75-abs(mod(frame+f*13.,78.)-39.)*.64;
  if(size>.3)hit=max(hit,glint(pix,pos,size));
 }
 return hit;
}
// Hand selected ramps in output space. Each tone is a sprite index.
const int ink[32]=int[](
 0x090c23,0x151634,0x222450,0x2b436b,0x376683,0x5b97a4,0x99ddd2,0xe4ffdf,
 0x170e26,0x32102d,0x610e34,0x97103c,0xc61b40,0xf13e42,0xff784e,0xffc18a,
 0x20142e,0x4c2030,0x773335,0xae5130,0xda7a38,0xf8ae4c,0xffdc76,0xfff5c6,
 0x100e20,0x281b33,0x43233c,0x6a3955,0x945674,0xd38689,0xffb299,0xffe3bc);
vec3 paint(int i){
 int b=ink[clamp(i,0,31)];
 return vec3(b>>16,(b>>8)&255,b&255)/255.;
}
vec3 look(vec2 p){
 vec3 x=texture(plate,p).rgb;
 return pow(max(vec3(0.),1.-exp(-x*1.62)),vec3(.5));
}
float value(vec3 c){return max(c.x,max(c.y,c.z));}
float vermilion(vec3 c){return max(c.r-max(c.g,c.b),0.);}
void main(){
 vec2 e=vec2(1./320.,0.);
 vec2 f=vec2(0.,1./180.);
 vec3 c=look(uv);
 vec3 left=look(uv-e),right=look(uv+e),top=look(uv+f),low=look(uv-f);
 vec3 avg=.25*(left+right+top+low);
 float hot=max(max(value(left),value(right)),max(value(top),value(low)));
 float cold=min(min(value(left),value(right)),min(value(top),value(low)));
 float peak=value(c);
 c=clamp(c+.36*(c-avg),0.,1.);
 float edge=hot-peak;
 float shade=value(c);
 float pattern=float((int(gl_FragCoord.x)^int(gl_FragCoord.y))&1)-.5;
 float dither=.3*pattern;
 int id=0;
 if(c.r>c.b*1.06&&c.r>c.g*1.11){
  float hue=c.g/max(.01,c.r);
  if(hue<.45&&vermilion(c)>.11){
   id=8+int(clamp((shade-.09)*7.2+dither,0.,6.));
   if(c.g>.32)id=14;
   if(c.g>.43)id=15;
  }else if(c.g<c.b*.95||shade<.23)id=24+int(clamp(shade*7.6+dither,0.,7.));
  else id=16+int(clamp(shade*7.4+dither,0.,7.));
 }else{
  id=int(clamp((shade-.045)*9.8+dither,0.,7.));
 }
 if(c.r>.82&&c.g>.62)id=22;
 if(c.r>.86&&c.g>.79)id=23;
 if(edge>.21&&peak<.44)id=24;
 if(peak>.68&&peak-cold>.34&&c.g>.38)id=22;
 if(peak>.77&&peak-cold>.45&&c.g>.48)id=23;
 if(hot>.94&&peak>.64&&avg.g>.57)id=22;
 if(peak>.9&&c.g>.74)id=23;
 // Use geometric material tags to ink silhouettes, suppress bronze in blood.
 ivec2 source=ivec2(vec2(textureSize(plate,0))*uv);
 int tag=int(texelFetch(plate,source,0).a+.5);
 float m=texture(plate,uv).a;
 float l=texture(plate,uv-e).a;
 float r=texture(plate,uv+e).a;
 float a=texture(plate,uv+f).a;
 float b=texture(plate,uv-f).a;
 if(tag==1||tag==4){
  id=8+int(clamp(8.3*(c.r-.113)+dither,0.,6.));
  if(c.g>.28&&peak>.55)id=14;
  if(c.g>.45&&peak>.58)id=15;
  if(c.g>.61)id=23;
  if(c.b>c.r*.87&&peak>.47)id=6;
  if(tag==4)id=c.g>.35?23:(c.r>.9?15:13);
  if(min(a,l)<.29&&peak<.68)id=8;
  if(min(b,r)<.32&&peak>.31)id=14;
 }
 if(tag==3){
  float v=shade+.16*(c.r-c.b);
  id=8+int(clamp(7.75*(v-.18)+dither,0.,6.));
  if(c.g>.51&&peak>.54)id=15;
  if(c.b>c.r*.9&&peak>.38)id=28;
 }
 if(tag==2&&id<16)id=16+int(clamp(7.8*peak+dither,0.,7.));
 if(tag==0&&m<.35&&max(max(l,r),max(a,b))>.72)id=24;
 if(tag==0&&peak<.285&&c.b>c.r&&id<8)id=max(0,id-1);
 if(tag==0&&peak<.35&&c.r>c.g*1.1)id=24+int(clamp(shade*8.+dither,0.,3.));
 if(tag==0&&peak>.91&&c.g>.76)id=23;
 if(tag==0&&avg.g>.12&&hot>.81&&peak>.46&&peak<.72)id=20;
 float glitter=shine(gl_FragCoord.xy);
 if(glitter>.5&&tag!=1&&tag!=3&&tag!=4)id=glitter>1.?23:22;
 color=vec4(paint(id),1.);
}
