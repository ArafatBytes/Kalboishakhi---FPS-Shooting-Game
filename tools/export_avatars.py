# blender -b --python export_avatars.py -- <rocketbox dir> <out dir> <name=key> ...   (use clip:<file>=<key> for motion clips)
# <rocketbox dir>/<name>/Export/<name>_facial.fbx is used when it is there, for blinking, speech and expressions.
# Writes meshes, skeletons, face shapes and motion clips in game space: x right, y up, -z forward, metres.
import bpy, sys, os, json, struct
import numpy as np
from mathutils import Matrix
a = sys.argv[sys.argv.index('--') + 1:]; SRC, OUT = a[0], a[1]; os.makedirs(OUT, exist_ok=True)
C = Matrix(((-1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
CORE = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head']
for s in 'LR':
    CORE += [f'{s} {b}' for b in ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot', 'Toe0']]
FING = [f'{s} Finger{f}{j}' for s in 'LR' for f in range(5) for j in ['', '1', '2']]
FACE = {'aa': ['AA_VI_10_aa'], 'oh': ['AA_VI_13_O'], 'ee': ['AA_VI_12_I'], 'pp': ['AA_VI_01_PP'], 'jaw': ['AK_25_JawOpen'], 'blink': ['AK_09_EyeBlinkLeft', 'AK_10_EyeBlinkRight'], 'brow': ['AU_04_BrowLowerer'], 'worry': ['AK_03_BrowInnerUp'], 'wide': ['AU_05_UpperLidRaiser'], 'snarl': ['AU_10_UpperLipRaiser', 'AU_20_LipStretcher'], 'left': ['AU_61_EyesTurnLeft'], 'right': ['AU_62_EyesTurnRight']}
KEEP = ['Bip01 ' + b for b in CORE + FING]
BARE = {'Male_Adult_09': ('UpperArm', 'Clavicle'), 'Male_Adult_01': ('UpperArm', 'Calf', 'Thigh'), 'Male_Adult_11': ('UpperArm',), 'Male_Adult_20': ('UpperArm',), 'Police_Male_04': ('UpperArm',)} # short sleeves and shorts: skin there is tinted too
def ortho(m):
    l, r, _ = m.decompose(); return Matrix.Translation(l) @ r.to_matrix().to_4x4()
def order(bones):
    out = []
    def go(b):
        if b.name in KEEP: out.append(b.name)
        for c in b.children: go(c)
    for b in bones:
        if not b.parent: go(b)
    return out
for job in a[2:]:
    src, key = job.split('='); bpy.ops.wm.read_factory_settings(use_empty=True); clip = src.startswith('clip:')
    bpy.ops.import_scene.fbx(filepath=os.path.join(SRC, src[5:] if clip else next(f for f in (f'{src}/Export/{src}_facial.fbx', f'{src}/Export/{src}.fbx') if os.path.exists(os.path.join(SRC, f)))))
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    if clip:
        sc = bpy.context.scene; acts = bpy.data.actions; f0 = int(min(x.frame_range[0] for x in acts)); f1 = int(max(x.frame_range[1] for x in acts)); names = [n for n in order(arm.data.bones) if 'Finger' not in n]; Q = []; P = []
        for f in range(f0, f1 + 1):
            sc.frame_set(f); w = {n: ortho(C @ arm.matrix_world @ arm.pose.bones[n].matrix) for n in names}; row = []
            for n in names:
                p = arm.data.bones[n].parent; m = w[p.name].inverted() @ w[n] if p else w[n]; q = m.to_quaternion(); row += [q.x, q.y, q.z, q.w]
            Q.append(row); P.append(list(w[names[0]].translation))
        json.dump({'fps': sc.render.fps, 'bones': [n[6:] for n in names], 'q': [[round(v, 4) for v in r] for r in Q], 'p': [[round(v, 4) for v in r] for r in P]}, open(f'{OUT}/{key}.clip.json', 'w'), separators=(',', ':')); print('CLIP', key, f1 - f0 + 1, 'fps', sc.render.fps, 'travel', [round(P[-1][i] - P[0][i], 3) for i in range(3)]); continue
    ob = next(o for o in bpy.data.objects if o.type == 'MESH'); me = ob.data; names = order(arm.data.bones); idx = {n: i for i, n in enumerate(names)}; W = {n: ortho(C @ arm.matrix_world @ arm.data.bones[n].matrix_local) for n in names}
    def home(n):
        b = arm.data.bones.get(n)
        while b and b.name not in idx: b = b.parent
        return idx[b.name] if b else 0
    gm = [home(g.name) for g in ob.vertex_groups]; M = C @ ob.matrix_world; N3 = M.to_3x3()
    sk = []
    for v in me.vertices:
        d = {}
        for g in v.groups: d[gm[g.group]] = d.get(gm[g.group], 0) + g.weight
        t = sorted(d.items(), key=lambda x: -x[1])[:4] or [(0, 1)]; s = sum(x[1] for x in t) or 1; t = [(i, w / s) for i, w in t] + [(0, 0)] * (4 - len(t)); q = [round(w * 255) for _, w in t]; q[0] += 255 - sum(q); sk.append(([i for i, _ in t], q))
    me.calc_loop_triangles(); uv = me.uv_layers.active.data; cn = me.corner_normals; pos = []; from_ = []; nor = []; uvs = []; si = []; sw = []; seen = {}; groups = []
    mats = [m.name.split('_', 1)[1].split('.')[0] for m in me.materials]; I = []
    for mi, mn in enumerate(mats):
        if mn in ('machinegun', 'shotgun', 'combat_knife'): continue
        st = len(I)
        for t in me.loop_triangles:
            if t.material_index != mi: continue
            for l in t.loops:
                vi = me.loops[l].vertex_index; n = (N3 @ cn[l].vector).normalized(); u = uv[l].uv; k = (vi, round(n.x, 2), round(n.y, 2), round(n.z, 2), round(u.x, 4), round(u.y, 4))
                if k not in seen:
                    seen[k] = len(pos); from_.append(vi); pos.append(tuple(M @ me.vertices[vi].co)); nor.append(tuple(n)); uvs.append((u.x, u.y)); si.append(sk[vi][0]); sw.append(sk[vi][1])
                I.append(seen[k])
        groups.append([mn, st, len(I) - st])
    P = np.array(pos, 'f4'); U = np.array(uvs, 'f4')
    head = {'n': len(P), 'i': len(I), 'groups': groups, 'bones': [{'n': n[6:], 'p': idx.get(arm.data.bones[n].parent.name, -1) if arm.data.bones[n].parent else -1, 'm': [round(W[n][r][c], 5) for c in range(4) for r in range(4)]} for n in names]}
    K = me.shape_keys.key_blocks if me.shape_keys else None; mi = md = b''
    if K: # only the vertices that move, in hundredths of a millimetre
        base = np.array([M @ v.co for v in K['Basis'].data]); D = np.stack([sum(np.array([M @ v.co for v in K[k].data]) - base for k in ks) for ks in FACE.values()])[:, from_]; use = np.flatnonzero(np.abs(D).max((0, 2)) > 2e-5); head['face'] = {'names': list(FACE), 'n': len(use)}; mi = use.astype('u2').tobytes(); md = np.clip(D[:, use] * 1e5, -32767, 32767).round().astype('i2').tobytes(); print('FACE', key, len(use), 'verts', [round(float(np.abs(d).max()) * 1000, 1) for d in D])
    hj = json.dumps(head, separators=(',', ':')).encode(); hj += b' ' * (-len(hj) % 4)
    nb = np.zeros((len(P), 4), 'i1'); nb[:, :3] = np.clip(np.array(nor) * 127, -127, 127).round()
    with open(f'{OUT}/{key}.bin', 'wb') as f: f.write(struct.pack('<I', len(hj)) + hj + P.tobytes() + nb.tobytes() + U.tobytes() + np.array(si, 'u1').tobytes() + np.array(sw, 'u1').tobytes() + np.array(I, 'u2').tobytes() + mi + md)
    # rough mask of bare hands and forearms, so textures can be tinted without touching clothes
    np.savez_compressed(f'{OUT}/{key}.mask.npz', uv=U, i=np.array(I), hand=np.array([any(q > 100 and any(t in names[b] for t in ('Hand', 'Finger', 'Forearm', 'Head', 'Neck') + BARE.get(src, ())) for b, q in zip(x, y)) for x, y in zip(si, sw)]), groups=json.dumps(groups))
    print('MESH', key, len(P), 'verts', len(I) // 3, 'tris', groups)
