// Custom sprite ramps. All operations on native 320x180 pixels.
namespace ink {
using Byte=unsigned char;
const int N=320*180;
const int night[]={0x090921,0x11102a,0x1b1940,0x272653,0x2e3c65,0x315977,0x39819a,0x5eabb6,0x9fd5cd,0xe1efcf};
const int halo[]={0x100e29,0x221735,0x42264c,0x643355,0x86415b,0xb05b61,0xe48a68,0xffb56a,0xffdb8b,0xffface};
const int gold[]={0x100b24,0x34142d,0x622644,0x9e443f,0xc8683b,0xf19843,0xffbf5c,0xffe48b,0xfff1bd,0xfff9ef};
const int red[]={0x150a27,0x300f34,0x56103b,0x881339,0xb81839,0xe62a42,0xff5041,0xff835b,0xffbc8a,0xffefe3};
const int crystal[]={0x150c29,0x2b2150,0x414977,0x4a7390,0x5c95ab,0x79bfd0,0x94dee0,0xb8efe9,0xe5fff3,0xfffcf5};
const int bayer[]={0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5};
int clampI(int n,int l,int h){return n<l?l:(n>h?h:n);}
float bright[N];
int mark[N],color[N],coverage[N];
int pos(int x,int y){return clampI(y,0,179)*320+clampI(x,0,319);}
void sparkle(int x,int y,int n,int out,int core){
for(int i=-n;i<=n;i++){
if(abs(i)<n)color[pos(x+i,y)]=abs(i)==n-1?out:core;
color[pos(x,y+i)]=abs(i)==n?out:core;}
color[pos(x,y)]=0xfffcee;
}
void paint(Byte*rgb,const Byte*mask,float t){
for(int i=0;i<N;i++){
auto p=rgb+i*3;auto m=mask+i*3;
bright[i]=.34f*p[0]+.51f*p[1]+.15f*p[2];
coverage[i]=m[0]+m[1]+m[2];
mark[i]=coverage[i]<95?0:(m[0]>=m[1]&&m[0]>=m[2]?1:(m[1]>=m[2]?2:3));
}
for(int i=0;i<N;i++){
int x=i%320,y=i/320;
int ring[]={pos(x-1,y),pos(x+1,y),pos(x,y+1),pos(x,y-1)};
float d=(bayer[(x%4)+4*(y%4)]-7.5f)/16.f;
int m=mark[i],adjacent=0,outer=0,shade=0;float sum=0;
for(int k:ring){
if(mark[k])adjacent++;
else outer++;
if(bright[k]-bright[i]>48)shade++;
sum+=bright[k];}
float L=bright[i];
auto p=rgb+3*i;
int r=p[0],g=p[1],b=p[2];
const int *ramp=night;float v=0;
if(m==0){
if(r>g*1.63f&&r>b*1.42f&&r>55&&y<46){ramp=red;v=r*.034f-.9f+d*.53f;}
else if(r>g*1.09f&&r>b*1.12f){ramp=halo;v=L*.039f+.01f+d*.57f;}
else{ramp=night;v=(L*.75f+sum*.0625f)*.046f+.05f+d*.56f;}
if(adjacent>0){color[i]=0x100921;continue;}
}
else if(m==1){
ramp=red;
float val=r*.020f+L*.018f-.91f;
if(g>94)val+=1.44f;
if(L>154)val=9;
v=val+d*.25f;
if(y<70&&y>40&&r>91&&g<100)v+=.46f;
if(outer>0&&coverage[i]<156)v=1.0f;
if(shade>1&&L<81)v-=1.4f;
if(g>100&&r<1.15f*g){ramp=crystal;v=L*.043f+1;}
}
else if(m==2){
ramp=gold;
v=L*.045f-.61f+d*.18f;
if(r>g*2.63f){ramp=red;v+=1.6f;}
if(coverage[i]<142)v=1;
}
else{
if(r>g*1.64f){ramp=red;v=L*.046f-.75f;}
else{ramp=crystal;v=L*.041f-.6f;}
if(outer>0)v=6;
}
color[i]=ramp[clampI(int(v+.5f),0,9)];
}
// Glints on polished high-contrast metal and on the wet front of the heart.
for(int i=321;i<N-321;i++){
int x=i%320,y=i/320;
if(mark[i]==0||bright[i]<179)continue;
bool peak=true;
for(int j=-3;j<=3;j++)for(int k=-3;k<=3;k++){
if(bright[pos(x+j,y+k)]>bright[i])peak=false;}
if(peak&&sin(.114f*x+.157f*y+t*3.1f)>.81f)sparkle(x,y,2,0xffbe5f,0xfff5bc);
}
for(int k=0;k<4;k++){
float phase=t*3.4f+k*1.75f;
float intensity=sin(phase);
if(intensity<.44f)continue;
int x=(int)(123+k*25+5*sin(t*.85f+k));
int sy=-1;float best=0;
for(int y=39;y<56;y++){
int i=pos(x,y);
if(mark[i]==2&&coverage[i]>191){best=bright[i];sy=y;}
}
if(sy>0&&best>36)sparkle(x,sy,intensity>.92f?3:(intensity>.73f?2:1),0xffcb71,0xfff6ce);
}
for(int i=0;i<N;i++){
rgb[i*3]=color[i]>>16;rgb[i*3+1]=color[i]>>8;rgb[i*3+2]=color[i];}
}
}
void stylize(unsigned char*p,const unsigned char*m,float t){ink::paint(p,m,t);}




