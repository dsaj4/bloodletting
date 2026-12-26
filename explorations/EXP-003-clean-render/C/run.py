import os,time,sys,subprocess as sp
from pathlib import Path
import moderngl as gl
from PIL import Image
base=Path(__file__).resolve().parent
ff='C:/Users/Administrator/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.1-full_build/bin/ffmpeg.exe'
t0=time.time()
c=gl.create_standalone_context()
print(c.info['GL_RENDERER'],flush=True)
s=int(sys.argv[1])
w,h=960*s,540*s
def make(src):
 p=c.program(vertex_shader="""#version 430
 out vec2 uv;
 void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0,1);}
 """,fragment_shader=((base/'head.frag').read_text()+(base/'light.frag').read_text() if src=='scene.frag' else '')+(base/src).read_text())
 return p,c.vertex_array(p,[])
p,v=make('scene.frag')
post,u=make('finish.frag')
tex=c.texture((w,h),4,dtype='f2')
tex.repeat_x=tex.repeat_y=False
a=c.framebuffer([tex]); b=c.simple_framebuffer((960,540))
video=len(sys.argv)==2
if video: enc=sp.Popen([ff,'-v','error','-filter_threads','1','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r','24','-i','-','-an','-vf','vflip,scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','12','-threads','4',str(base/'original.mp4')],stdin=sp.PIPE)
for i in range(144) if video else map(int,sys.argv[2:]):
 a.use()
 p['clock'].value=i/24
 v.render(vertices=3)
 tex.build_mipmaps();tex.use()
 b.use()
 u.render(vertices=3)
 buf=b.read(components=3)
 if video:enc.stdin.write(buf)
 else: Image.frombytes('RGB',(960,540),buf).transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(base/f'test{i}.png')
 if not video or i%12==0:print(i,time.time()-t0,flush=True)
if video:enc.stdin.close();assert enc.wait()==0
print(time.time()-t0)

