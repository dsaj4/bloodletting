"""Summarise measured results only when all reports are for the current builds."""
import json
import hashlib
from pathlib import Path
import re
import shutil
import os
import subprocess

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT.parents[3] / '.tmp' / 'T-074-audio'
TASKS = ROOT.parents[3]/'docs/development/tasks'
SCENES = TASKS/'T-066-scene-art/records'
RECORD = TASKS/'T-074-first-act-audio/records'
BIN = Path(os.environ.get('LOCALAPPDATA',''))/'Microsoft/WinGet/Links'
PROBE = os.getenv('FFPROBE') or shutil.which('ffprobe') or str(BIN/'ffprobe.exe')
FFMPEG = os.getenv('FFMPEG') or shutil.which('ffmpeg') or str(BIN/'ffmpeg.exe')


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def read(name):
    return json.loads((TMP/(name+'.json')).read_text(encoding='utf8'))


def video_info(movie):
    out=subprocess.check_output([PROBE,'-v','error','-show_entries',
        'stream=codec_name,sample_rate,channels,width,height,start_time,duration,r_frame_rate',
        '-of','json',str(movie)],encoding='utf8')
    v,a=json.loads(out)['streams']
    assert v['codec_name']=='h264' and a['codec_name']=='aac' and a['channels']==2
    assert v['width']==1280 and v['height']==720 and int(a['sample_rate'])==48000
    assert abs(float(v['duration'])-float(a['duration']))<.04
    return [v,a]


def reel_levels(movie):
    log=subprocess.run([FFMPEG,'-hide_banner','-nostats','-i',str(movie),'-vn','-af',
        'ebur128=peak=true:framelog=verbose','-f','null','-'],text=True,encoding='utf8',
        errors='replace',capture_output=True,check=True).stderr
    def value(label):
        return float(re.findall(r'\b'+label+r':\s+(-?[\d.]+)',log)[-1])
    info=dict(integratedLUFS=value('I'),rangeLU=value('LRA'),truePeakDb=value('Peak'))
    assert info['truePeakDb']<0
    return info


variants={'demo.html':'2026-12-18-pack','ebb-tide.html':'2026-12-18-ebb-tide-items'}
games={k:digest(ROOT/k) for k in variants}
subprocess.run(['node','assemble.cjs','--check'],cwd=ROOT,check=True)
inputs={}
for game,folder in variants.items():
    stamp=re.search(r'name="bloodletting-audio-input" content="(\w+)"',(ROOT/game).read_text(encoding='utf8'))
    assert stamp and stamp[1]==digest(SCENES/folder/'demo.html')
    inputs[game]=dict(source=folder+'/demo.html',sha256=stamp[1],outputSha256=games[game],
                      bytes=(ROOT/game).stat().st_size)

clips=sorted((ROOT/'assets').glob('*/*.ogg'))
counts={k:sum(c.parent.name==k for c in clips) for k in ['music','beds','fx']}
meters=read('meters')
tracks=meters.pop('tracks')
assert set(tracks)=={c.stem for c in clips}
for c in clips:
    row=tracks[c.stem]
    row['category']=c.parent.name
    row['sha256']=digest(c)
meters.update(files=counts,totalBytes=sum(c.stat().st_size for c in clips),
    musicSeconds=sum(tracks[c.stem]['seconds'] for c in clips if c.parent.name=='music'),
    peak4xDb=max(t['peak4xDb'] for t in tracks.values()),
    maxJoinDb=max(t['boundaryDiffDb'] for t in tracks.values() if 'boundaryDiffDb' in t),
    maxRelativeStep=max(t['relativeStep'] for t in tracks.values() if 'relativeStep' in t),
    minCorrelation=min(t['stereo'] for t in tracks.values()))
assert max((ROOT/'assets').glob('*/*.ogg'),key=lambda p:p.stat().st_mtime).stat().st_mtime <= (TMP/'meters.json').stat().st_mtime

browsers={name:read('checks-'+name) for name in ['chrome','edge']}
for r in browsers.values():
    assert r.pop('sha256')==games and r['inputAndEventsMatch'] and r['library']==counts
    assert all(len(r['canvas'][game])==9 for game in variants)
    assert r['manualStarts']==3 and r['observerFixtures']['wrappedInBrowser']

journeys={}
observed=set()
for name in ('elite-motion','pacts-motion','loss-motion','shop-reduced','ebb-reduced'):
    r=read(name)
    assert r.pop('input')==games[r['game']] and r['restarted'] and r['exportMatch'] and r['offline']
    a=r['audio']
    assert sorted(a['active'])==['soundings','strait'] and a['count']==1 and .05<a['peak']<1
    assert r['battles'][-1]['win']==(r['route']!='loss')
    a.pop('pending')
    a.pop('loops')
    observed.update(a['names'])
    journeys[name]=r

for browser,checks in browsers.items():
    missing=set(tracks)-observed-set(checks['checkedSignals'])
    assert not missing,(browser,missing)

movie=RECORD/'first-battle.mp4'
reel=read('reel')
assert reel['sha256']==games['demo.html'] and digest(movie)==reel['videoSha256']
reel['streams']=video_info(movie)
reel['measuredAAC']=reel_levels(movie)
assert reel['pcmMatch'] and reel['netFrameDrift']==0
reel['cues'].sort()
result=dict(baseline=digest(SCENES/'2026-12-18-baseline/index.html'),builds=inputs,
    meter=meters,journeyCount=len(journeys),battleCount=sum(len(r['battles']) for r in journeys.values()),
    heardInJourneys=sorted(observed),notObservedInJourneys=sorted(set(tracks)-observed),
    routes=journeys,browserChecks=browsers,reel=reel,clips=tracks)
out=RECORD/'audio-checks.json'
out.write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print(out)
print(meters)
print('Recorded mix',reel['measuredAAC'])
print(result['battleCount'],'battles,',len(observed),'sounds in journeys. Not observed:',result['notObservedInJourneys'])
