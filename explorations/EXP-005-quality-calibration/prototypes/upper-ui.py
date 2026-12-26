"""Offline black-box UI reproduction for T-035. No game state or clock injection."""
import argparse
import json
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--out", type=Path, help="Optional new path for the game's exported JSON")
parser.add_argument("--channel", default="msedge")
args = parser.parse_args()
if args.out and args.out.exists():
    parser.error("Choose a new output path")
root = Path(__file__).resolve().parents[3] / "prototypes" / "first-playable"
route = "1B-2B-3C-4B-5B-6C-7A-8A".split("-")
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=args.channel, headless=True)
    page = browser.new_page(viewport={"width": 1600, "height": 900}, offline=True)
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((root / "index.html").as_uri() + "?seed=24")

    def button(action):
        return page.locator('[data-do="' + action + '"]').first

    def click(action):
        button(action).click()

    click("new")
    for node in route:
        click("go:" + node)
        if node in ("1B", "5B", "8A"):
            click("start")
            deadline = monotonic() + 65
            # Fixed coordinate from the existing 1600 x 900 QA layout. No readiness checks.
            while not button("after").is_visible():
                assert monotonic() < deadline
                page.mouse.click(470, 402)
                page.wait_for_timeout(180)
            print(node, page.locator(".report h2").inner_text(), flush=True)
            if node == "8A" or "胜利" not in page.locator(".report h2").inner_text():
                break
            click("after")
            click("take:0")
        elif node in ("2B", "6C"):
            click("leave")
        elif node in ("3C", "7A"):
            click("rest" if button("rest").is_enabled() else "up:0")
        elif node == "4B":
            click("up:0")
    with page.expect_download() as download:
        click("save")
    payload = download.value.path().read_bytes()
    data = json.loads(payload)
    print(browser.version, data["path"], flush=True)
    for battle in data["battles"]:
        shots = [e["uid"] for e in battle["events"] if e["side"] == 0 and e["type"] == "fire"]
        print(battle["node"], len(battle["inputs"]), shots, round(battle["left"], 2))
        assert shots and set(shots) == {1}
    assert not errors, errors
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open("xb") as file:
            file.write(payload)
    assert data["path"] == route and data["battles"][-1]["win"]
    browser.close()
