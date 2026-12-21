# blender -b --python props.py -- <poly haven models dir> <out dir> [preview.png]
# Converts CC0 Poly Haven models to the game's compact format: joined, decimated, floor at y=0, centred, metres, y up.
import bpy, sys, os, json, struct, math
import numpy as np
from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index('--') + 1:]; SRC, OUT = a[0], a[1]; os.makedirs(OUT, exist_ok=True); only = set(a[2].split(',')) if len(a) > 2 else None
LIMIT = {'covered_car': 9000, 'portable_generator': 7000, 'street_lamp_01': 3500, 'caged_hanging_light': 1800, 'hanging_industrial_lamp': 1800, 'concrete_road_barrier': 2500, 'wheelchair_01': 6000, 'modular_airduct_rectangular_01': 6000, 'book_encyclopedia_set_01': 5000, 'mounted_fluorescent_lights': 2500}
SCALE = {'steel_frame_shelves_01': .1, 'classic_laptop': .62, 'WoodenTable_02': 1.9, 'vintage_microwave': .55}  # models that were not authored in metres, or too large here
C = Matrix(((-1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
for name in sorted(os.listdir(SRC)):
    if only and name not in only: continue
    try:
        bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{SRC}/{name}/m.gltf'); parts = []
        for o in [o for o in bpy.data.objects if o.type == 'MESH']:
            o.data = o.data.copy(); o.data.transform(C @ o.matrix_world); parts.append(o)
        tot = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in parts); lim = LIMIT.get(name, 4000); info = []
        P = []; N = []; UV = []; I = []; groups = {}
        for o in parts:
            bpy.context.view_layer.objects.active = o
            if tot > lim: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = max(.02, lim / tot)
            me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.calc_loop_triangles(); uv = me.uv_layers.active.data; cn = me.corner_normals; vs = np.array([v.co for v in me.vertices]); info.append([o.name, vs.min(0).round(2).tolist(), vs.max(0).round(2).tolist()]); seen = {}
            for t in me.loop_triangles:
                g = groups.setdefault(me.materials[t.material_index].name if me.materials else 'x', [])
                for l in t.loops:
                    v = me.loops[l].vertex_index; n = cn[l].vector; u = uv[l].uv; k = (v, round(n.x, 1), round(n.y, 1), round(n.z, 1), round(u.x, 4), round(u.y, 4))
                    if k not in seen: seen[k] = len(P); P.append(tuple(me.vertices[v].co)); N.append((*[max(-127, min(127, round(c * 127))) for c in n], 0)); UV.append(tuple(u))
                    g.append(seen[k])
        V = np.array(P, 'f4') * SCALE.get(name, 1); lo, hi = V.min(0), V.max(0); V -= np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2], 'f4'); gs = []; tx = {}
        for m, idx in groups.items():
            gs.append([m, len(I), len(idx)]); I += idx; mt = bpy.data.materials.get(m); tx[m] = {}
            for n in (mt.node_tree.nodes if mt and mt.node_tree else []):
                if n.type == 'TEX_IMAGE' and n.image:
                    f = os.path.basename(n.image.filepath); k = 'c' if '_diff' in f or 'alpha' in f and 'c' not in tx[m] else 'n' if '_nor' in f else 'o' if '_arm' in f or '_rough' in f else None
                    if k: tx[m][k] = f
        h = json.dumps({'n': len(V), 'i': len(I), 'groups': gs, 'size': (hi - lo).round(3).tolist()}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
        with open(f'{OUT}/{name}.bin', 'wb') as f: f.write(struct.pack('<I', len(h)) + h + V.tobytes() + np.array(N, 'i1').tobytes() + np.array(UV, 'f4').tobytes() + np.array(I, 'u4').tobytes())
        json.dump({'tex': tx, 'info': info}, open(f'{OUT}/{name}.json', 'w')); print('PROP', name, len(I) // 3, 'tris', (hi - lo).round(2).tolist(), json.dumps(tx), 'parts', len(parts))
    except Exception as e: print('BADPROP', name, repr(e)[:200])
