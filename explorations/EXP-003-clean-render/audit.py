"""Run after collecting the ten source videos. Uses numpy, OpenCV, ffprobe and FFmpeg."""
import argparse
from pathlib import Path
from hashlib import sha256
import subprocess as sp
import json
import numpy as np
import cv2 as cv

ROOT = Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--ffmpeg',default='ffmpeg')
parser.add_argument('--ffprobe',default='ffprobe')
parser.add_argument('--frames',default='48,48,48',help='0-based representative frames for A,B,C')
args=parser.parse_args()
frames=list(map(int,args.frames.split(',')))
modes=['original','changed','pixel']
captures={}
checks={}
def audit(name,frame_id):
    path=ROOT/name
    streams=json.loads(sp.check_output([args.ffprobe,'-v','error','-show_streams','-of','json',str(path)]))['streams']
    assert len(streams)==1, name
    v=streams[0]
    assert (v['codec_name'],v['width'],v['height'],v['avg_frame_rate'],int(v['nb_frames']))==('h264',960,540,'24/1',144),name
    assert abs(float(v['duration'])-6)<0.001,name
    sp.run([args.ffmpeg,'-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)
    cap=cv.VideoCapture(str(path))
    diffs=[]
    prev=None
    # Brightness variation within a 3x3 logical pixel and across neighbouring blocks.
    stat=np.zeros(2)
    n=0
    while True:
        ok,img=cap.read()
        if not ok:break
        if n==frame_id:captures[name]=img
        lum=cv.cvtColor(img,cv.COLOR_BGR2GRAY)
        if prev is not None:diffs.append(float(np.mean(cv.absdiff(lum,prev))))
        prev=lum
        if 'pixel' in name:
            for g in (lum,lum.T):
                edge=cv.absdiff(g[:,1:],g[:,:-1])
                stat += [np.mean(edge[:,0::3])*.5+np.mean(edge[:,1::3])*.5,np.mean(edge[:,2::3])]
        n+=1
    cap.release()
    assert n==144 and min(diffs)>0,name
    record={'sha256':sha256(path.read_bytes()).hexdigest(),'bytes':path.stat().st_size,
            'video':{k:v[k] for k in ('width','height','codec_name','avg_frame_rate','nb_frames','duration','pix_fmt')},
            'first_to_last_min_adjacent_luma_MAD':round(min(diffs),5),'full_decode':True,'sample_frame':frame_id}
    if 'pixel' in name:record['within_vs_across_3px_luma_MAD']=(stat/(2*n)).round(4).tolist()
    checks[name]=record
    print(name,n,record.get('within_vs_across_3px_luma_MAD',''))
for group,frame in zip('ABC',frames):
    for mode in modes:audit(group+'/'+mode+'.mp4',frame)
audit('D/original.mp4',frames[0])
assert len({c['sha256'] for c in checks.values()})==len(checks)
(ROOT/'checks.json').write_text(json.dumps(checks,indent=2)+'\n',encoding='utf8')
def sheet(paths,width,file):
    h=width*9//16
    mat=np.vstack([np.hstack([cv.resize(captures[p],(width,h),interpolation=cv.INTER_AREA) for p in row]) for row in paths])
    assert cv.imwrite(str(ROOT/file),mat,[cv.IMWRITE_JPEG_QUALITY,96])
sheet([[k+'/'+m+'.mp4' for k in 'ABC'] for m in modes],480,'overview.jpg')
sheet([[k+'/original.mp4' for k in 'AD']],640,'reference.jpg')
