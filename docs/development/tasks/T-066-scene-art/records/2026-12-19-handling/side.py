"""Check the extra 2B, 5C and 3C selection layouts with real controls and a gate fixture."""
from playwright.sync_api import sync_playwright
import shots as s

with sync_playwright() as pw:
    s.b=pw.chromium.launch(channel="msedge")
    for node,inspect,shot,numbers in [('2B','gift','blade',[9]),('5C','gift','tide',[12,17]),('3C','hone','court',[5])]:
        p=s.scene()
        p.evaluate("id=>{Voyage.run.open=[id];state.next=[id];Journey.pass(state,id);update()}",node)
        s.wait(1850)
        s.hit(inspect);s.wait(1480)
        if node=='3C':s.hit('VSL-0005~2')
        p.mouse.move(15,15);s.wait(372)
        s.photo(shot)
        s.check('!!document.querySelector(".itemText")')
        assert p.locator('.itemText span').all_text_contents()==p.evaluate('ids=>ids.map(n=>BL.cards[n].desc)',numbers)
        p.close()
    s.b.close()
assert not s.errors,s.errors
