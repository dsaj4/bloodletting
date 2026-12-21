"""Build the standalone EXP-019 comparison from the exact audible release."""
from pathlib import Path
import hashlib
import json
import sys

here = Path(__file__).resolve().parent
release = here.parents[1] / "prototypes/first-act/release-20261221"
source = Path(sys.argv[1]) / "public/index.html"
raw = source.read_bytes()
expected = json.loads((release / "sha256.json").read_bytes())["public/index.html"]
if hashlib.sha256(raw).hexdigest() != expected or not expected.startswith("1d76ce4dde04af8f"):
    raise ValueError("Expected act1-20261221-r1 with sound")
html = raw.decode()
start = html.index("const Estuary=(()=>{")
end = html.index("  function ruler(", start)
part = html[start:end]


def patch(old, new):
    global part
    if part.count(old) != 1:
        raise ValueError(old)
    part = part.replace(old, new)


patch("  function glyph(", (here / "landing.js").read_text(encoding="utf8").rstrip() + "\n  function glyph(")
patch("const hot=open||active;", "const study=landingLights&&!travel, hot=open||active&&!study;")
patch("const v=active?1:", """const v=study&&!open&&!here
        ? (active?.82:(old?.43:.54)*ease((z-.265)/.215))
        : active?1:""")
patch("bob-(active?2:0)", "bob-(active&&hot?2:0)")
patch("if(open)alpha(active?.94:.52", "if(study&&open)landing(water,scale,active);\n          if(open)alpha(active?.94:study?.78:.52")
patch("if(active)both(()=>{", "if(active&&(!study||open))both(()=>{")
target = here / "play.html"
output = (html[:start] + part + html[end:]).encode()
target.write_bytes(output)
print(target, hashlib.sha256(output).hexdigest())
