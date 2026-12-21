"""Read the new words during two actual fights. No writes to combat state."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
evidence = here / 'records' / 'mechanics'
evidence.mkdir(exist_ok=True)
source = here.parent / 'T-066-scene-art/records/2026-12-18-ebb-tide-items/play.py'
spec = spec_from_file_location('ebb_play', source)
ui = module_from_spec(spec)
sys.argv = [str(source), 'mechanics', '1280']
spec.loader.exec_module(ui)
ui.prefix = str(evidence / 'combat')


def read_battle():
    page = ui.p
    for kit in ('bell', 'bloom'):
        page.goto((source.parent / 'demo.html').as_uri() + '?seed=24&shelf')
        page.click('[data-id="' + kit + '"]')
        page.click('#toBoss' if kit == 'bell' else '#toBag')
        page.wait_for_selector('[data-key="ready"]')
        page.wait_for_function("!Front.active&&!anim&&state.screen==='arrange'", timeout=18000)
        ui.key('ready')
        if kit == 'bell':
            page.wait_for_selector('#duel')
            ui.check("Voyage.run.node.id==='8A'")
            page.wait_for_function("Voyage.run.game.foe.groups.some(g=>g.at)", timeout=20000)
            ui.fire(3, 5)
            strip = page.frames[-1].locator('.tideReport').filter(has_text='钟声')
            strip.wait_for(timeout=2500)
            text = strip.inner_text()
            assert '悬钟 2 口' in text and '钟声 2 点 · 剩 1 口' in text, text
            ui.note(kit, text)
            page.screenshot(path=evidence / 'combat-bell.png')
        else:
            ui.enter('1A')
            ui.at(11.08)
            ui.fire(3, 5)
            page.mouse.move(*ui.pt(1, 1))
            page.mouse.down(button='right')
            try:
                strip = page.frames[-1].locator('.focusStrip')
                strip.wait_for(timeout=2500)
                text = strip.inner_text()
                assert '白蟹兰' in text and '已开花' in text and '含苞' in text, text
                assert '照射 1 件' in text and '开花　开花' not in text, text
                ui.note(kit, text)
                page.screenshot(path=evidence / 'combat-bloom.png')
            finally:
                page.mouse.up(button='right')
            ui.fire(4, 1)
            strip = page.frames[-1].locator('.tideReport').filter(has_text='花已凋谢')
            strip.wait_for(timeout=2500)
            ui.note('spent', strip.inner_text())
            ui.check("Voyage.run.game.events.some(e=>!e.side&&e.type==='fire'&&e.shield===11)")


ui.studies = read_battle
ui.snap = lambda name: None
ui.main()
