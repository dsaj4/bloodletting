"""Rebuild the stable act1-20261225-r4 page from pinned r3 and T-082 sources."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys

HERE = Path(__file__).resolve().parent
R3 = HERE.parent / "release-20261221-r3"
R3_SHA = "c04309234be316fcee1adc7b801998e43ff49edcca9c5337640447037406d4b3"


def build(out):
    source = R3 / "dist/public/index.html"
    if hashlib.sha256(source.read_bytes()).hexdigest() != R3_SHA:
        raise ValueError("Pinned r3 input does not match")
    subprocess.run(
        [sys.executable, "-B", str(HERE / "src/build.py"), str(R3 / "dist")],
        check=True,
    )
    data = (HERE / "src/play.html").read_bytes()
    expected = json.loads((HERE / "sha256.json").read_bytes())["public/index.html"]
    digest = hashlib.sha256(data).hexdigest()
    if digest != expected:
        raise ValueError(f"Unexpected r4 output {digest}")
    target = Path(out) / "public/index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    print(target, len(data), digest)


if __name__ == "__main__":
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "dist")
