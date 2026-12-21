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
start = html.index("function start(kind,duration,data,done){")
end = html.index("function choose(key,kbd=", start)
part = html[start:end]


def patch(old, new):
    global part
    if part.count(old) != 1:
        raise ValueError(old)
    part = part.replace(old, new)


# Reuse the original sail path, seal and curtain. Only its progress pauses.
patch("    Journey.pass(state,id);return", """    if(quiet){Journey.pass(state,id);return}
    const sailSeconds=.96, holdSeconds=.69;
    start('sail',sailSeconds+holdSeconds,{to:id,holdSeconds},()=>Journey.pass(state,id));
    return""")
patch("  ActEvents.motion(anim,state,quiet);",
      "  if(!anim.holdSeconds)ActEvents.motion(anim,state,quiet);")
patch("      if(anim.kind==='pour')Fracture.sound", """      if(anim.holdSeconds){
        // Hold at full light before the original curtain closes. Water and sparks keep moving.
        const sail=anim.duration-anim.holdSeconds, elapsed=time-anim.from;
        const held=Math.min(anim.holdSeconds,Math.max(0,elapsed-.7*sail));
        anim.p=clamp((elapsed-held)/sail);
      }
      if(anim.kind==='pour')Fracture.sound""")
target = here / "play.html"
output = (html[:start] + part + html[end:]).encode()
target.write_bytes(output)
print(target, hashlib.sha256(output).hexdigest())
