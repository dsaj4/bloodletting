"""Run the original direct-entry routes against the current standalone Demo."""
from pathlib import Path
source=Path(__file__).resolve().parent.parent/'2026-12-18-direct'/'check.py'
# The shared runner uses this file's location for both demo.html and scratch space.
exec(compile(source.read_text(encoding='utf8'),str(source),'exec'))
