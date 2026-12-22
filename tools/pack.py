# python pack.py <work dir> <pistol dir>   Collects the generated files into ../assets, ready for `npm run assets`.
import sys, os, glob, json, shutil
import numpy as np
from PIL import Image
W, P = sys.argv[1:3]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'); os.makedirs(O, exist_ok=True)
for f in glob.glob(W + '/*.bin') + glob.glob(W + '/gun/*.bin') + glob.glob(W + '/tex/*'): shutil.copy(f, O)
clips = {}
for f in glob.glob(W + '/*.clip.json'):
    c = json.load(open(f)); k = os.path.basename(f).split('.')[0]; move = k in ('walk', 'run', 'fwalk', 'frun', 'crouch'); n = 1e9 if move else 420; e = 1 if move else 3 # standing about needs only ten poses a second
    c['q'], c['p'] = c['q'][:int(n)][::e], c['p'][:int(n)][::e]; n = 1e9; clips[k] = {'fps': c['fps'] // e, 'bones': c['bones'], 'q': [[round(v, 3) for v in r] for r in c['q'][:int(min(n, 1e6))]], 'p': c['p'][:int(min(n, 1e6))]}
json.dump(clips, open(O + '/clips.json', 'w'), separators=(',', ':'))
for g in ('kr7', 'mp', 'dhol'):
    d = W + '/gun/' + g; Image.open(d + '_c.png').convert('RGB').save(f'{O}/{g}_c.webp', quality=88, method=5); Image.open(d + '_n.png').convert('RGB').save(f'{O}/{g}_n.jpg', quality=88, subsampling=0); Image.open(d + '_o.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(f'{O}/{g}_o.jpg', quality=90, subsampling=0)
t = P + '/textures/service_pistol_'
Image.open(t + 'diff_2k.jpg').convert('RGB').save(O + '/s9_c.webp', quality=88, method=5); Image.open(t + 'nor_gl_2k.jpg').convert('RGB').save(O + '/s9_n.jpg', quality=86, subsampling=0); Image.open(t + 'arm_2k.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(O + '/s9_o.jpg', quality=90, subsampling=0)
print(sum(os.path.getsize(f) for f in glob.glob(O + '/*')) // 1024, 'KB in', len(os.listdir(O)), 'files')
