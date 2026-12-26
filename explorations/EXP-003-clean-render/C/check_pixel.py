from pathlib import Path
import subprocess as sp
import numpy as np
f='C:/Users/Administrator/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.1-full_build/bin/ffmpeg.exe'
base=Path(__file__).resolve().parent
p=sp.Popen([f,'-v','error','-filter_threads','1','-threads','3','-i',str(base/'pixel.mp4'),'-pix_fmt','yuv444p','-f','rawvideo','-threads','1','-'],stdout=sp.PIPE)
for i in range(144):
 buf=p.stdout.read(960*540*3)
 frame=np.frombuffer(buf,np.uint8).reshape(3,180,3,320,3)
 assert np.all(frame==frame[:,:,0:1,:,0:1]),i
assert p.wait()==0
print('All 144 frames have exact 3x3 flat YUV blocks')
