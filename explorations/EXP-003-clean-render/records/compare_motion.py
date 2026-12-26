"""Local measurements of the two encoded films. Requires OpenCV and NumPy."""
from pathlib import Path
import cv2 as cv
import numpy as np
from itertools import groupby

def read_clip(group):
    cap=cv.VideoCapture(str(Path(__file__).resolve().parents[1]/group/'original.mp4'))
    masks=[];drops=[]
    for i in range(144):
        ok,fr=cap.read()
        assert ok
        b,g,r=cv.split(fr[:320,375:585].astype(np.int16))
        red=(r>g*1.65)&(r>b*1.4)&(r>55)
        masks.append(red[35:240])
        drops.append(int(np.sum(red[273:309,445-375:519-375])))
    cap.release()
    ranges=[]
    for key,items in groupby(enumerate(drops),key=lambda e:e[1]>=16):
        if key:
            frames=[i for i,n in items]
            ranges.append([frames[0],frames[-1]])
    print(group,'in-flight intervals (inclusive, zero-based)',ranges)
    return np.array(masks)
a=read_clip('A')
b=read_clip('D')
ious=(a&b).sum(axis=(1,2))/(a|b).sum(axis=(1,2))
print('heart red-mask intersection over union (mean, min, max)',ious.mean(),ious.min(),ious.max())
