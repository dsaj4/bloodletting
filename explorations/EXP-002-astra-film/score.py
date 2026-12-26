"""Original score for Astra. No audio samples used."""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
S=48000
def compose():
    rng=np.random.default_rng(588)
    out=np.zeros((27*S,2))
    def times(d):return np.arange(round(d*S))/S
    def mix(at,y,pan=0):
        l=round(at*S);n=min(len(y),len(out)-l)
        out[l:l+n]+=y[:n,None]*np.sqrt([1-pan,1+pan])
    def wind(at,d,lo,hi,amp,pan=0,skew=1):
        t=times(d)
        a=sosfilt(butter(3,[lo,hi],btype='band',fs=S,output='sos'),rng.normal(size=len(t)))
        mix(at,amp*a/a.std()*np.sin(np.pi*(t/d)**skew)**1.4,pan)
    def osc(phase):return np.sin(phase*np.pi*2)
    def bell(at,hz,amp,pan=0,d=4):
        t=times(d); y=0
        for m,g in [(1,1),(1.003,.34),(2.01,.42),(2.73,.32),(4.14,.28),(5.94,.11),(8.17,.09)]:
            y+=g*osc(t*hz*m)*np.exp(-t*(3+m)/d)
        mix(at,y*amp*(1-np.exp(-t*300)),pan)
    def organ(at,d,hz,amp):
        t=times(d)
        for j in [-1,1]:
            phase=t*hz*(1+.0021*j)+.008*osc(4.7*t)+.051*osc(.39*t)
            y=sum(osc(phase*m+rng.random())/m**1.27 for m in [1,2,3,4,5,7,9])
            mix(at,amp*y*np.sin(np.pi*t/d)**1.2,j*.59)
    def thump(at,f,g):
        t=times(1.5)
        mix(at,g*osc(t*f+1.88*(1-np.exp(-40*t)))*np.exp(-7*t)*(1-np.exp(-t*163)))
        wind(at,.18,80,260,.095*g,skew=.42)
    for at in [*range(4),*range(7,18),20,24,25]:
        thump(at+.10,54,.47);thump(at+.33,70,.26)
    for at,d,f,g in [(0,6,73.416,.113),(1,5,110,.052),(3.5,5,155.56,.041),(6,6,73.416,.093),(7,5,174.61,.064),(9,6,58.27,.11),(10,5,146.83,.07),(12,6.5,55,.123),(13,5.5,116.54,.064),(14,4.5,164.81,.064),(15,3.5,233.08,.066),(18.45,3,73.42,.096),(21.8,5.1,73.42,.15),(22,5,110,.072),(22,4.7,220,.047)]:
        organ(at,d,f,g);wind(at,d,45,460,.018)
    for at,n,v,pan in [(1.1,293.66,.077,-.3),(3.1,440,.053,.4),(4.04,466.16,.065,.2),(6.44,880,.137,0),(7.1,587.33,.052,-.2),(8.1,698.46,.042,.4),(9.32,440,.098,0),(11.1,349.23,.07,-.4),(12.1,293.66,.074,-.48),(13.1,220,.07,.4),(14.1,233.08,.08,.54),(15.25,110,.1,.62),(18.12,880,.085,-.63),(18.5,293.66,.19,-.2),(18.52,587.33,.08,.3),(22,146.83,.182,0),(22.58,440,.06,.28),(24.1,293.66,.038,-.4)]:bell(at,n,v,pan)
    wind(3.2,1.6,400,4100,.028,skew=1.85)
    wind(4,2.5,80,840,.05,skew=3)
    wind(6.4,2.9,760,5800,.019,skew=.31)
    for j in range(42):
        t=times(.13);freq=rng.uniform(220,810)
        mix(6.44+2.9*(j/42)**1.8,.106*osc(freq*t*(1+4*t))*np.exp(-39*t),rng.uniform(-.45,.45))
    wind(13.9,1.7,100,900,.062,.65,3)
    wind(15.22,1,140,3600,.079,.55,.37)
    for j in range(2):
        t=times(3.24);phase=(103+j*4)*t+17*t*t+8*t**3
        mix(15.25,osc(phase)*.049*(t/3.24)**(1+j),.76-j*1.52)
        wind(15.25,3.28,230,1300,.064,.7-j*1.4,2+j*4)
    thump(18.5,44,.84);wind(18.49,.56,120,6800,.113,-.34,.25)
    for j in range(30):bell(18.5+rng.random()**2*1.45,rng.uniform(1100,2450),.019,rng.uniform(-.91,.91),.45)
    wind(21,1.3,85,1200,.058,skew=2.7);thump(22,41,.86)
    for j in range(2):
        t=times(3.6)
        ir=sosfilt(butter(2,5050,fs=S,output='sos'),rng.normal(size=len(t)))*np.exp(-2.15*t)*(t>.04)
        out[:,j]+=.36*fftconvolve(out[:,j],ir/np.linalg.norm(ir))[:len(out)]
    out[-S:]*=np.linspace(1,0,S)[:,None]
    write('score.wav',S,np.int16(20800*np.tanh(out*1.55)))

