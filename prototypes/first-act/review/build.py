"""Make a single-file review player for a pinned first-act build."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / 'release-20261225-r4'
VERSION = 'act1-20261225-r4'
LOG = HERE.parents[2] / 'docs/development/tasks/T-076-demo-coordination/records/2026-12-21-r3/journey-battle.json'
SHA = 'ece40f0d3a6a9e4ccb56e40fd65840546f30efc04e9c69c3c3437b42e96e7633'


def read(name):
    return (HERE / name).read_text(encoding='utf8')


def once(s, old, new):
    if s.count(old) != 1:
        raise ValueError('Check review anchor: ' + old[:60])
    return s.replace(old, new)


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def read_r4():
    source = BASE / 'dist/public/index.html'
    if source.is_file():
        raw = source.read_bytes()
    else:
        # Older builds generate several comparison pages next to the scripts.
        # Keep those and the intermediate r3 outside the release directories.
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            r3 = BASE.parent / 'release-20261221-r3'
            stage = root / r3.name / 'dist'
            subprocess.run([sys.executable, '-B', r3 / 'build.py', stage], check=True)
            copy = root / BASE.name
            shutil.copytree(BASE, copy, ignore=shutil.ignore_patterns('dist', '*.html', '__pycache__'))
            subprocess.run([sys.executable, '-B', copy / 'build.py'], check=True)
            raw = (copy / 'dist/public/index.html').read_bytes()
    if hashlib.sha256(raw).hexdigest() != SHA:
        raise ValueError('Wrong r4 input')
    return raw


def build(raw, *, version=VERSION, expected=SHA, label='r4', tide=False):
    if hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError('Wrong game version. Expected pinned ' + version)
    html = raw.decode()
    start = html.index('const DuelSheet=') + len('const DuelSheet=')
    duel, end = json.JSONDecoder().raw_decode(html, start)
    html = html[:start] + '@@BATTLE@@' + html[end:]

    # Let the desk own only presentation clocks. Keep simulation steps, inputs,
    # rules and both scene painters in the original game.
    def clock(s, host):
        return s.replace('performance.now()', host + '.now()').replace(
            'requestAnimationFrame(', host + '.frame(')
    duel = clock(duel, 'parent.reviewTime')
    duel = once(duel, 'if(!host.quiet)Art.enter(matrices());',
                'if(!host.quiet && !parent.reviewStart.skip)Art.enter(matrices());')
    duel = once(duel, '    advance(0);\n    baseMs=parent.reviewTime.now();',
                '''    const cue=parent.reviewStart;
    const offset=cue.offset || 0;
    if(offset) {
      for(const hit of cue.inputs || []) {
        run.game.advance(hit.t);
        if(!run.game.click(hit.uid)) throw Error('战报输入未命中');
      }
    }
    advance(offset);
    baseMs=parent.reviewTime.now()-offset*1000;
    cue.offset=0;
    cue.skip=false;''')
    duel = once(duel, '  function tick(ms){\n    if(mode()', '''  function tick(ms){
    const cue=parent.reviewStart;
    if(playing && cue.finish && ms-baseMs>=cue.finish.t*1000){
      advance(cue.finish.t,true);
      run.game.click(cue.finish.uid);
      cue.finish=null;
      draw();
    }
    if(mode()''')
    duel = once(duel, '</head>', '''<script>
    window.addEventListener('keydown',e=>parent.parent.desk.key(e),true);
    </script></head>''')
    html = clock(html, 'reviewTime')
    # Fullscreen must include the controls, even when the duel has focus.
    html = html.replace('document.documentElement.requestFullscreen()', 'parent.document.documentElement.requestFullscreen()')
    html = html.replace('document.exitFullscreen()', 'parent.document.exitFullscreen()')
    html = html.replace('document.fullscreenElement', 'parent.document.fullscreenElement')
    html = once(html, 'const dt=Math.min(.1,(now-last)/1000)', 'const dt=Math.min(.2,(now-last)/1000)')
    html = once(html, '    setTimeout(()=>{\n      ActMixer.close();',
                '    reviewTime.after(()=>{\n      ActMixer.close();')
    html = once(html, 'return {unlock, scene, fx, dip, cancel, toggle, set,',
                'return {reviewMute:visibility,unlock, scene, fx, dip, cancel, toggle, set,')
    html = once(html, 'bloodletting.first-act.mix.v1', 'bloodletting.review.mix.v1')
    html = once(html, 'return {show,key,tick,toggleAudio:bell', 'return {enterMap,show,key,tick,toggleAudio:bell')
    # The review picker takes over the optional shelf-to-bag jump.
    html = once(html, "if(quick){", "if(quick && !reviewStart){")
    html = once(html, 'z.subject=!active&&z.inspected?z.inspected.parts[0]:p;',
                'z.subject=!active&&z.inspected?.parts?z.inspected.parts[0]:p;')
    html = once(html, version, version + '-review')
    html = html.replace('new URLSearchParams(location.search)', 'new URLSearchParams(reviewStart.query)')
    html = once(html, '@@BATTLE@@', encode(duel))
    html = once(html, '</head>', '<script>\n' + read('clock.js') + '\n</script></head>')
    html = once(html, '</body>', '<script>\n' + read('scenes.js') + '\n</script></body>')
    shell = read('shell.html').replace('@@LABEL@@', label)
    shell = once(shell, '@@PROFILE@@', encode(dict(version=version, label=label, tide=tide)))
    shell = once(shell, '@@DESK@@', read('desk.js'))
    shell = once(shell, '@@LOG@@', encode(json.loads(LOG.read_bytes())))
    return once(shell, '@@SOURCE@@', encode(html)).encode()


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'dist'
    data = build(read_r4())
    out.mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_bytes(data)
    print(len(data), hashlib.sha256(data).hexdigest())
