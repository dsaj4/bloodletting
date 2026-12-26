"""Lay out offline captured frames. No content is redrawn for these sheets."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    page=b.new_page(viewport=dict(width=1680,height=680),offline=True)
    tide='--tide' in sys.argv
    loot='--loot' in sys.argv
    folder='loot' if loot else 'tide' if tide else 'pack'
    if not (ROOT/folder/'proofs'/'frames').is_dir():
        raise SystemExit('Run python tools/'+folder+'-check.py --capture first')
    for sheet in (['spill','pourtone','tracking','widefall','harvest','gifts','surface','step'] if loot else ['crossing','balance','cast','sketches'] if tide else ['bench','loads','tones','sketches','size']):
        page.goto('about:blank')
        if sheet=='cast':
            page.set_viewport_size(dict(width=3400 if loot else 2800,height=800))
            path,mark='src/bench.html','still'
        elif sheet=='sketches':
            page.set_viewport_size(dict(width=1120,height=758 if tide or loot else 700))
            path,mark=folder+'/studies.html',''
        else:
            page.set_viewport_size(dict(width=2240 if sheet in ['six','pourtone'] else 1320 if sheet in ['tones','size','balance','surface','tracking'] else 1680,height=450))
            path,mark='tools/plates.html',sheet
        page.goto((ROOT/path).as_uri()+'#'+mark)
        broken=page.evaluate('Array.from(document.images).filter(i=>!i.naturalWidth).map(i=>i.src)')
        if broken:raise RuntimeError('Missing '+sheet+' frames: '+str(broken))
        page.screenshot(path=ROOT/folder/'proofs'/(sheet+'.png'),full_page=True)
    b.close()
