"""Export the overview sheet and decision panel through Microsoft Edge from the project root."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ui=Path("explorations/EXP-007-ui-wireframes").resolve()
with sync_playwright() as api:
    b=api.chromium.launch(channel='msedge',headless=True)
    p=b.new_page(viewport={'width':1700,'height':970})
    uri=(ui/'index.html').as_uri()
    p.goto(uri+'#sheet')
    p.evaluate("async()=>await Promise.all([...document.images].map(x=>x.decode()))")
    p.locator(".sheet").screenshot(path=ui/'overview.png')
    p.goto(uri+'#trial/1/time')
    p.wait_for_selector('.board .art')
    p.set_viewport_size({'width':1600,'height':900})
    p.goto((ui/'svg'/'trial-1.svg').as_uri())
    p.screenshot(path=ui/'trial.png')
    b.close()
