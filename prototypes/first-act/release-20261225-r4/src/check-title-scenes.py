"""Capture two phases of the lake and ruined chapel titles at the same resolution."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
out = here.parents[1] / ".tmp/exp019"
out.mkdir(parents=True, exist_ok=True)
def compare(browser, scene, suffix, boxes):
    page = browser.new_page(viewport=dict(width=1280, height=720), offline=True,
                            reduced_motion="reduce")
    page.goto((here / "play.html").as_uri()+suffix)
    page.wait_for_function("Front.active")
    readings = []
    phases = [(0, "before"), (1.25, "after")]
    if scene == "idle":
        phases = [(7.5, "shade"), (2.5, "shine"), (0, "rest"), (.28, "beat"), (.54, "echo")]
    for t, name in phases:
        levels = page.evaluate("""([t,boxes])=>{
          const ctx=$('chapel').getContext('2d');
          TitleTide.paint(ctx,t,'',0);
          function brightness(x,y,w,h){
            const box=[x,y,w,h].map(n=>Math.round(n*2.4));
            const {data}=ctx.getImageData(...box);
            let sum=0;
            for(let i=0;i<data.length;i+=4)sum+=data[i]+data[i+1]+data[i+2];
            return Math.round(sum/(box[2]*box[3]*3))
          }
          return boxes.map(box=>brightness(...box));
        }""", [t, boxes])
        print(name, levels)
        readings.append(levels)
        page.screenshot(path=out/f"{scene}-{name}.png")
    if scene == "idle":
        dark, lit, rest, beat, echo = readings
        assert 25 > lit[0]-dark[0] > lit[1]-dark[1] > 0
        assert len({sample[2] for sample in readings}) == 1
        assert beat[3] > echo[3] > rest[3]
        page.context.close()
        return
    dark, lit = readings
    # The moon in the interior has its own slow halo. Its change should be
    # smaller than the light cast by the rose, not a full-frame flash.
    assert lit[0]-dark[0] > lit[1]-dark[1] > abs(lit[2]-dark[2])
    if scene == "drowned":
        assert lit[2] == dark[2]
    page.context.close()


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    # Rose or shaft of light, reflection or projected panes, moon.
    compare(browser, "drowned", "?title=6", [[297,59,44,44],[297,135,44,46],[250,40,20,20]])
    compare(browser, "ruins", "?title=7", [[310,45,22,22],[323,193,32,21],[270,26,13,12]])
    compare(browser, "nave", "?title=8", [[296,67,28,26],[260,156,50,22],[246,31,10,10]])
    compare(browser, "clerestory", "?title=9", [[290,60,31,29],[254,157,67,25],[253,36,10,10]])
    compare(browser, "idle", "", [[290,60,31,29],[254,157,67,25],[253,36,10,10],[284,99,12,12]])
    browser.close()
