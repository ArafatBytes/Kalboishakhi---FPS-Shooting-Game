# python pack_world.py <props out dir> <props source dir> <surfaces dir>   Packs scanned props and surfaces into ../assets/world.
import sys, os, glob, json, shutil, re
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
P, SRC, T = sys.argv[1:4]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); O = R + '/assets/world'; os.makedirs(O, exist_ok=True); sizes = {}
BIG = {'covered_car', 'metal_office_desk', 'WoodenTable_03', 'Sofa_01', 'wooden_crate_02', 'wooden_crate_01', 'Barrel_01', 'Barrel_02', 'portable_generator'}
MAT = {'wood': ('wood', 14), 'metal': ('metal', 25), 'sack': ('sack', 10)}
def kind(n): return MAT['metal'] if re.search(r'metal|steel|barrel|cart|chest|car|generator|cabinet|box_01|stove|rack|tank|truck|lamp|jerry|office|lpg|can|rim|manhole|kettle', n, re.I) and 'wooden' not in n and 'cardboard' not in n else MAT['sack'] if re.search(r'sofa|bed|bag|cardboard|tyre', n, re.I) else MAT['wood']
def save(im, f, s, q, chroma=0):
    im = im.convert('RGB'); m = max(im.size); im = im.resize((min(s, im.width), min(s, im.height)), Image.LANCZOS) if m > s else im
    im.save(f, quality=q, method=5) if f.endswith('webp') else im.save(f, quality=q, subsampling=chroma)
jobs = []
for f in sorted(glob.glob(P + '/*.json')):
    n = os.path.basename(f)[:-5]; j = json.load(open(f)); b = open(f[:-5] + '.bin', 'rb').read(); h = json.loads(b[4:4 + int.from_bytes(b[:4], 'little')]); m, p = kind(n); sizes[n] = [round(max(v, .01), 2) for v in h['size']] + [m, p]; shutil.copy(f[:-5] + '.bin', f'{O}/p_{n}.bin'); s = 1024 if n in BIG else 512
    for i, (g, _, _) in enumerate(h['groups']):
        for k, t in j['tex'].get(g, {}).items():
            src = f'{SRC}/{n}/textures/{t}'; jobs.append((src, f'{O}/p_{n}_{i}_{k}.' + ('webp' if k == 'c' else 'jpg'), s if k == 'c' else s // 2 if k == 'o' else s, 80 if k == 'c' else 82))
for f in glob.glob(T + '/*.jpg'):
    n, k = os.path.basename(f)[:-4].split('_'); big = n in ('plaster', 'brick', 'floor', 'mud', 'asphalt', 'moss', 'redb', 'lawn'); jobs.append((f, f'{O}/t_{n}_{k}.' + ('webp' if k == 'c' else 'jpg'), (2048 if big else 1024) if k == 'c' else 1024, 78 if k == 'c' else 80))
def run(j):
    try:
        im = Image.open(j[0])
        if '/t_metal_c' in j[1]: im = im.convert('L').point(lambda v: min(255, int(70 + v * 1.25)))  # neutral, tinted in the game
        save(im, *j[1:])
    except Exception as e: print('BAD', j[0], e)
with ThreadPoolExecutor(8) as ex: list(ex.map(run, jobs))
L = R + '/src/level.js'; s = open(L, encoding='utf8').read(); old = re.search(r'export const SIZES = (\{.*?\});', s, re.S)[1]; sizes = {**json.loads(old.replace("'", '"')), **sizes}  # keep the props packed earlier
s = re.sub(r'export const SIZES = \{.*?\};', lambda _: 'export const SIZES = ' + json.dumps(sizes, separators=(', ', ': ')).replace('"', "'") + ';', s, flags=re.S); open(L, 'w', encoding='utf8').write(s)
print(len(sizes), 'props', sum(os.path.getsize(f) for f in glob.glob(O + '/*')) // 1048576, 'MB')
