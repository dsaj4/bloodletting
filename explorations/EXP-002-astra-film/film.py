"""ASTRA | The Bell of Glass. Run with Python 3.14, numpy, scipy, Pillow,
opencv-python-headless, imageio-ffmpeg. Fonts from Windows. Reads the three
S01 plates from the local plates folder. Usage: python film.py [proof]"""
from pathlib import Path
import os
import sys, subprocess, random
from math import *
from concurrent.futures import ThreadPoolExecutor
import cv2 as c, numpy as np, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
c.setNumThreads(1)
root=Path(__file__).resolve().parent
os.chdir(root)
src=root/'plates'
# Source: workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study'
W,H,F,D=1600,900,24,27
def read(name):return c.imread(str(src/(name+'.png')))
heart=read('heart')[44:666,134:624]
jar=read('bottle')[44:725,138:630]
sheet=read('items')
def item(l,t,r,b):return c.subtract(sheet[t:b,l:r],(29,29,29))
cup=item(729,407,878,562)
bone=item(688,128,892,210)
hand=item(404,360,563,570)
wing=item(56,106,261,232)
def tint(im,col):
    return np.uint8(c.cvtColor(im,c.COLOR_BGR2GRAY)[:,:,None]*np.array(col)/255)
cold=tint(heart,(250,221,206))
gold=(105,179,236);ivory=(189,226,255);red=(25,44,245); strike=(36,25,203)
def smooth(x):x=min(1,max(0,x));return x*x*(3-2*x)
def s(t,a,b):return smooth((t-a)/(b-a))
def pulse(t):
    p=t%1
    return exp(-((p-.13)*15)**2)+.55*exp(-((p-.36)*20)**2)
def lit(color,f):return tuple(float(x*f) for x in color)
def title(txt,size,gap,font):
    f=ImageFont.truetype('C:/Windows/Fonts/'+font,size)
    a=Image.new('RGB',(2200,380)); draw=ImageDraw.Draw(a); x=10
    for ch in txt:
        draw.text((x,5),ch,font=f,fill=(255,241,212));x+=f.getlength(ch)+gap
    return np.asarray(a.crop(a.getbbox()))[:,:,::-1].copy()
titlecard=title('BLOODLETTING',129,15,'pala.ttf')
sub=title('放 血',51,14,'STSONG.TTF')
rng=np.random.default_rng(6)
grain=rng.normal(0,1.65,(H+100,W+100)).astype(np.int16)
yy,xx=np.ogrid[-1:1:H*1j,-1:1:W*1j]
vignette=np.uint8(np.clip(1.13-.42*(xx**2+yy**2),.12,1)*255)
# The lens of the falling drop, with two moving caustics
uy,ux=np.ogrid[-1:1:460j,-1:1:460j]
rad=ux*ux+uy*uy
def lens(t):
    ed=np.sqrt(np.maximum(0,1-rad))
    a=np.exp(-((ux+.4+.13*sin(t*4))**2/.006+(uy+.32)**2/.07))
    b=np.exp(-((ed-.22)**2/.005))*(.53+.46*np.cos(5*ux+3*uy+t*3))
    z=np.exp(-((ed-.45)**2/.024))*np.maximum(0,uy+.1)
    return np.uint8(np.clip(np.stack([10+193*a+131*b+9*z,9+222*a+158*b+38*z,45+45*ed+234*a+215*b+182*z],axis=2)*(rad<=1)[:,:,None],0,255))
def frame(i):
    t=i/F
    p=pulse(t);r=random.Random(87)
    a=np.zeros((H,W,3),np.uint8)
    # World-space camera
    if t<4:
        u=s(t,0,4.6);X,Y,k=400,169+111*u,2.51+2.64*u
    elif t<6:X,Y,k=400,406,4.5
    elif t<14:
        u=s(t,9.6,14);X,Y,k=400+400*u,486+(-36)*u,5.4**(1-u)
    elif t<22:
        u=s(t,14.7,19.6);X,Y,k=800-275*u,450-212*u,1+.65*u
        if t>18.5:
            z=11*exp(-(t-18.5)*4);X+=z*sin(95*t);Y+=z*cos(66*t)
    else:X,Y,k=800,450,1
    def pt(x,y):return (round((x-X)*k+800),round((y-Y)*k+450))
    def line(points,col,w=1,closed=False):
        coords=np.int32([pt(x,y) for x,y in points]);c.polylines(a,[coords],closed,col,max(1,round(w*k)),c.LINE_AA)
    def oval(x,y,rx,ry,col,w=1,rot=0,arc=(0,360)):
        c.ellipse(a,pt(x,y),(max(1,round(rx*k)),max(1,round(ry*k))),rot,*arc,col,-1 if w<0 else max(1,round(k*w)),c.LINE_AA)
    def plate(im,x,y,h,f=1,w=None):
        ih,iw=im.shape[:2];dw,dh=round(k*(w or h*iw/ih)),round(k*h)
        if dh<=0 or dw<=0 or f<=0:return
        cx,cy=pt(x,y);l=cx-dw//2;b=cy-dh//2
        x0,x1=max(0,l),min(W,l+dw);y0,y1=max(0,b),min(H,b+dh)
        if x1<=x0 or y1<=y0:return
        img=c.warpAffine(im,np.float32([[dw/iw,0,l-x0],[0,dh/ih,b-y0]]),(x1-x0,y1-y0),flags=c.INTER_CUBIC)
        dst=a[y0:y1,x0:x1];c.addWeighted(dst,1,img,f,0,dst)
    def dial(x,y,R,bri,spin):
        for m in [.74,.76,.92,.97,1,1.17]:
            oval(x,y,R*m,R*m,lit(gold,bri*(.5 if m!=1 else .92)),.36)
        for j in range(120):
            theta=pi*j/60+spin
            def polar(v,f=0):return x+R*v*cos(theta+f),y+R*v*sin(theta+f)
            v=1.28 if j%10==0 else 1.13 if j%5==0 else 1.025
            line([polar(.97),polar(v)],lit(ivory,bri*(1 if j%5==0 else .55)),.38)
            if j%10==0:
                line([polar(.79),polar(.9,.037),polar(.97),polar(.9,-.037)],lit(gold,bri),.4,True)
                oval(*polar(1.17),R*.017,R*.017,lit(ivory,bri),-.1)
                line([polar(.74),polar(.74,pi/3)],lit(gold,bri*.34),.36)
    def flow(x,top,bottom,w):
        if bottom<=top:return
        for m,col in [(1.3,(12,13,93)),(1,red),(.25,(109,171,255))]:
            def edge(j,side):
                y=top+(bottom-top)*j/60
                return x+w*((.78+.2*sin(y*.13-t*18)+.09*cos(y*.42-t*40))*side*m+(.37 if m<.5 else 0)+.12*sin(t*6+y*.04)),y
            c.fillPoly(a,[np.int32([pt(*edge(j,1)) for j in range(61)]+[pt(*edge(j,-1)) for j in reversed(range(61))])],col,c.LINE_AA)
    def spark(x,y,R,col):
        for m in [1,.56,.22]:
            line([(x-R*m,y),(x+R*m,y)],lit(col,1-.51*m),.22/m)
            line([(x,y-R*m*.55),(x,y+R*m*.55)],lit(col,1-.51*m),.22/m)
        oval(x,y,R*.065,R*.065,ivory,-1)
    if 4<=t<6:
        u=(t-4)/2
        for j in range(78):
            x=400+r.uniform(-195,195);y=406+((r.random()*300-u*450)%300)-150
            line([(x,y),(x,y+r.uniform(1,35))],lit(gold,r.random()*.48),.23)
        y=384+25*u+90*u**10
        dial(400,y,54-14*u,.47*(1-u),1.6*u)
        for j in range(19):
            x=400+r.uniform(-27,27);h=r.uniform(1,5)
            oval(x,y-35-((r.random()*150+100*u)%150),h*.61,h,red,-1)
        plate(lens(t),400,y,87-36*u,1,42+9*u)
    if t<4 or 6<=t<22:
        for x in [400,1200]:
            enemy=x==1200
            beat=pulse(t+.5*enemy)
            dial(x,169,126,.47+beat*.32,(-1 if enemy else 1)*t*.096)
            for j in [-1,1]:
                line([(x+j*54,-100),(x+j*54,93)],lit(gold,.44),.5)
                for y in range(-6,103,10):oval(x+j*54,y,2,5,lit(gold,.56),.5)
            plate(cold if enemy else heart,x,177+beat*3,250-6*beat,.93+beat*.42,197+beat*9)
            if t<4:
                plate(lens(t),x,303+12*s(t,2.9,4),10+23*s(t,1,4),1,10+6*s(t,1,4));continue
            dial(x,593,264,.18,-.053*t)
            for j in [-1,1]:
                line([(x+j*216,438),(x+j*216,802)],lit(gold,.48),.45)
                for v in range(37):
                    y=438+v*10
                    line([(x+j*216,y),(x+j*(216+(16 if v%5==0 else 5)),y)],lit(gold,.49),.55)
            plate(jar,x,578,542,.8)
            for j in range(7):
                y=786+2*sin(t*4+j)+j*5
                oval(x,y,159-j,16,lit(red,.33),.85,arc=(0,180))
            for j in [-1,1]:
                plate(wing if (j==1)^enemy else bone,x+92*j,613,51,.93)
                flow(x+92*j,642,766,1.4)
            plate(hand,x+(-101 if enemy else 101),750,98,1.07)
            # Cup fills and empties
            q=s(t,6.44,9.5)*(1-s(t,18.1 if not enemy else 15.1,18.38 if not enemy else 15.38))
            if q and not enemy:
                for m in range(39):
                    y=546-m*q*1.32
                    oval(x,y,35,10,lit(red,.44+.31*m/39),-1)
                oval(x,y,35,10,red,-1);oval(x,y,35,10,(107,152,255),.55)
            flow(x,301,min(546-q*50,336+210*((t-6)/.44)**2) if 6<=t<6.44 else 546-q*50,3.5+1.15*beat)
            if t<6.44:plate(lens(t),x,336+210*((t-6)/.44)**2,25,1,14)
            if 6.44<=t<10:
                for j in range(42):
                    dt=t-6.44-r.random()*.3;v=r.uniform(-108,108);sy=542-r.uniform(130,245)*dt+158*dt*dt
                    if dt>0 and sy<545:oval(x+dt*v,sy,1,1.8,red,-1)
                for j in range(9):
                    dt=(t*2+j/9)%1
                    oval(x,546-q*50,dt*33,dt*8,lit(ivory,1-dt),.35)
            plate(bone if enemy else cup,x,521,53 if enemy else 90,.97)
            if t>=8:
                dial(x,521,67,s(t,8,9.5)*(.55+.39*beat)*q,t*.4)
                spark(x+35*cos(t*3),491+10*sin(t*3),16*q,ivory)
        if t>14:
            # The opposing pulse travels on curved paths
            charge=s(t,14,15.5)*(1-s(t,15.5,16))
            for m in range(5):oval(1200,521,70+m*23,70+m*23,lit(strike,charge),1.6)
            u=s(t,15.25,18.52)
            def path(v,j):
                return 1200-686*v,521-350*v-156*sin(pi*v)+sin(pi*v)*sin(16*v+j+t*7)*j*3
            for j in range(10):
                line([path(max(0,u-h*.003),j) for h in range(151)],lit(strike,(1-s(t,18.5,18.8))*(1-j*.09)),4 if not j else 1.1)
            if t<18.52:
                x,y=path(u,0);oval(x,y,11,11,strike,-1);spark(x,y,56,ivory)
            v=s(t,18.02,18.47)*(1-s(t,19.2,20.6))
            if v:
                for m in [115,121,137]:
                    oval(400,171,m,m,lit(ivory,v),1.9,arc=(-68*v,68*v))
                spark(400,521,60*sin(v*pi),gold)
            dt=t-18.5
            if dt>0:
                for j in range(166):
                    angle=r.uniform(-1.8,1.8);speed=r.uniform(75,599);decay=r.uniform(.35,2)
                    def frag(d):return (515+speed*d*cos(angle),171+speed*d*sin(angle)+90*d*d)
                    if dt<decay:line([frag(dt),frag(dt*.94)],lit(ivory if j%2 else strike,1-dt/decay),1.3)
                oval(515,171,dt*512,dt*512,lit(ivory,1-s(dt,0,.76)),2)
                spark(515,171,320*exp(-4*dt),ivory)
    if t>=22:
        u=s(t,22,26.9)
        dial(800,450,325+20*u,.29, .16*t)
        plate(titlecard,800,427,95+6*u,s(t,22,22.75))
        plate(sub,800,576,41,s(t,22.6,23.6))
        for j in [1,-1]:line([(800+j*117,576),(800+j*(117+220*u),576)],gold,.7)
        plate(lens(t),800,268,77,1,47)
    # Dust, halation, vignette and grain
    for j in range(285):
        x=(r.random()*W+t*r.uniform(-13,13)-X*.3)%W;y=(r.random()*H-t*r.uniform(3,30)-Y*.45)%H
        c.circle(a,(int(x),int(y)),r.choice([1,1,2]),lit(gold,r.uniform(.09,.75)*(.65+.34*sin(j+t*3))),-1,c.LINE_AA)
    bloom=c.resize(c.GaussianBlur(c.resize(a,(400,225),interpolation=c.INTER_AREA),(19,19),5),(W,H))
    gain=s(t,0,1.2)*(1-s(t,20.6,21.88) if t<22 else s(t,22,22.55)*(1-s(t,25.5,26.95)))
    a=c.addWeighted(a,1.03,bloom,.46,0)
    noise=grain[(i*13)%100:(i*13)%100+H,(i*23)%100:(i*23)%100+W]
    shade=c.add(vignette,noise,dtype=c.CV_8U)
    a=c.multiply(a,c.cvtColor(shade,c.COLOR_GRAY2BGR),scale=gain/255)
    return c.add(a,c.merge([noise]*3),dtype=c.CV_8U) if gain>.01 else a
def render():
    ff=imageio_ffmpeg.get_ffmpeg_exe()
    with subprocess.Popen([ff,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-','-c:v','libx264','-threads','5','-preset','fast','-crf','17','-pix_fmt','yuv420p','silent.mp4'],stdin=subprocess.PIPE) as proc,ThreadPoolExecutor(6) as pool:
        for j,a in enumerate(pool.map(frame,range(F*D),buffersize=12)):
            proc.stdin.write(a.tobytes())
            if not j%48:print(j,flush=True)
        proc.stdin.close()
    assert proc.returncode==0
def mux():
    import score
    score.compose()
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-i','silent.mp4','-i','score.wav','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','Bloodletting-Astra.mp4'],check=True)
if __name__=='__main__':
    if 'proof' in sys.argv:
        shots=[frame(round(t*F)) for t in [1.4,3.8,4.9,6.39,6.89,9,11,14,17,18.75,19.3,24]]
        c.imwrite('proof.jpg',np.vstack([np.hstack([c.resize(im,(400,225),interpolation=c.INTER_AREA) for im in shots[i:i+3]]) for i in range(0,12,3)]))
    else:
        if 'mux' not in sys.argv:render()
        if 'silent' not in sys.argv:mux()




