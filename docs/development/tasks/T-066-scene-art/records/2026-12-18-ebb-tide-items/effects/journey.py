"""Reuse the existing player-input tests. Keep these results separate from the original trip."""
import sys,os
from pathlib import Path
here=Path(__file__).resolve().parent
source=here.parent/'play.py'
os.environ.update(TEMP=str(here.parent/'scratch'),TMP=str(here.parent/'scratch'),NODE_DISABLE_COMPILE_CACHE='1')
text=source.read_text(encoding='utf8')
assert text.count("root/(prefix+")==3
text=text.replace("root/(prefix+","proofs/(prefix+")
text=text.replace('root=Path(__file__).resolve().parent','root=Path(__file__).resolve().parents[1]\nproofs=root/"effects"')
# Keep the same real-time interactions; logs and copies of continuity checks
# belong here. Only the original study chooses screenshots for its own index.
text=text.replace("p.screenshot(path=proofs/(prefix+'-'+tag+'.png'))", """where=proofs if tag in ('handoff','pour','end','join','error') else tmp
 p.screenshot(path=where/(prefix+'-'+tag+'.png'))""")
if '--animated' in sys.argv:
 text=text.replace("if route=='motion'", "if route in ('motion','run')")
 text=text.replace(' for k in names:', ''' for k in names:
  p.wait_for_function("!anim",timeout=27000)''')
 text=text.replace('p.set_default_timeout(10500)','p.set_default_timeout(21000)')
 text=text.replace("prefix=route+", "prefix='whole-'+route+")
 text=text.replace(" snap('end')", """ if ev("!document.querySelector('#ending').hidden"):p.keyboard.press('Space')
 snap('end')""")
 text=text.replace(' check("Ending.active', ' p.wait_for_function("Ending.active",timeout=22000)\n check("Ending.active')
exec(compile(text,str(source),'exec'))
