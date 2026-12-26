"""Measure omitted plate sensitivity in memory. No changes to film or plates."""
from pathlib import Path
import sys
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import film

groups = {'heart': ['heart', 'cold'], 'bottle': ['jar'], 'objects': ['cup','bone','hand','wing']}
groups['all'] = sum(groups.values(), [])
print("seconds,frame," + ",".join(groups))
for t in [2, 4.5, 8, 10, 14, 17, 18.5, 18.75, 24]:
    i = round(t * film.F)
    base = film.frame(i).astype(np.int16)
    changed = []
    for names in groups.values():
        saved = {name: getattr(film, name) for name in names}
        try:
            for name, value in saved.items():
                setattr(film, name, np.zeros_like(value))
            delta = np.abs(base - film.frame(i)).max(axis=2)
            changed.append(f"{100*np.mean(delta >= 16):.2f}")
        finally:
            for name, value in saved.items():
                setattr(film, name, value)
    assert np.array_equal(film.frame(i), base)
    print(t, i, *changed, sep=",")
