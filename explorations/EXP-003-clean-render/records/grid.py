import sys
import subprocess as sp
from pathlib import Path
root=Path(__file__).resolve().parents[1]
cmd=[sys.argv[1] if len(sys.argv)>1 else 'ffmpeg','-loglevel','error','-y','-filter_complex_threads','4']
graph=[]
for i,(stage,g) in enumerate((s,g) for s in ('original','changed','pixel') for g in 'ABC'):
    cmd.extend(['-threads','2','-i',str(root/g/(stage+'.mp4'))])
    flags='neighbor' if stage=='pixel' else 'lanczos'
    graph.append(f'[{i}:v]scale=640:360:flags={flags}:out_color_matrix=bt709,format=yuv420p,setsar=1[t{i}]')
graph.append(''.join(f'[t{i}]' for i in range(9))+'xstack=inputs=9:grid=3x3[v]')
cmd.extend(['-filter_complex',';'.join(graph),'-map','[v]','-an','-c:v','libx264','-crf','14','-threads','6','-preset','fast','-movflags','+faststart','-colorspace','bt709',str(root/'nine.mp4')])
sp.run(cmd,check=True)
