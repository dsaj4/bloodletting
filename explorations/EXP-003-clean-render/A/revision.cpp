#include <windows.h>
#include <GL/gl.h>
#include <GL/glext.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
extern "C" __declspec(dllexport) DWORD NvOptimusEnablement=1;
#define GL(n,f) auto f=(PFNGL##n##PROC)wglGetProcAddress("gl"#f);if(!f)return 3
int W=960,H=540;
#include "palette.hpp"
static unsigned char buf[960*540*3];
static char src[100000];
struct P{float x,y,z;};
P mix(P a,P b,float t){return {a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t};}
P bez(P a,P b,P c,P d,float t){P u=mix(a,b,t),v=mix(b,c,t),w=mix(c,d,t);return mix(mix(u,v,t),mix(v,w,t),t);}
void pipe(FILE*f,P a,P b,P c,P d,float r,float end,int m,int steps){
P prev=a;
for(int i=1;i<=steps;i++){float t=float(i)/steps;P p=bez(a,b,c,d,t);
fprintf(f,"hit(h,seg(q,vec3(%.5f,%.5f,%.5f),vec3(%.5f,%.5f,%.5f),%.5f,%.5f),%.1f);\n",prev.x,prev.y,prev.z,p.x,p.y,p.z,r+(end-r)*(i-1)/steps,r+(end-r)*t,float(m));prev=p;}
}
template<typename T>T min(T a,T b){return a<b?a:b;}
template<typename T>T max(T a,T b){return a>b?a:b;}
void halation(){
const int w=240,h=135;
static float a[h][w][3],b[h][w][3];
memset(a,0,sizeof(a));
for(int j=0;j<H;j++)for(int i=0;i<W;i++){
unsigned char*p=buf+3*(i+j*W);float y=(.45f*p[0]+.4f*p[1]+.15f*p[2]-125.f)/128.f;
if(y>0)for(int l=0;l<3;l++)a[j/4][i/4][l]+=p[l]*y*.0625f;}
for(int rep=0;rep<2;rep++){
for(int j=0;j<h;j++)for(int i=0;i<w;i++)for(int l=0;l<3;l++){
float sum=0;
for(int k=-3;k<=3;k++)sum+=a[j][max(0,min(i+k,w-1))][l];
b[j][i][l]=sum/7;}
for(int j=0;j<h;j++)for(int i=0;i<w;i++)for(int l=0;l<3;l++){
float sum=0;
for(int k=-3;k<=3;k++)sum+=b[max(0,min(j+k,h-1))][i][l];
a[j][i][l]=sum/7;}}
for(int j=0;j<H;j++)for(int i=0;i<W;i++){
unsigned char*p=buf+3*(i+j*W);
int x=i/4,y=j/4;float u=(i%4)*.25f,v=(j%4)*.25f;int X=min(w-1,x+1),Y=min(h-1,y+1);
for(int l=0;l<3;l++){
float bloom=(1-v)*((1-u)*a[y][x][l]+u*a[y][X][l])+v*((1-u)*a[Y][x][l]+u*a[Y][X][l]);
float z=p[l];z+=bloom*(l==0?.288f:.225f)*(1.f-z/255.f);
p[l]=(unsigned char)min(255.f,z+.5f);}}}
int main(int argc,char**argv){
bool pixel=argc>1&&argv[1][0]==112;if(pixel){W=320;H=180;}
auto win=CreateWindowA("STATIC","",WS_POPUP,0,0,W,H,NULL,NULL,GetModuleHandle(NULL),NULL);
auto dc=GetDC(win);
PIXELFORMATDESCRIPTOR p={sizeof(p),1,PFD_DRAW_TO_WINDOW|PFD_SUPPORT_OPENGL,PFD_TYPE_RGBA,32};
SetPixelFormat(dc,ChoosePixelFormat(dc,&p),&p);wglMakeCurrent(dc,wglCreateContext(dc));
fprintf(stderr,"%s %s\n",glGetString(GL_RENDERER),glGetString(GL_VERSION));
GL(CREATESHADER,CreateShader);GL(SHADERSOURCE,ShaderSource);GL(COMPILESHADER,CompileShader);GL(GETSHADERINFOLOG,GetShaderInfoLog);GL(CREATEPROGRAM,CreateProgram);GL(ATTACHSHADER,AttachShader);GL(LINKPROGRAM,LinkProgram);GL(GETPROGRAMINFOLOG,GetProgramInfoLog);GL(USEPROGRAM,UseProgram);GL(GETUNIFORMLOCATION,GetUniformLocation);GL(UNIFORM1F,Uniform1f);
FILE*g=fopen("newvessels.inc","w");
pipe(g,{-.17,.26,0},{-.5,.99,.25},{.48,1.22,.02},{.24,.48,-.16},.134,.14,2,11);
pipe(g,{.07,.19,.13},{-.14,.85,.61},{.85,.73,.15},{.38,.37,-.19},.124,.061,3,11);
pipe(g,{-.19,.68,.029},{-.55,.73,.01},{-.6,.35,.06},{-.36,.26,.02},.091,.118,2,6);
pipe(g,{-.43,.27,-.1},{-.45,.7,-.19},{-.72,1.18,-.21},{-.8,2,-.25},.103,.052,3,6);
pipe(g,{.06,.89,0},{.15,1.14,-.1},{.29,1.3,-.1},{.31,2,0},.088,.038,2,5);
pipe(g,{-.095,.833,.05},{-.14,1.1,.18},{-.38,1.34,.32},{-.44,2,.34},.069,.026,2,5);
fclose(g);
FILE*f=fopen("revision.glsl","rb");if(!f)return 2;size_t len=fread(src,1,sizeof(src)-1,f);fclose(f);
char*marker=strstr(src,"//VESSELS");if(marker){char tail[60000];strcpy(tail,marker+9);g=fopen("newvessels.inc","rb");int n=fread(marker,1,30000,g);fclose(g);strcpy(marker+n,tail);}
GLuint shader=CreateShader(GL_FRAGMENT_SHADER);const char*s=src;ShaderSource(shader,1,&s,NULL);CompileShader(shader);
char msg[4096]={};GetShaderInfoLog(shader,sizeof(msg),NULL,msg);fprintf(stderr,"%s\n",msg);
GLuint prog=CreateProgram();AttachShader(prog,shader);LinkProgram(prog);GetProgramInfoLog(prog,sizeof(msg),NULL,msg);fprintf(stderr,"%s\n",msg);UseProgram(prog);
int loc=GetUniformLocation(prog,"time");if(loc<0)return 4;
Uniform1f(GetUniformLocation(prog,"grid"),pixel?3.f:1.f);glViewport(0,0,W,H);bool movie=argc>2;
FILE*out=movie?_popen(argv[2],"wb"):fopen("preview.rgb","wb");int start=GetTickCount();
for(int i=0;i<(movie?144:1);i++){
Uniform1f(loc,movie?i/24.f:atof(argv[1]+int(pixel)));glRectf(-1,-1,1,1);glReadPixels(0,0,W,H,GL_RGB,GL_UNSIGNED_BYTE,buf);if(pixel){
static unsigned char regions[320*180*3];
int mask=GetUniformLocation(prog,"masks");
Uniform1f(mask,1.f);glRectf(-1,-1,1,1);glReadPixels(0,0,W,H,GL_RGB,GL_UNSIGNED_BYTE,regions);
Uniform1f(mask,0.f);stylize(buf,regions,movie?i/24.f:atof(argv[1]+1));
}else halation();fwrite(buf,1,W*H*3,out);
if(i%12==0)fprintf(stderr,"frame %d %lums\n",i,GetTickCount()-start);}
int ret=movie?_pclose(out):fclose(out);fprintf(stderr,"total %lums\n",GetTickCount()-start);return ret;}






