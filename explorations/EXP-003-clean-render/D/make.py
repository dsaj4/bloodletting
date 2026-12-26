import sys,pathlib,time,subprocess
from PIL import Image
base=pathlib.Path(__file__).resolve().parent
sys.path.insert(0,str(base/'lib'))
import moderngl as mg
ctx=mg.create_standalone_context(require=430)
start=time.time()
ff=r'C:/Users/Administrator/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.1-full_build/bin/ffmpeg.exe'
prg=ctx.program(vertex_shader="""#version 430
void main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}""",fragment_shader=(base/'scene.glsl').read_text(encoding='utf-8-sig'))
vao=ctx.vertex_array(prg,[])
film=len(sys.argv)==1
W,H=960,540
ss=2 if film else 1
tex=ctx.texture((W*ss,H*ss),4)
tex.repeat_x=tex.repeat_y=False
fb=ctx.framebuffer([tex])
lens=ctx.program(vertex_shader="""#version 430
void main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}""",fragment_shader=(base/'lens.glsl').read_text(encoding='utf-8-sig'))
lens['scale']=float(ss)
second=ctx.vertex_array(lens,[])
output=ctx.simple_framebuffer((W*ss,H*ss))
if film:
 out=subprocess.Popen([ff,'-loglevel','error','-y','-f','rawvideo','-s',f'{W*ss}x{H*ss}','-pix_fmt','rgb24','-r','24','-i','-','-filter_threads','1','-vf','scale=960:540:out_color_matrix=bt709','-colorspace','bt709','-c:v','libx264','-preset','veryfast','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',str(base/'original.mp4')],stdin=subprocess.PIPE)
prg['ss']=float(ss)
for i in (range(144) if film else map(int,sys.argv[1:])):
 fb.use();prg['frame']=float(i);vao.render(vertices=3);output.use();tex.use(0);second.render(vertices=3)
 data=output.read(components=3,alignment=1)
 if film:out.stdin.write(data)
 else:Image.frombytes('RGB',(W,H),data).save(base/f'p{i}.png')
 if i%12==0 or not film: print(i,time.time()-start,flush=True)
if film:
 out.stdin.close()
 assert out.wait()==0
print('elapsed',time.time()-start)

