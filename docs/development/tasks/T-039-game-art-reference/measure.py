"""Read only the study JPEGs. RGB samples and coarse luma are for this capture only."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

base = Path(__file__).resolve().parents[4] / 'workspaces/audiovisual-interaction/art/reference-cards/evidence'
out = {}

for folder in sorted(base.iterdir()):
    if not folder.is_dir():
        continue
    frames = []
    for i in range(1, 11):
        with Image.open(folder / f'{i:02}.jpg') as im:
            im.load()
            frames.append(np.asarray(im.convert('RGB'), dtype=np.int16))
    assert len({f.shape for f in frames}) == 1
    main = frames[0]
    rgb = main.reshape(-1, 3)
    y = rgb @ [0.2126, 0.7152, 0.0722]
    # Most frequent 4-bit bins first. Keep color separation and one bright accent.
    bins = (rgb // 16) @ [256, 16, 1]
    selected = []
    for mask, dist in [(y >= 0, 66), (y >= 180, 42)]:
        hist = np.bincount(bins[mask])
        for idx in np.argsort(-hist, kind='stable'):
            if hist[idx] < 4:
                break
            candidate = np.rint(rgb[bins == idx].mean(axis=0)).astype(int)
            if all(np.linalg.norm(candidate - s) > dist for s in selected):
                selected.append(candidate)
                if len(selected) == 4 or len(selected) >= 5:
                    break
    changed = np.max(abs(frames[2] - frames[5]), axis=2) >= 32
    out[folder.name] = dict(
        size=[main.shape[1], main.shape[0]],
        dark=round(float((y < 64).mean()*100), 1),
        light=round(float((y >= 192).mean()*100), 1),
        colors=['#%02X%02X%02X' % tuple(v) for v in selected],
        change=[round(float(c.mean()*100), 1) for c in np.array_split(changed,3,axis=1)])
print(json.dumps(out, ensure_ascii=False))
