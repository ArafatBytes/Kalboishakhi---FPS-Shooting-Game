# Palm frond card: a curved midrib with long narrow leaflets, painted from the scanned leaf colours. Alpha = leaflet shape.
# python frond.py <out dir>   (uses the island_tree_01 leaf scan in E:/kb_tts/ph/tree/ for colour and grain)
import numpy as np, random, sys, math
from PIL import Image, ImageDraw, ImageFilter
O = sys.argv[1]; S = 'E:/kb_tts/ph/tree/'; rnd = random.Random(3)
src = np.asarray(Image.open(S + 'island_tree_01_leaves_diff_2k.jpg').convert('RGB')).astype(np.float32); m = src.max(2) > 40; cols = src[m]
W, H = 256, 1024; C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(C)
for i in range(150):  # leaflets along the rib, both sides, longest in the middle
    t = i / 150; y = 30 + t * (H - 60); L = (math.sin(t * math.pi) ** .6) * W * .5 * rnd.uniform(.85, 1.02); side = 1 if i % 2 else -1
    c = cols[rnd.randrange(len(cols))] * rnd.uniform(.55, .9); c = tuple(int(v) for v in np.clip(c * [.9, 1.05, .8], 0, 255))
    pts = []; n = 10
    for k in range(n + 1):
        u = k / n; x = W / 2 + side * L * u; yy = y + L * u * .55 + (u * u) * L * .25; w = 6 * (1 - u) ** .7 + 1
        pts.append((x, yy - w))
    for k in range(n, -1, -1):
        u = k / n; x = W / 2 + side * L * u; yy = y + L * u * .55 + (u * u) * L * .25; w = 6 * (1 - u) ** .7 + 1
        pts.append((x, yy + w))
    d.polygon(pts, fill=c + (255,))
d.line([(W / 2, 10), (W / 2, H - 10)], fill=(92, 88, 52, 255), width=7)
C = C.filter(ImageFilter.SMOOTH)
C.save(O + '/t_frond_c.webp', quality=82, method=5, exact=True); C.resize((64, 256)).save('E:/kb_tts/ph/tree/frondprev.png')
