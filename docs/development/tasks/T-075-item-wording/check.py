"""Offline wording checks. Run with Python + Playwright + Chrome. No game-state injection."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import subprocess
import sys

here = Path(__file__).resolve().parent
items = here.parent / "T-066-scene-art/records/2026-12-18-ebb-tide-items"
audio = here.parents[3] / "workspaces/audiovisual-interaction/ui/audio/ebb-tide.html"
cards = json.loads(subprocess.check_output(
    ["node", "-e", "console.log(JSON.stringify(require('./catalog.cjs')))"], cwd=items))
assert len(cards) == 56
terms = {term["key"] for card in cards for term in card["terms"]}
errors = []


def capture(page, tag):
    if "--capture" in sys.argv:
        out = here / "records" / "plain"
        out.mkdir(exist_ok=True)
        page.screenshot(path=out / (tag + ".png"))


def page_at(browser, width):
    page = browser.new_page(offline=True, viewport={"width": width, "height": width * 9 // 16},
                            reduced_motion="reduce")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url[:80]) if not r.url.startswith(
        ("file:", "data:", "blob:")) else None)
    page.set_default_timeout(16000)
    return page


def shelf(page, source, width):
    page.goto(source.as_uri() + "?seed=24&shelf")
    page.wait_for_selector("#ebbShelf[open]")
    rows = page.evaluate("""() => {
      const a=document.querySelector('#ebbShelf aside'),rows=[];
      for(const type of ['V','R']){
        document.querySelector('[data-type="'+type+'"]').click();
        for(const item of document.querySelectorAll('#ebbList button')){
          item.click();
          const terms={},over=[];
          for(const term of a.querySelectorAll('button.term')){
            term.click();
            const name=term.dataset.term;
            if(a.querySelector('.termNote b').textContent!==name)throw new Error(item.dataset.id);
            terms[name]=a.querySelector('.termNote div').textContent;
            if(a.scrollHeight>a.clientHeight+1||a.scrollWidth>a.clientWidth+1)over.push(name);
          }
          rows.push([item.dataset.id,a.querySelector('.shelfText').textContent,terms,over]);
        }
      }
      return rows;
    }""")
    assert len(rows) == len(cards)
    for card, (item, desc, explained, over) in zip(cards, rows):
        assert item == card["id"] and desc == card["desc"], item
        assert not over, (item, over, width)
        assert explained == {t["key"]: t["full"] for t in card["terms"]}, (item, explained)
    page.fill("#ebbShelf input", "剥壳")
    count = page.locator("#ebbList button").count()
    assert count == sum("剥壳" in c["desc"] for c in cards)
    page.fill("#ebbShelf input", "传递")
    assert page.locator("#ebbList button").count() == 7
    if source.name == "demo.html":
        page.click('[data-id="VSL-0015"]')
        capture(page, "transfer-" + str(width))
        page.locator('.shelfText [data-term="下游"]').first.click()
        assert page.locator(".termNote b").text_content() == "下游"
    print(source.name, width, "shelf", len(rows), "terms", len(terms), "search", count, flush=True)


def bag(page, card, width):
    item = card["id"]
    page.locator('[data-type="' + item[0] + '"]').click()
    page.locator('[data-id="' + item + '"]').click()
    if item == "VSL-0046" and width == 1280:
        capture(page, "shelf")
    if item == "RLC-0005" and width == 960:
        capture(page, "mirror-shelf")
    page.click("#toBag")
    page.wait_for_selector('[data-key="ready"]')
    page.wait_for_function("state.screen==='arrange'&&state.details&&!anim")
    picked = page.evaluate("state.picked")
    assert picked.startswith(item + "~")
    label = page.locator('[data-key="' + picked + '"]').get_attribute("aria-label")
    assert card["desc"] in label, (item, label)
    if item == "VSL-0046" and width == 1280:
        capture(page, "bow")
    if item == "RLC-0005" and width == 960:
        capture(page, "mirror-bag")
    page.click("#ui .ebbRead")
    panel = page.locator("#ebbHelp[open]")
    panel.wait_for()
    assert panel.locator("h2").text_content() == card["name"]
    assert panel.locator(".sheetLines").text_content() == card["desc"]
    assert set(panel.locator("dd").all_text_contents()) == {t["full"] for t in card["terms"]}
    assert panel.locator("p").text_content() == card["note"]
    if item == "VSL-0046" and width == 1280:
        capture(page, "in-game")
    page.keyboard.press("Escape")
    panel.wait_for(state="hidden")
    assert page.evaluate("state.picked") == picked
    assert not errors, errors


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width, item in [(1280, "VSL-0046"), (960, "RLC-0005")]:
        page = page_at(browser, width)
        shelf(page, items / "demo.html", width)
        bag(page, next(c for c in cards if c["id"] == item), width)
        if "--all" in sys.argv and width == 960:
            for index, card in enumerate(cards):
                if card["id"] != item:
                    page.goto((items / "demo.html").as_uri() + "?seed=24&shelf")
                    bag(page, card, width)
                if (index + 1) % 8 == 0:
                    print("bag", index + 1, flush=True)
        page.close()
    if "--audio" in sys.argv:
        page = page_at(browser, 1280)
        shelf(page, audio, 1280)
        bag(page, cards[1], 1280)
        page.close()
    browser.close()
assert not errors, errors
print("OK")
