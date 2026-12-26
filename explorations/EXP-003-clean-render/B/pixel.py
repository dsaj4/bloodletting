"""Pixel shader for the second-stage animation. Reads only new scene renders."""
import os,sys,subprocess
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
import numpy as np
from PIL import Image,ImageFilter
from pathlib import Path
D=Path(__file__).resolve().parent
def ramp(s):
 return np.array([list(bytes.fromhex(c)) for c in s.split()],dtype='uint8')
blue=ramp('090a18 11142c 182044 23365b 245477 318499 53b5ba 88dad3 d0eee0 fff5cf')
red=ramp('120d20 2d1029 4c1130 721331 9a1736 cb213a f13d42 ff765d ffbe83 fff2b2')
gold=ramp('140f23 291733 50243a 844135 af5933 db833c f5ad49 ffd576 ffeda3 fff8d1')
lilac=ramp('0c0a1b 15132c 241f3d 413458 685171 99657d c68788 eab59c f4d99d fff5d0')
Y,X=np.mgrid[0:180,0:320]
dither=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[Y%4,X%4]/16-.47
def art(f):
 im=Image.open(D/('C%03d.png'%f)).convert('RGB').resize((320,180),Image.Resampling.LANCZOS)
 raw=np.array(im,dtype=np.float32)
 v=np.array(im.filter(ImageFilter.GaussianBlur(.54)),dtype=np.float32)
 bkg=np.array(im.filter(ImageFilter.GaussianBlur(4.25)),dtype=np.float32)
 peak=np.array(im.filter(ImageFilter.MaxFilter(3)),dtype=np.float32)
 a=raw*1.14-v*.14+bkg*.082
 r,g,b=a.transpose(2,0,1)
 val=.51*a.max(2)+.49*(.27*r+.55*g+.18*b)
 hi=peak.max(2)
 outline=(hi-raw.max(2)>77)&(val<115)
 rr=(r>1.32*g+5)&(r>b*1.16+4)&(g<r*.405+4)
 gg=(r>g*1.04)&(g>=.405*r+4)&(r>b*1.14)
 cool=(b>r*1.06)&(b>g*.94)
 glow=np.maximum(0,bkg.max(2)-42)*.14
 level=val+glow+np.where(rr,r*.016,0)+dither*np.where(val<49,7,13)
 idx=np.searchsorted([9,24,44,69,99,133,166,205,244],level)
 out=lilac[idx]
 for mask,pal in [(cool,blue),(gg,gold),(rr,red)]:
  out[mask]=pal[idx[mask]]
 # Selectively ink object edges on the dimmer side.
 core=rr & (r>76) & (Y<123)
 edge=(np.roll(core,1,0)|np.roll(core,-1,0)|np.roll(core,1,1)|np.roll(core,-1,1)) & (~core)
 outline|=edge & (val<88)
 out[outline]=blue[0]
 subj=(X>150)&(X<170)&(Y>73)&(Y<108)&(rr)&(r>100)
 out[subj]=red[np.minimum(idx[subj]+1,9)]
 # Blue-white reflected glints
 icy=(b>r*.97)&(b>160)&(g>r*.85)
 out[icy]=blue[np.maximum(idx[icy],7)]
 # bright pin edges and points of light
 out[(raw.max(2)>204)&(raw.min(2)>147)]=gold[-1]
 star=(raw.min(2)>113)&(val>=241)&(raw.max(2)>=peak.max(2))&(raw.max(2)-v.max(2)>17)
 for y,x in zip(*np.where(star)):
  if x<4 or y<4 or y>175 or x>315:continue
  if (x*873+y*17)%29>2:continue
  out[y,x-1:x+2]=gold[8];out[y-2:y+3,x]=gold[8];out[y,x]=gold[-1]
 # Hand-shaped glints anchored to points on the new rim in camera space.
 import math
 base=(f-72)/144*.442
 az=base+math.pi/4*(f-1)/143
 elev=math.atan((5.431-.59*base-2.819)/11)
 for num,phase in enumerate([11,43,76,114,139]):
  step=abs(f-phase)
  if step>6:continue
  angle=[-2.49,-.31,-1.68,1.18,-.68][num]
  dx=1.865*math.cos(angle-az)
  dy=1.865*math.sin(angle-az)
  dz=1.95-2.819
  scale=320/(11/math.cos(elev)+dy*math.cos(elev)-dz*math.sin(elev))
  x=int(160+scale*dx)
  y=int(90-scale*(dy*math.sin(elev)+dz*math.cos(elev)))
  n=[6,5,4,3,2,2,1][step]
  for i in range(-n,n+1):
   c=gold[9 if abs(i)<n*.6 else 7]
   out[y+i,x]=c
   if abs(i)<n:out[y,x+i]=c
  if n>3:
   for u in [-1,1]:
    for v in [-1,1]:out[y+u,x+v]=gold[8]
 return out
if len(sys.argv)>1 and sys.argv[1]=='test':
 for f in map(int,sys.argv[2:]):
  Image.fromarray(art(f)).resize((960,540),Image.Resampling.NEAREST).save(D/('sample%d.png'%f))
else:
 ffmpeg=sys.argv[1]
 cmd=[ffmpeg,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','320x180','-framerate','24','-i','pipe:0','-filter_threads','2','-vf','scale=960:540:flags=neighbor','-an','-c:v','libx264rgb','-threads','4','-preset','fast','-crf','0','-movflags','+faststart',str(D/'pixel.mp4')]
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE,cwd=D)
 for f in range(1,145):
  p.stdin.write(art(f).tobytes())
 p.stdin.close()
 if p.wait()!=0:raise RuntimeError('Pixel encoding failed')

