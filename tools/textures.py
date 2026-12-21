# python textures.py <rocketbox dir> <mesh dir> <out dir>   Packs avatar textures: colour as WebP, normal XY + gloss as JPEG.
import sys, glob, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from concurrent.futures import ProcessPoolExecutor
SRC, MESH, OUT = sys.argv[1:4]
TAN = {'Male_Adult_05': (.7, .64, .58), 'Male_Adult_07': (.66, .6, .54), 'Male_Adult_10': (.78, .72, .66), 'Male_Adult_20': (.62, .55, .49), 'Male_Adult_08': (.6, .53, .47), 'Female_Adult_06': (.84, .78, .72)}
SIZE = {'body': 2048, 'head': 1024, 'helmet': 1024, 'equipment': 1024, 'pistol': 512, 'opacity': 1024}
def one(job):
    name, key, m = job; T = glob.glob(f'{SRC}/{name}/Textures/*_{m}_color*.tga')[0]; s = SIZE[m]; im = Image.open(T); alpha = im.getchannel('A') if m == 'opacity' and im.mode == 'RGBA' else None; c = np.asarray(im.convert('RGB'), 'f4') / 255; h, w = c.shape[:2]
    if name in TAN and m in ('body', 'head', 'opacity'):
        mx, mn = c.max(2), c.min(2); sat = (mx - mn) / (mx + 1e-4); skin = np.clip((c[..., 0] - c[..., 2]) * 8 - .5, 0, 1) * np.clip((c[..., 0] - c[..., 1]) * 14, 0, 1) * np.clip((sat - .1) * 8, 0, 1) * np.clip((mx - .22) * 6, 0, 1)
        if m == 'body':
            z = np.load(f'{MESH}/{key}.mask.npz'); g = next(x for x in json.loads(str(z['groups'])) if x[0] == m); k = Image.new('L', (w, h)); d = ImageDraw.Draw(k); I = z['i'][g[1]:g[1] + g[2]].reshape(-1, 3)
            for t in I:
                if z['hand'][t].all(): d.polygon([(float(z['uv'][v][0]) % 1.0001 * w, (1 - float(z['uv'][v][1])) * h) for v in t], fill=255, outline=255)
            skin = skin * (np.asarray(k, 'f4') / 255)
        skin = np.asarray(Image.fromarray((skin * 255).astype('u1')).resize((w // 4, h // 4)).resize((w, h), Image.BILINEAR), 'f4')[..., None] / 255; c = c * (1 - skin) + c * np.array(TAN[name], 'f4') * skin
    im = Image.fromarray((np.clip(c, 0, 1) * 255).astype('u1'))
    if name == 'Police_Male_02' and m == 'body':  # own fictional unit patch, back and chest
        f = ImageFont.truetype('bahnschrift.ttf', 150)
        for (x0, y0, x1, y1), turn in (((896, 532, 1144, 630), 180), ((816, 876, 976, 948), -3)):
            p = Image.new('RGB', (x1 - x0, y1 - y0), (19, 22, 23)); q = Image.new('RGB', (600, 200), (24, 28, 29)); d = ImageDraw.Draw(q); d.rounded_rectangle([8, 8, 591, 191], 18, outline=(176, 168, 138), width=8); d.text((300, 104), 'JHOR', font=f, fill=(196, 188, 156), anchor='mm')
            q = q.resize((p.width - 14, (p.width - 14) // 3)).rotate(turn, expand=turn != 180, fillcolor=(19, 22, 23)); p.paste(q, ((p.width - q.width) // 2, (p.height - q.height) // 2)); im.paste(p, (x0, y0))
    im = im.resize((s, s), Image.LANCZOS) if w > s else im
    if alpha: im.putalpha(alpha.resize(im.size, Image.LANCZOS))
    im.save(f'{OUT}/{key}_{m}_c.webp', quality=84, method=5)
    n = glob.glob(f'{SRC}/{name}/Textures/*_{m}_normal*.tga'); sp = glob.glob(f'{SRC}/{name}/Textures/*_{m}_specular*.tga'); q = min(1024, s)
    if n:
        N = Image.open(n[0]).convert('RGB').resize((q, q), Image.LANCZOS).split(); S = Image.open(sp[0]).convert('L').resize((q, q), Image.LANCZOS) if sp else Image.new('L', (q, q), 60); Image.merge('RGB', (N[0], N[1], S)).save(f'{OUT}/{key}_{m}_n.jpg', quality=88, subsampling=0)
    return key, m, os.path.getsize(f'{OUT}/{key}_{m}_c.webp') // 1024
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); J = []
    for k in json.load(open(f'{MESH}/map.json')).items():
        z = np.load(f'{MESH}/{k[1]}.mask.npz'); J += [(k[0], k[1], g[0]) for g in json.loads(str(z['groups']))]
    with ProcessPoolExecutor(6) as ex:
        for r in ex.map(one, J): print(*r)
