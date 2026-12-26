"""Run handoff regressions against this build, keeping scratch output here."""
from pathlib import Path
import sys,os
here=Path(__file__).resolve().parent
source=here.parent/'2026-12-18-direct'/'check.py'
test=source.read_text(encoding='utf8')
# This offline build includes the December scene controls. The selected option
# takes a double click. A third click can land on the new "again" button.
def current_keys(text):
 text=text.replace("?seed=24","?seed=24&classic=1")
 start=text.index('def key(*keys):')
 end=text.index('        assert not errors, errors',start)
 return text[:start]+'''def key(*keys):
    for index,name in enumerate(keys):
        if name=='forge' and read("state.counter==='forge'"):
            name='again'
        target=p.locator('[data-key="'+name+'"]').first
        if name=='pay':
            if index==0:p.locator('#ui :is(.stock,.upgrade)[aria-pressed=true]').dblclick(delay=38)
        elif keys[index+1:index+2]==('pay',):target.dblclick(delay=38)
        else:target.click()
'''+text[end:]
assert 'helpers,runner=text.split(' in test
test=test.replace("helpers,runner=text.split(","text=current_keys(text)\nhelpers,runner=text.split(")
exec(compile(test,str(source),'exec'))
