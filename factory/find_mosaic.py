"""Find frames that came out as a tiled mosaic (software WebGL glitch): the picture repeats itself horizontally.
Prints a JSON list of absolute frame numbers (files are named f<frame>.jpeg)."""
import sys, os, json
import numpy as np
from PIL import Image

d = sys.argv[1]; bad = []
for name in os.listdir(d):
    if not name.endswith(".jpeg"): continue
    a = np.asarray(Image.open(os.path.join(d, name)).convert("L").resize((192, 108)), dtype=np.float32)
    mx = min(np.abs(a[:, s:] - a[:, :-s]).mean() for s in range(30, 100))
    my = min(np.abs(a[s:] - a[:-s]).mean() for s in range(18, 56))
    if mx < 7 and my < 9: bad.append(int(name[1:].split(".")[0]))
print(json.dumps(sorted(bad)))
