"""Rebake the court art with the T-079 modeller and the r3 display plate."""
import base64
import json
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
ink = "a6bc1a6c28919f99d9cda6e1fd69e2f0909e39d2:explorations/EXP-017-item-pixels/prototypes/ink-depth/"
r3 = "e39d02e6669eb440fed40f9fe630de911ac307a1:prototypes/first-act/release-20261221-r3/"


def read(ref):
    return subprocess.check_output(["git", "show", ref], cwd=here).decode()


plate = json.loads(read(r3+"legacy-plates.json"))["VSL-0003"]["orbit"]
source = read(ink+"mesh.js")+read(ink+"render.js")+(here/"flask-model.js").read_text("utf8")
with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(offline=True)
    data = page.evaluate("()=>{"+source+"\nreturn bakeFlask()}")
    browser.close()
(here/"flask.png").write_bytes(base64.b64decode(data.split(",")[1]))
(here/"spout-r3.webp").write_bytes(base64.b64decode(plate))
