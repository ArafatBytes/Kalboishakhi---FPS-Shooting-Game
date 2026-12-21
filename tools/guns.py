# blender -b --python guns.py -- <out dir> <kr7|mp|dhol>   Models, bakes and exports one original weapon.
# blender -b --python guns.py -- <out dir> s9 <service_pistol.gltf>   Converts Poly Haven's CC0 pistol to the same format.
# Modelled directly in game space: x right, y up, -z forward, origin at the pistol grip.
import bpy, bmesh, sys, os, math, json, struct
import numpy as np
from mathutils import Matrix, Vector, Euler
A = sys.argv[sys.argv.index('--') + 1:]; OUT, KEY = A[0], A[1]; RES = 2048; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; OBJ = []; PARTS = ['body', 'mag', 'bolt', 'stock', 'trigger']
MAT = {}; TEX = {}


def link(me, part, mat, bev=.0012, seg=2, m=None, cuts=()):
    o = bpy.data.objects.new('o', me); sc.collection.objects.link(o)
    if m: me.transform(m)
    me.materials.append(MAT[mat]); cutters = []
    for c in cuts:
        q = bpy.data.objects.new('cut', c); sc.collection.objects.link(q); cutters.append(q)
        b = o.modifiers.new('b', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.object = q
    if bev:
        v = o.modifiers.new('v', 'BEVEL'); v.width = bev; v.segments = seg; v.limit_method = 'ANGLE'; v.angle_limit = .6; v.use_clamp_overlap = True
    e = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for q in cutters: bpy.data.objects.remove(q)
    for p in e.polygons: p.material_index = 0
    r = bpy.data.objects.new('p', e); sc.collection.objects.link(r)
    at = e.attributes.new('part', 'INT', 'FACE'); at.data.foreach_set('value', [PARTS.index(part)] * len(e.polygons)); OBJ.append(r); return r


def mesh(bm):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); return me


def raw_prof(pts, w, x=0):  # side profile given as (z, y), extruded across x
    bm = bmesh.new(); a = [bm.verts.new((x - w / 2, y, z)) for z, y in pts]; b = [bm.verts.new((x + w / 2, y, z)) for z, y in pts]; n = len(pts)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    return mesh(bm)


def raw_ring(pts, z0, z1, y=0):  # outline given as (x, y), extruded along z
    bm = bmesh.new(); a = [bm.verts.new((px, py + y, z0)) for px, py in pts]; b = [bm.verts.new((px, py + y, z1)) for px, py in pts]; n = len(pts)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    return mesh(bm)


def rot(rx=0, ry=0, rz=0, at=(0, 0, 0)): return Matrix.Translation(at) @ Euler((rx, ry, rz)).to_matrix().to_4x4()
def T(x, y, z): return Matrix.Translation((x, y, z))
def RX(a): return Matrix.Rotation(a, 4, 'X')
def RY(a): return Matrix.Rotation(a, 4, 'Y')


def raw_box(cx, cy, cz, w, h, d, rx=0, ry=0, rz=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); me = mesh(bm); me.transform(rot(rx, ry, rz, (cx, cy, cz)) @ Matrix.Diagonal((w, h, d, 1))); return me


def raw_lathe(prof, cx=0, cy=0, seg=32, hole=0):
    P = list(prof)
    if hole: s = .02 if P[0][0] > P[-1][0] else -.02; P += [(P[-1][0], hole), (P[-1][0] + s, hole)]
    bm = bmesh.new(); R = [[bm.verts.new((cx + math.cos(i / seg * math.tau) * r, cy + math.sin(i / seg * math.tau) * r, z)) for i in range(seg)] for z, r in P]
    for a, b in zip(R, R[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bm.faces.new(R[0]); bm.faces.new(R[-1][::-1]); return mesh(bm)


def prof(part, mat, pts, w, bev=.0015, x=0, cuts=(), seg=2): return link(raw_prof(pts, w, x), part, mat, bev, seg, cuts=cuts)
def box(part, mat, cx, cy, cz, w, h, d, bev=.001, cuts=(), **k): return link(raw_box(cx, cy, cz, w, h, d, **k), part, mat, bev, cuts=cuts)
def lathe(part, mat, p, cx=0, cy=0, seg=32, bev=.0006, hole=0, m=None): return link(raw_lathe(p, cx, cy, seg, hole), part, mat, bev, 2, m=m)


def pin(part, x, y, z, r=.0032, mat='steel', t=.0012):  # screw head on a side face
    s = 1 if x > 0 else -1
    link(raw_lathe([(0, r), (t, r * .9)], seg=18), part, mat, .0003, 1, m=T(x, y, z) @ RY(s * math.pi / 2), cuts=[raw_box(x + s * t, y, z, .0014, r * 1.5, r * .32, rx=.6)])


def rail(z0, z1, y, part='body', w=.0212):
    box(part, 'black', 0, y + .0015, (z0 + z1) / 2, w * .72, .004, abs(z1 - z0), .0004)
    for i in range(int(abs(z1 - z0) / .01)):
        z = max(z0, z1) - .005 - i * .01; link(raw_ring([(-w / 2, .0036), (w / 2, .0036), (w / 2 - .0028, .0072), (-w / 2 + .0028, .0072)], z - .0027, z + .0027, y), part, 'black', .0004, 1)


def text(s, x, y, z, size, part='body', mat='paint'):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.extrude = .00012; c.align_x = 'CENTER'; c.align_y = 'CENTER'; o = bpy.data.objects.new('t', c); sc.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear()
    link(me, part, mat, 0, m=T(x, y, z) @ RY(math.pi / 2 if x > 0 else -math.pi / 2))


def strip(part, mat, pts, w, t, bev=.0008):  # bent flat bar following pts in the side view
    L = []; R = []
    for i, p in enumerate(pts):
        a = Vector(pts[max(0, i - 1)]); b = Vector(pts[min(len(pts) - 1, i + 1)]); d = (b - a).normalized(); n = Vector((-d.y, d.x)) * t / 2; L.append(tuple(Vector(p) + n)); R.append(tuple(Vector(p) - n))
    prof(part, mat, L + R[::-1], w, bev)


def material(name, col, metal, rough, wear=(.42, .42, .43), wearm=1, wr=.32, amt=.5, nscale=900, nb=.12, grime=.35, wood=False, var=.12):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes.new; L = t.links.new

    def M(op, a, b=None, clamp=False):
        n = N('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]
    co = N('ShaderNodeTexCoord').outputs['Object']; geo = N('ShaderNodeNewGeometry')

    def noise(s, d=4, stretch=None):
        n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d
        if stretch: mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L(co, mp.inputs[0]); L(mp.outputs[0], n.inputs['Vector'])
        else: L(co, n.inputs['Vector'])
        return n.outputs[0]

    def rgb(c): n = N('ShaderNodeRGB'); n.outputs[0].default_value = (*c, 1); return n.outputs[0]
    def mix(f, a, b): n = N('ShaderNodeMix'); n.data_type = 'RGBA'; L(f, n.inputs[0]); L(a, n.inputs[6]); L(b, n.inputs[7]); return n.outputs[2]
    bv = N('ShaderNodeBevel'); bv.samples = 8; bv.inputs['Radius'].default_value = .0022; dp = N('ShaderNodeVectorMath'); dp.operation = 'DOT_PRODUCT'; L(bv.outputs[0], dp.inputs[0]); L(geo.outputs['Normal'], dp.inputs[1])
    edge = M('MULTIPLY', M('SUBTRACT', 1, dp.outputs['Value']), 14, True); big = noise(38, 5); fine = noise(260, 3)
    ao = N('ShaderNodeAmbientOcclusion'); ao.samples = 12; ao.inputs['Distance'].default_value = .018
    w = M('MULTIPLY', edge, M('MULTIPLY', M('SUBTRACT', M('ADD', big, M('MULTIPLY', fine, .5)), .62), 7 * amt, True), True)
    w = M('MAXIMUM', w, M('MULTIPLY', M('GREATER_THAN', noise(70, 2, (1, 9, .7)), .735), .22 * amt), True)
    v = M('ADD', M('MULTIPLY', M('SUBTRACT', big, .5), var * 2), 1); base = rgb(col)
    if wood:
        g = N('ShaderNodeTexWave'); g.wave_type = 'BANDS'; g.bands_direction = 'Y'; mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .12); L(co, mp.inputs[0]); L(mp.outputs[0], g.inputs['Vector'])
        g.inputs['Scale'].default_value = 42; g.inputs['Distortion'].default_value = 9; g.inputs['Detail'].default_value = 4; g.inputs['Detail Scale'].default_value = 1.6; base = mix(M('MULTIPLY', g.outputs[1], .85), rgb(col), rgb((.026, .01, .004)))
    vm = N('ShaderNodeVectorMath'); vm.operation = 'SCALE'; L(base, vm.inputs[0]); L(v, vm.inputs['Scale']); c = mix(w, vm.outputs[0], rgb(wear))
    dirt = M('MULTIPLY', M('SUBTRACT', 1, ao.outputs['AO']), grime * 1.6, True); c = mix(dirt, c, rgb((.018, .015, .011)))
    rg = M('ADD', M('ADD', M('MULTIPLY', w, wr - rough), rough), M('ADD', M('MULTIPLY', M('SUBTRACT', big, .5), .28), M('MULTIPLY', dirt, .25)), True)
    me = M('MULTIPLY', M('ADD', M('MULTIPLY', w, wearm - metal), metal), M('SUBTRACT', 1, dirt), True)
    cb = N('ShaderNodeCombineColor'); L(ao.outputs['AO'], cb.inputs[0]); L(rg, cb.inputs[1]); L(me, cb.inputs[2])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = nb; bp.inputs['Distance'].default_value = .0008; L(M('SUBTRACT', noise(nscale, 2), M('MULTIPLY', w, .15)), bp.inputs['Height']); L(bv.outputs[0], bp.inputs['Normal'])
    e = N('ShaderNodeEmission'); o = N('ShaderNodeOutputMaterial'); d = N('ShaderNodeBsdfDiffuse'); L(bp.outputs[0], d.inputs['Normal']); i = N('ShaderNodeTexImage'); t.nodes.active = i
    MAT[name] = m; TEX[name] = (t, e, o, d, c, cb.outputs[0], i)


material('black', (.021, .022, .024), .55, .43, amt=.75, nscale=1500, nb=.08)
material('poly', (.026, .027, .027), 0, .62, wear=(.075, .076, .075), wearm=0, wr=.42, amt=.6, nscale=1100, nb=.3)
material('grip', (.02, .021, .021), 0, .78, wear=(.05, .05, .05), wearm=0, wr=.5, amt=.5, nscale=620, nb=.75)
material('tan', (.17, .125, .075), 0, .6, wear=(.32, .26, .18), wearm=0, wr=.45, amt=.7, nscale=1100, nb=.28)
material('steel', (.17, .17, .175), 1, .34, wear=(.5, .5, .5), amt=.8, nscale=1800, nb=.05, grime=.6)
material('gunblue', (.03, .033, .04), .9, .3, wear=(.36, .35, .34), amt=.9, nscale=2000, nb=.04)
material('brass', (.55, .36, .12), 1, .28, wear=(.75, .55, .25), amt=.6, nb=.03)
material('shell', (.24, .018, .012), 0, .42, wear=(.4, .08, .06), wearm=0, wr=.35, amt=.4, nb=.1)
material('rubber', (.012, .012, .012), 0, .88, wear=(.04, .04, .04), wearm=0, wr=.7, amt=.3, nscale=700, nb=.5)
material('wood', (.115, .047, .019), 0, .52, wear=(.24, .125, .06), wearm=0, wr=.6, amt=.55, nscale=300, nb=.12, wood=True)
material('paint', (.52, .5, .44), 0, .6, amt=0, nb=.02, grime=.1)
material('lens', (.004, .005, .008), 0, .06, amt=0, nb=0, grime=0)
B = .045  # bore height


def trigger_group(z=-.032, y=-.026, t=0):
    strip('body', 'black', [(-.004 + t, y), (-.004 + t, y - .012), (-.012 + t, y - .026), (-.03 + t, y - .031), (-.05 + t, y - .029), (-.06 + t, y - .018), (-.0625 + t, y)], .012, .0032)
    strip('trigger', 'steel', [(z + t, y + .004), (z + .003 + t, y - .006), (z + .001 + t, y - .015), (z - .005 + t, y - .022)], .0066, .0042, .0009)


def grip(mat='grip', y=-.024, w=.027, L=.098):
    prof('body', mat, [(-.012, y + .008), (-.009, y - .012), (.004, y - .03), (.006, y - .045), (.012, y - .062), (.014, y - .08), (.02, y - L), (.058, y - L + .012), (.049, y - .062), (.041, y - .035), (.036, y - .015), (.043, y - .002), (.046, y + .008)], w, .0085, seg=5)
    for s in (-1, 1):
        for i in range(7): box('body', mat, s * w * .5, y - .022 - i * .0095, .0245 + i * .0036, .0016, .0042, .02, .0005, rx=-.12)
    box('body', 'rubber', 0, y - L + .004, .039, w * .9, .006, .036, .002, rx=-.3)


def optic(y, z):
    box('body', 'black', 0, y - .0255, z, .026, .011, .05, .0015); box('body', 'black', 0, y - .019, z, .0335, .006, .058, .0018)
    o = [(-.0175, -.018), (.0175, -.018), (.0195, -.01), (.0195, .008), (.013, .0168), (-.013, .0168), (-.0195, .008), (-.0195, -.01)]; i = [(a * .84, b * .84 + .0002) for a, b in o]
    link(raw_ring(o, z - .03, z + .03, y), 'body', 'black', .0012, 2, cuts=[raw_ring(i, z - .05, z + .05, y)])
    for q in (-.0305, .0305): link(raw_ring([(a * 1.05, b * 1.05) for a, b in o], z + q - .0018, z + q + .0018, y), 'body', 'black', .0007, 1, cuts=[raw_ring(i, z - .05, z + .05, y)])
    lathe('body', 'black', [(0, .0068), (.006, .0068), (.0075, .0058)], m=T(.0185, y - .003, z + .008) @ RY(math.pi / 2), seg=24); lathe('body', 'black', [(0, .005), (.004, .005)], m=T(0, y + .0155, z + .004) @ RX(-math.pi / 2), seg=20)
    for q in (-.016, .016): pin('body', .0162, y - .019, z + q); pin('body', -.0162, y - .019, z + q)


def light(x, y, z, L=.075, arm=True):  # weapon torch on an offset clamp
    lathe('body', 'black', [(z + L * .5, .0085), (z + L * .5 - .004, .0105), (z - L * .1, .0105), (z - L * .16, .0125), (z - L * .5, .0135), (z - L * .5 - .002, .0128)], x, y); lathe('body', 'lens', [(z - L * .5 - .0005, .0108), (z - L * .5 - .0024, .0106)], x, y, bev=0)
    if arm: box('body', 'black', x * .72, y, z + .012, abs(x) * .55, .011, .024, .0012)
    for i in range(5): lathe('body', 'black', [(z + .004 + i * .005, .0112), (z + .0065 + i * .005, .0112)], x, y, bev=.0003)


if KEY == 'kr7':
    prof('body', 'black', [(.104, .02), (.104, -.004), (.07, -.022), (-.062, -.027), (-.066, -.047), (-.146, -.056), (-.152, -.02), (-.15, .02)], .0262, .0022, cuts=[raw_prof([(-.072, -.08), (-.138, -.085), (-.136, 0), (-.072, 0)], .0205)])
    prof('body', 'black', [(.106, .02), (.108, .06), (.098, .076), (-.168, .076), (-.172, .02)], .0285, .0035, cuts=[raw_box(.0142, .046, -.083, .012, .0205, .062)], seg=3)
    box('bolt', 'steel', .0098, .046, -.083, .004, .0175, .066, .0008); lathe('bolt', 'brass', [(-.06, .0046), (-.095, .0046), (-.1, .003), (-.112, .0027)], .009, .046, 16); box('body', 'black', .0165, .0335, -.083, .0022, .008, .06, .0008, rz=-.35); prof('body', 'black', [(-.04, .058), (-.026, .064), (-.026, .036), (-.05, .036)], .007, .0012, x=.0155)
    lathe('body', 'black', [(0, .0068), (.012, .0068), (.014, .0055)], m=T(.013, .036, .012) @ RY(1.05), seg=20); prof('bolt', 'black', [(.1, .066), (.118, .066), (.122, .071), (.118, .076), (.1, .076)], .034, .0014)
    for x in (-.0137, .0137): pin('body', x, -.006, .012); pin('body', x, -.004, -.03, .0028); pin('body', x, -.012, .088, .0036); pin('body', x, -.02, -.142, .0036)
    lathe('body', 'steel', [(0, .0045), (.003, .0045)], m=T(-.0128, .004, .02) @ RY(-math.pi / 2), seg=18); box('body', 'steel', -.017, .004, .012, .0028, .0055, .021, .0009, rx=.12); prof('body', 'steel', [(-.052, .006), (-.05, -.018), (-.06, -.02), (-.064, .008)], .003, .0008, x=-.0145); lathe('body', 'steel', [(0, .0048), (.0035, .0044)], m=T(.013, -.008, -.056) @ RY(math.pi / 2), seg=18)
    text('KR-7', -.0143, .036, -.098, .0135); text('CAL 5.56   MJM ARMS', -.0143, .0255, -.098, .0044); text('SAFE  SEMI  AUTO', -.0133, .013, .012, .003)
    oc = [(math.cos(math.pi / 8 + k * math.pi / 4) * .0255, math.sin(math.pi / 8 + k * math.pi / 4) * .0265) for k in range(8)]; cuts = []
    for i in range(6):
        z = -.208 - i * .038; cuts += [raw_box(0, B - .001, z, .08, .0075, .027)] + [raw_box(s * .024, B - .0215, z, .03, .0065, .026, rz=s * .78) for s in (-1, 1)]
        if i < 5: cuts += [raw_box(s * .02, B + .0185, z - .019, .03, .006, .02, rz=-s * .78) for s in (-1, 1)]
    link(raw_ring(oc, -.44, -.172, B - .001), 'body', 'black', .001, 2, cuts=cuts); lathe('body', 'steel', [(-.16, .015), (-.2, .015), (-.21, .0115), (-.45, .0105)], 0, B); rail(-.172, -.436, .0705); rail(.09, -.168, .0755)
    lathe('body', 'gunblue', [(-.43, .0095), (-.505, .0085), (-.505, .0105), (-.51, .0105)], 0, B)
    link(raw_lathe([(-.508, .0108), (-.516, .0118), (-.565, .0118), (-.572, .0112)], 0, B, 32, hole=.0042), 'body', 'gunblue', .0006, 2, cuts=[raw_box(0, B, z, .05, .0062, .0075) for z in (-.525, -.539, -.553)] + [raw_box(0, B + .012, z, .0052, .02, .0075) for z in (-.532, -.546)])
    grip(); trigger_group()
    prof('mag', 'tan', [(-.071, 0), (-.074, -.06), (-.081, -.112), (-.093, -.163), (-.156, -.148), (-.143, -.1), (-.138, -.05), (-.136, 0)], .0222, .003, seg=3)
    for i in range(7): box('mag', 'tan', 0, -.064 - i * .0128, -.108 - (i * i) * .00048, .0238, .0042, .05 - i * .0006, .001, rx=.04 + i * .042)
    prof('mag', 'tan', [(-.088, -.158), (-.09, -.169), (-.164, -.153), (-.16, -.142)], .0275, .0028, seg=3)
    for x in (-.0048, .0048): lathe('mag', 'brass', [(-.076, .0045), (-.112, .0045), (-.116, .003), (-.128, .0026)], x, .006, 16)
    lathe('stock', 'black', [(.104, .0145), (.112, .0165), (.116, .0165), (.118, .0142), (.262, .0142)], 0, .038)
    prof('stock', 'poly', [(.15, .058), (.15, .02), (.168, .012), (.2, .002), (.232, -.05), (.262, -.056), (.27, .055), (.262, .062)], .031, .006, cuts=[raw_prof([(.198, .012), (.245, .012), (.245, -.03), (.229, -.03)], .08)], seg=4); prof('stock', 'rubber', [(.264, .06), (.265, -.056), (.279, -.054), (.282, .056)], .033, .004, seg=3); box('stock', 'black', 0, .006, .188, .02, .008, .02, .002)
    optic(.122, -.05); light(-.0375, B + .003, -.375); prof('body', 'poly', [(-.245, .022), (-.262, -.014), (-.276, -.018), (-.306, .006), (-.33, .022)], .024, .005, seg=4)
elif KEY == 'mp':
    prof('body', 'black', [(.115, .066), (.122, .05), (.122, .024), (.105, .014), (-.18, .014), (-.186, .03), (-.186, .06), (-.176, .072), (.1, .072)], .0335, .006, cuts=[raw_box(.0165, .05, -.075, .012, .018, .056)], seg=4)
    box('bolt', 'steel', .0125, .05, -.075, .004, .016, .06, .0008); prof('bolt', 'steel', [(-.135, .056), (-.15, .058), (-.15, .046), (-.135, .046)], .016, .0018, x=-.024); lathe('bolt', 'rubber', [(0, .006), (.018, .0068)], m=T(-.03, .052, -.142) @ RY(-math.pi / 2), seg=20); box('body', 'rubber', -.0168, .0525, -.09, .0012, .0065, .14, .0002)
    prof('body', 'poly', [(.098, .016), (.09, -.012), (.06, -.024), (-.07, -.028), (-.078, -.05), (-.142, -.052), (-.15, .016)], .029, .0035, cuts=[raw_box(0, -.03, -.111, .021, .1, .05)], seg=3); grip('poly', w=.028); trigger_group()
    for x in (-.0155, .0155): pin('body', x, -.004, .072, .0034); pin('body', x, -.006, -.02, .003); pin('body', x, .002, -.145, .0036)
    box('body', 'steel', -.0165, -.002, .018, .0032, .0052, .022, .0009, rx=-.3); box('body', 'steel', 0, -.054, -.079, .012, .02, .005, .0012, rx=.2); text('TUNTUNI 9', -.0169, .037, -.045, .0115); text('9x19   MJM ARMS   DHAKA', -.0169, .0265, -.045, .0042)
    prof('body', 'poly', [(-.186, .068), (-.186, .008), (-.2, .003), (-.292, .006), (-.3, .018), (-.3, .06), (-.29, .068)], .044, .009, seg=5, cuts=[raw_box(s * .021, .036, -.205 - i * .017, .008, .034, .006, rx=.25) for i in range(5) for s in (-1, 1)])
    rail(.092, -.18, .0705); rail(-.188, -.29, .0665); lathe('body', 'gunblue', [(-.29, .0125), (-.306, .0125), (-.306, .0088), (-.345, .0088)], 0, B)
    link(raw_lathe([(-.342, .0105), (-.347, .0122), (-.4, .0122), (-.406, .0114)], 0, B, 28, hole=.0052), 'body', 'gunblue', .0006, 2, cuts=[raw_box(0, B, z, .04, .0045, .006) for z in (-.36, -.372, -.384)] + [raw_box(0, B, z, .0045, .04, .006) for z in (-.366, -.378)])
    prof('mag', 'black', [(-.088, 0), (-.0885, -.08), (-.0905, -.2), (-.133, -.2), (-.134, -.08), (-.134, 0)], .02, .0028, seg=3)
    for i in range(3): box('mag', 'black', 0, -.128, -.098 - i * .0135, .0216, .11, .0045, .0009)
    box('mag', 'rubber', 0, -.204, -.112, .0245, .012, .05, .003)
    for x in (-.004, .004): lathe('mag', 'brass', [(-.092, .0048), (-.112, .0048), (-.118, .0038), (-.122, .0015)], x, .004, 16)
    for s in (-1, 1): box('stock', 'steel', s * .0145, .046, .185, .0052, .0095, .15, .0015)
    prof('stock', 'poly', [(.25, .066), (.25, -.05), (.262, -.056), (.276, -.052), (.276, .062), (.266, .07)], .036, .005, seg=4); box('stock', 'black', 0, .044, .125, .036, .036, .014, .003); optic(.122, -.055); light(-.034, .03, -.262, .062)
elif KEY == 'dhol':
    BY = .053
    prof('body', 'gunblue', [(.095, .058), (.105, .03), (.085, -.014), (.06, -.022), (-.09, -.022), (-.128, -.012), (-.132, .058), (-.12, .068), (.06, .068)], .0335, .005, cuts=[raw_box(.0165, .047, -.07, .014, .021, .074), raw_box(0, -.022, -.072, .021, .02, .085)], seg=4); box('bolt', 'steel', .0112, .047, -.066, .006, .0185, .074, .001); box('body', 'steel', 0, -.0165, -.074, .019, .004, .08, .001)
    lathe('body', 'gunblue', [(-.13, .0148), (-.16, .0136), (-.62, .0122), (-.622, .0114)], 0, BY, hole=.0094); lathe('body', 'gunblue', [(-.13, .0135), (-.53, .0135), (-.532, .015), (-.552, .015), (-.556, .012)], 0, .0245); prof('body', 'gunblue', [(-.515, .066), (-.515, .012), (-.54, .012), (-.54, .066)], .013, .002); prof('body', 'gunblue', [(-.13, .0675), (-.61, .0655), (-.61, .0685), (-.13, .0715)], .0075, .0006)
    for i in range(18): box('body', 'gunblue', 0, .0665, -.15 - i * .0262, .0052, .004, .006, .0004)
    lathe('body', 'brass', [(-.598, .0022), (-.602, .0024), (-.606, .0018)], 0, .0725, 14); box('body', 'black', 0, .071, .045, .018, .006, .02, .0012)
    link(raw_ring([(-.009, .071), (.009, .071), (.009, .084), (-.009, .084)], .0425, .0475), 'body', 'black', .0012, 2, cuts=[raw_lathe([(.03, .0042), (.06, .0042)], 0, .0785, 20)])
    p = [(-.212, .0205), (-.218, .0235)]; z = -.222
    for i in range(9): p += [(z, .0245), (z - .0055, .0245), (z - .0075, .0222), (z - .0105, .0222)]; z -= .0125
    p += [(z - .004, .0235), (z - .012, .02)]; lathe('bolt', 'wood', p, 0, .0275, 36, .0004); box('bolt', 'gunblue', -.0125, .026, -.165, .0025, .009, .1, .0006); box('bolt', 'gunblue', .0125, .026, -.165, .0025, .009, .1, .0006)
    prof('body', 'wood', [(.08, .056), (.098, .05), (.12, .036), (.15, .03), (.16, -.002), (.115, -.012), (.094, -.03), (.082, -.055), (.07, -.088), (.03, -.082), (.028, -.05), (.026, -.024), (.05, -.02)], .036, .012, seg=6); prof('stock', 'wood', [(.148, .032), (.3, .03), (.312, -.075), (.24, -.052), (.158, -.004)], .038, .013, seg=6); prof('stock', 'rubber', [(.3, .031), (.312, -.077), (.327, -.075), (.318, .028)], .04, .005, seg=4)
    trigger_group(-.026, -.02, .012); box('body', 'steel', 0, -.022, .02, .026, .006, .006, .0012)
    for x in (-.0172, .0172): pin('body', x, -.006, .005); pin('body', x, -.008, -.045); pin('body', x, .04, .075, .0036)
    box('body', 'poly', -.0195, .03, -.055, .005, .03, .115, .0015)  # side saddle with spare shells
    for i in range(5):
        z = -.012 - i * .0222; link(raw_lathe([(0, .0103), (.004, .0103), (.004, .0099), (.014, .0099)], seg=24), 'body', 'brass', .0004, 1, m=T(-.0315, .012, z) @ RX(-math.pi / 2)); link(raw_lathe([(.014, .0099), (.052, .0099), (.056, .0085)], seg=24), 'body', 'shell', .0005, 1, m=T(-.0315, .012, z) @ RX(-math.pi / 2))
    text('DHOL-12', .0171, .017, -.055, .0125); text('12 GA  70 mm  MJM ARMS', .0171, .0065, -.055, .0044); light(0, -.006, -.49, .07, False)
    lathe('mag', 'shell', [(-.05, .0099), (-.09, .0099), (-.094, .0085)], 0, -.004, 24); lathe('mag', 'brass', [(-.036, .0103), (-.04, .0103), (-.04, .0099), (-.05, .0099)], 0, -.004, 24)


def export(obs, name, extra):
    V = []; NN = []; UV = []; head = {'parts': {}, **extra}; seen = {}; I = []
    for ob, tag in obs:
        me = ob.data; me.calc_loop_triangles(); at = me.attributes['part'].data; uv = me.uv_layers.active.data; cn = me.corner_normals; seen.clear()
        for pi, pn in enumerate(PARTS):
            st = len(I)
            for t in me.loop_triangles:
                if at[t.polygon_index].value != pi: continue
                for l in t.loops:
                    v = me.loops[l].vertex_index; n = cn[l].vector; u = uv[l].uv; k = (pi, v, round(n.x, 2), round(n.y, 2), round(n.z, 2), round(u.x, 5), round(u.y, 5))
                    if k not in seen: seen[k] = len(V); V.append(tuple(me.vertices[v].co)); NN.append((*[max(-127, min(127, round(c * 127))) for c in n], 0)); UV.append(tuple(u))
                    I.append(seen[k])
            if len(I) > st: head['parts'][tag + pn] = [st, len(I) - st]
    head['n'] = len(V); head['i'] = len(I); j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(f'{OUT}/{name}.bin', 'wb') as f: f.write(struct.pack('<I', len(j)) + j + np.array(V, 'f4').tobytes() + np.array(NN, 'i1').tobytes() + np.array(UV, 'f4').tobytes() + np.array(I, 'u4').tobytes())
    print('GUN', name, len(V), 'verts', len(I) // 3, 'tris', head['parts'])


def lod(o, r):
    q = o.copy(); q.data = o.data.copy(); sc.collection.objects.link(q); q.modifiers.clear(); d = q.modifiers.new('d', 'DECIMATE'); d.ratio = r
    e = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); q.modifiers.clear(); q.data = e; return q


if KEY == 's9':
    bpy.ops.import_scene.gltf(filepath=A[2]); W = {'pistol_a': 'body', 'hammer_a': 'body', 'slide_a': 'bolt', 'magazine_loaded': 'mag', 'trigger_a': 'trigger'}; got = []
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        k = next((v for q, v in W.items() if o.name.endswith(q)), None)
        if not k: bpy.data.objects.remove(o); continue
        m = o.matrix_world.copy()
        if k == 'mag': m = T(-m.translation.x, -m.translation.y, -m.translation.z) @ m
        # Blender is z-up with the muzzle along +x; the game wants the muzzle along -z
        o.data.transform(Matrix(((0, -1, 0, 0), (0, 0, 1, -.02), (-1, 0, 0, 0), (0, 0, 0, 1))) @ m); o.parent = None; o.matrix_world = Matrix(); at = o.data.attributes.new('part', 'INT', 'FACE'); at.data.foreach_set('value', [PARTS.index(k)] * len(o.data.polygons)); got.append(o)
    for o in bpy.data.objects: o.select_set(o in got)
    bpy.context.view_layer.objects.active = got[0]; bpy.ops.object.join(); G = got[0]; export([(G, ''), (lod(G, .16), 'l_')], KEY, {}); sys.exit()
for o in bpy.data.objects: o.select_set(False)
for o in OBJ: o.select_set(True)
bpy.context.view_layer.objects.active = OBJ[0]; bpy.ops.object.join(); G = OBJ[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-6); bpy.ops.uv.smart_project(angle_limit=1.1, island_margin=.0015, scale_to_bounds=False); bpy.ops.uv.pack_islands(margin=.002, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth_by_angle(angle=.7); w = G.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; bpy.ops.object.modifier_apply(modifier='w')
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA'):
    try:
        pr.compute_device_type = t; pr.get_devices()
        for d in pr.devices: d.use = d.type == t
        sc.cycles.device = 'GPU'; break
    except Exception as e: print(t, e)
sc.cycles.samples = 24; sc.render.bake.margin = 6


def bake(kind, name, nc):
    im = bpy.data.images.new(name, RES, RES); im.colorspace_settings.name = 'Non-Color' if nc else 'sRGB'
    for t, e, o, d, c, orm, i in TEX.values():
        i.image = im; t.nodes.active = i
        for l in list(o.inputs[0].links): t.links.remove(l)
        if kind == 'NORMAL': t.links.new(d.outputs[0], o.inputs[0])
        else: t.links.new(orm if nc else c, e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
    bpy.ops.object.bake(type=kind); im.filepath_raw = f'{OUT}/{name}.png'; im.file_format = 'PNG'; im.save()


bpy.ops.object.select_all(action='DESELECT'); G.select_set(True); bpy.context.view_layer.objects.active = G
bake('EMIT', KEY + '_c', False); bake('EMIT', KEY + '_o', True); bake('NORMAL', KEY + '_n', True)
export([(G, ''), (lod(G, .16), 'l_')], KEY, {})
