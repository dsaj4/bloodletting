"""Render the review edit straight from R8. No audio, interpolation, image inputs or scene retiming."""
import json
import os
from pathlib import Path
import shutil
import subprocess
from playwright.sync_api import sync_playwright
from proofs import ARG, ROOT, SCRATCH, unpack

FPS = 24
PROGRAM = ['hands','flow','bone','ward','claw']
INIT = """name=>{
  const c=document.createElement('canvas');
  c.width=1024;c.height=576;
  const open=name==='hands';
  const scene=open?Vespers.createOpening(c):Vespers.createBattleStudy(c);
  window.paint=t=>{
    if(open)scene.render(t,0);
    else scene.render(name,t,name==='flow'?'detail':'table');
    if(c.width!==1024 || c.height!==576)throw new Error('Unexpected frame size');
    return c.toDataURL('image/png');
  };
  return open?scene.duration:scene.lengths[name];
}"""

def binary(name):
    exe = shutil.which(name)
    if exe:
        return exe
    path = Path(os.getenv('LOCALAPPDATA','')) / 'Microsoft/WinGet/Links' / (name+'.exe')
    if not path.is_file():
        raise FileNotFoundError(name)
    return str(path)

def render():
    SCRATCH.mkdir(exist_ok=True)
    movie = SCRATCH / 'vespers.mp4'
    cmd = [binary('ffmpeg'),'-hide_banner','-loglevel','error','-y','-f','image2pipe',
           '-vcodec','png','-framerate',str(FPS),'-i','pipe:0','-an','-c:v','libx264',
           '-threads','4','-preset','medium','-crf','12','-pix_fmt','yuv420p',
           '-vf','scale=out_color_matrix=bt709:out_range=tv',
           '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
           '-movflags','+faststart','-metadata','title=Bloodletting · 暮祷 / R8',str(movie)]
    frames = 0
    clips = []
    with sync_playwright() as pw, subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        browser = pw.chromium.launch(**ARG)
        for name in PROGRAM:
            p = browser.new_page(offline=True,service_workers='block')
            p.add_script_tag(content=(ROOT/'play/vespers.js').read_text('utf-8'))
            seconds = p.evaluate(INIT,name)
            count = round(seconds*FPS)
            clips.append(dict(clip=name,frame=frames,start=round(frames/FPS,4),frames=count))
            print(name,frames,count,flush=True)
            for i in range(count):
                data = unpack(p.evaluate('t=>paint(t)', i/FPS))
                proc.stdin.write(data)
            frames += count
            p.close()
        browser.close()
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError('encoding failed')
    meta = subprocess.check_output([binary('ffprobe'),'-v','error','-select_streams','v:0',
             '-show_entries','stream=codec_name,width,height,nb_frames,r_frame_rate,duration',
             '-of','json',str(movie)])
    stream = json.loads(meta)['streams'][0]
    print(stream,flush=True)
    assert stream['codec_name']=='h264' and stream['r_frame_rate']==str(FPS)+'/1'
    assert stream['width']==1024 and stream['height']==576 and int(stream['nb_frames'])==frames
    subprocess.run([binary('ffmpeg'),'-v','error','-xerror','-i',str(movie),'-f','null','-'],check=True)
    movie.replace(ROOT/'vespers.mp4')
    (ROOT/'proofs/reel.json').write_text(json.dumps(dict(stream=stream,clips=clips),indent=2)+'\n','utf-8')

if __name__ == '__main__':
    render()
