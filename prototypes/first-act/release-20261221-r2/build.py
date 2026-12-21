"""Compose the first act from the pinned r1 release and the three reviewed inputs."""
from pathlib import Path
import base64
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from typography import patch as typeset, once

HERE = Path(__file__).resolve().parent
R1 = HERE.parent / 'release-20261221'
SOURCE = '1d76ce4dde04af8fb223410d4cf8822e375d1e2892f72802f2e88fa609756a04'


def motion(page):
    here = HERE / 'motion'
    bank = json.loads(re.search('const ActBank=(.*);', page)[1])
    audio = {k: base64.b64encode((here/'sound'/(k+'.wav')).read_bytes()).decode()
             for k in ['bottle','chain','crack']}

    # Edit only the arrival painter inside the embedded game.
    m = re.search('const DuelSheet=(.*);',page)
    original = duel = json.loads(m[1])
    start = duel.index(' function ridge(s){',duel.index('function digit(pose'))
    end = duel.index(' for(let i=1;i<3;i++){\n  fill(inner?',start)
    duel = duel[:start]+(here/'fingers.js').read_text(encoding='utf8')+duel[end:]
    start = duel.index('const grip=[',duel.index('function digit(pose'))
    end = duel.index('const seconds=6.4;',start)
    duel = duel[:start]+(here/'hands.js').read_text(encoding='utf8')+duel[end:]
    duel = once(duel,'M-8.6 -3L-6 -4.25 -1 -4 2.56 -3 3.5 .15 2 2 -6 2 -8.8 .57Z',
                'M-8.3 -1Q-8 -4.6 -3 -4.35L2 -3Q4 -.5 2.6 1.4Q-7 4 -8.3 -1Z')
    duel = once(duel,
        'if(seal)engravedRing((pts[1][0]+pts[2][0])*.5,(pts[1][1]+pts[2][1])*.5,theta[1],r[1],foe);',
        'if(seal)engravedRing(...edge(0,.61*Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]),0),theta[0],r[1],foe);')
    def js(value):
        return json.dumps(value,ensure_ascii=False).replace('</',r'<\/')

    # Bound edits to the hand painter and the impact loop.
    a = original.index('function digit(pose')
    # The wrist leaves on an arc after the bottle or chain takes the load.
    duel = once(duel,'-3*flex,1.1*clang-11*flex+12*away-7*sin(away*PI),-.12*flex+.32*away',
                '-4*flex,1.7*clang-16*flex+10*away-11*sin(away*PI),-.08*flex+.24*away')
    duel = once(duel,'const relax=soft(loose,.018,.509);',
                'const relax=soft(loose,.066,.428);')
    duel = once(duel,'-9*relax-202*away,7.48*relax+9.5*sin(PI*away)-15*away,angle*l.d-.041*relax-.165*away',
                '-5*relax-206*away,14*relax+10*sin(PI*away)-13*away,angle*l.d+.055*relax-.215*away')
    b = original.index('const shade=q=>soft(q,.032,.187);',a)
    assert original[:a] == duel[:a] and duel.endswith(original[b:])
    # The final hit used to repaint the canvas over the upright cracks.
    # Let the existing breach loop paint the live hit underneath the pane.
    tail = original[b:]
    updated = once(tail,'function breach(muted){','function breach(muted,renderHit){')
    updated = once(updated,'    ctx.drawImage(original,0,0);',
                   '    if(!renderHit)ctx.drawImage(original,0,0);')
    updated = once(updated,'    if(t>1.08||!canvas.isConnected)return;',
                   '    if(t>1.08||!canvas.isConnected)return;\n    if(renderHit)renderHit(ms);')
    updated = once(updated,'  function followImpact(f){','  function followImpact(f,shared=false){')
    updated = once(updated,'if(age<1.045)requestAnimationFrame(render)',
                   'if(!shared&&age<1.045)requestAnimationFrame(render)')
    updated = once(updated,'    requestAnimationFrame(render)\n  }\n\n  function advance(t,merge=false)',
                   '    if(shared)return render;\n    requestAnimationFrame(render)\n  }\n\n  function advance(t,merge=false)')
    updated = once(updated,'      if(run.report.win&&!host.quiet)Art.breach(muted);\n      host.finished(muted);\n      followImpact(f)',"      const shared=run.report.win&&!host.quiet&&run.node.type!=='boss';\n      if(run.report.win&&!host.quiet)Art.breach(muted,shared?followImpact(f,true):null);\n      host.finished(muted);\n      if(!shared)followImpact(f)")

    duel = duel[:-len(tail)] + updated
    page = once(page,m[0],'const DuelSheet='+js(duel)+';')
    # Replace buffers in place. No AB variants or replay driver.
    for name,data in audio.items():
        bank[name]=['fx',data]
    for name,ext in [('ready','wav'),('vein','ogg'),('activate','wav')]:
        data=base64.b64encode((here/'sound'/f'{name}.{ext}').read_bytes()).decode()
        bank[name]=[bank[name][0] if name in bank else 'fx',data]
    page = once(page,re.search('const ActBank=(.*);',page)[0],
                'const ActBank='+json.dumps(bank,separators=(',',':'))+';')
    # Player fire is emitted only by a successful game.click. Leave skill timing intact.
    page = once(page,"        fx(weapon,{key:who(weapon)","        if (!e.side && ActBank.activate) fx('activate',{pan,gap:0,priority:-1});\n        fx(weapon,{key:who(weapon)")

    page = once(page,"'sleeve','bottle','hook'","'sleeve','bottle','hook','chain'")
    # Reactivate the existing paneBreak.chip cue only for the upright pane.
    page = once(page, "const chip=terminal=>Foley.play", "const chip=terminal=>!terminal && ActBank.crack\n    ? ActAudio.fx('crack',{pan:.43, priority:3})\n    : Foley.play")
    page = once(page,"warm('sluice','warn'", "if(ActBank.activate) warm('activate');\n    if(ActBank.crack) warm('crack');\n    warm('sluice','warn'")
    for t in ['3.99','4.46']:
        page=once(page,"["+t+",'hook'","["+t+",'chain'")
    return page


def scenes(html):
    here = HERE / 'scene'
    start = html.index("function start(kind,duration,data,done){")
    end = html.index("function choose(key,kbd=", start)
    part = html[start:end]


    def patch(old, new):
        nonlocal part
        if part.count(old) != 1:
            raise ValueError(old)
        part = part.replace(old, new)


    # Reuse the original sail path, seal and curtain. Only its progress pauses.
    patch("    Journey.pass(state,id);return", "    if(quiet){Journey.pass(state,id);return}\n    const sailSeconds=.96, holdSeconds=.69;\n    start('sail',sailSeconds+holdSeconds,{to:id,holdSeconds},()=>Journey.pass(state,id));\n    return")
    patch("  ActEvents.motion(anim,state,quiet);",
          "  if(!anim.holdSeconds)ActEvents.motion(anim,state,quiet);")
    patch("      if(anim.kind==='pour')Fracture.sound", "      if(anim.holdSeconds){\n        // Hold at full light before the original curtain closes. Water and sparks keep moving.\n        const sail=anim.duration-anim.holdSeconds, elapsed=time-anim.from;\n        const held=Math.min(anim.holdSeconds,Math.max(0,elapsed-.7*sail));\n        anim.p=clamp((elapsed-held)/sail);\n      }\n      if(anim.kind==='pour')Fracture.sound")
    # Only replace the cover painter. The original manual shares this canvas.
    html = html[:start] + part + html[end:]
    title = (here / 'title.js').read_text(encoding='utf8')
    css = (here / 'title.css').read_text(encoding='utf8')
    html = once(html, '</head>', '<style>\n'+css+'\n</style></head>')
    html = once(html, 'const Front=(()=>{', title+'\nconst Front=(()=>{')
    html = once(html, 'Chapel.paint(t,focus,progress,ring,sw,pull);',
                        '''LowTide.paint(paint,t,focus,progress);
            cover.style.opacity=1-ease((progress-.12)/.63);''')
    html = once(html, 'const dy=43*Math.max(ease(progress*5),pull);',
                        'const dy=10*Math.max(ease(progress*5),pull);')
    return html


def compose(raw):
    if hashlib.sha256(raw).hexdigest() != SOURCE:
        raise ValueError('Wrong base, expected the r1 sound release')
    page = motion(raw.decode())
    # Apply typography to both documents before inserting the chapel.
    i = page.index('const DuelSheet=') + len('const DuelSheet=')
    duel, end = json.JSONDecoder().raw_decode(page, i)
    wrapper = typeset(page[:i] + '@@DUEL@@' + page[end:], False)
    child = json.dumps(typeset(duel, True), ensure_ascii=False).replace('</', r'<\/')
    html = once(scenes(wrapper), '@@DUEL@@', child)
    return once(html,'act1-20261221-r1','act1-20261221-r2').encode()


if __name__ == '__main__':
    if len(sys.argv) not in (2,3) or not __debug__:
        sys.exit('python -B build.py <output directory> [pinned r1 index.html]')
    with tempfile.TemporaryDirectory() as tmp:
        if len(sys.argv)==3:
            base=Path(sys.argv[2])
        else:
            subprocess.run([sys.executable,'-B',R1/'build.py',Path(tmp)/'base'],check=True)
            base=Path(tmp)/'base/public/index.html'
        data=compose(base.read_bytes())
    hashes={'public/index.html':hashlib.sha256(data).hexdigest()}
    lock=HERE/'sha256.json'
    if lock.exists() and hashes!=json.loads(lock.read_bytes()):
        raise ValueError('Output mismatch')
    target=Path(sys.argv[1])/'public/index.html'
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(data)
    print(len(data),hashes)
