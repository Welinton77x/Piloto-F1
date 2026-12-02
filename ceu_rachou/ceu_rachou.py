"""
O CÉU RACHOU — trecho de 5 s (1080x1920, 30 fps) no estilo cartoon low-poly
(cena noturna de rua, personagem de moletom amarelo olhando pro céu que racha).

Feito para Blender 4.2 a 4.5 (EEVEE). Como rodar (terminal ou Claude Code):

  # só monta a cena e salva o .blend
  blender -b --factory-startup -P ceu_rachou.py

  # prévia rápida: 3 quadros em PNG (frames 20, 60, 110)
  blender -b --factory-startup -P ceu_rachou.py -- --preview

  # monta e renderiza o MP4 completo
  blender -b --factory-startup -P ceu_rachou.py -- --render

Saída: pasta render_ceu_rachou/ ao lado deste script.
"""
import bpy, bmesh, math, random, os, sys
from mathutils import Vector, Matrix

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
try:
    BASE = os.path.dirname(os.path.abspath(__file__))
except NameError:
    BASE = os.getcwd()
OUT = os.path.join(BASE, "render_ceu_rachou")
os.makedirs(OUT, exist_ok=True)

FPS, F_END = 30, 150
random.seed(7)
scene = bpy.context.scene
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)


# ------------------------------------------------------------------ utilidades
def lin(h):
    """hex sRGB -> RGB linear"""
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def link(ob):
    scene.collection.objects.link(ob)
    return ob


def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    e = link(bpy.data.objects.new(name, None))
    e.empty_display_size = 0.2
    if parent:
        e.parent = parent
    e.location = loc
    e.rotation_euler = rot
    return e


def key(ob, path, frame, value):
    setattr(ob, path, value)
    ob.keyframe_insert(data_path=path, frame=frame)


def fcurves_of(ob):
    act = ob.animation_data.action
    try:
        return list(act.fcurves)
    except AttributeError:  # Blender 5 (slotted actions)
        from bpy_extras import anim_utils
        cb = anim_utils.action_get_channelbag_for_slot(act, ob.animation_data.action_slot)
        return list(cb.fcurves)


# ------------------------------------------------------------------ materiais
SHADOW = lin("#A3AADB")  # tom azulado da sombra (multiplica a cor base)


def toon(name, hexcol):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    N.clear()
    out = N.new("ShaderNodeOutputMaterial")
    dif = N.new("ShaderNodeBsdfDiffuse")
    s2r = N.new("ShaderNodeShaderToRGB")
    ramp = N.new("ShaderNodeValToRGB")
    mul = N.new("ShaderNodeVectorMath")
    mul.operation = "MULTIPLY"
    em = N.new("ShaderNodeEmission")
    L.new(dif.outputs[0], s2r.inputs[0])
    L.new(s2r.outputs[0], ramp.inputs[0])
    L.new(ramp.outputs[0], mul.inputs[0])
    L.new(mul.outputs[0], em.inputs[0])
    L.new(em.outputs[0], out.inputs[0])
    cr = ramp.color_ramp
    cr.interpolation = "EASE"
    cr.elements[0].position = 0.02
    cr.elements[0].color = (*SHADOW, 1)
    cr.elements[1].position = 0.30
    cr.elements[1].color = (1, 1, 1, 1)
    mul.inputs[1].default_value = lin(hexcol)
    return m


def emit(name, hexcol, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[0].default_value = (*lin(hexcol), 1)
    em.inputs[1].default_value = strength
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


def gradient_emit(name, stops, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    N.clear()
    out = N.new("ShaderNodeOutputMaterial")
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    ramp = N.new("ShaderNodeValToRGB")
    em = N.new("ShaderNodeEmission")
    em.inputs[1].default_value = strength
    L.new(tc.outputs["Generated"], sep.inputs[0])
    L.new(sep.outputs[1], ramp.inputs[0])
    L.new(ramp.outputs[0], em.inputs[0])
    L.new(em.outputs[0], out.inputs[0])
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = stops[0][0], (*lin(stops[0][1]), 1)
    els[1].position, els[1].color = stops[-1][0], (*lin(stops[-1][1]), 1)
    for pos, col in stops[1:-1]:
        e = els.new(pos)
        e.color = (*lin(col), 1)
    return m


OUTLINE = emit("Contorno", "#0B0B14")
OUTLINE.use_backface_culling = True

M_YEL = toon("Moletom", "#F2B21C")
M_YEL_D = toon("MoletomEscuro", "#D48F17")
M_SKIN = toon("Pele", "#F0B88A")
M_HAIR = toon("Cabelo", "#3B2417")
M_PANTS = toon("Calca", "#2E4C9C")
M_SHOE = toon("Tenis", "#F2F2F2")
M_WHITE_E = emit("OlhoBranco", "#FFFFFF")
M_BLACK_E = emit("Preto", "#111111")
M_MOUTH_E = emit("Boca", "#3A1212")
M_BROW_E = emit("Sobrancelha", "#2A170E")
M_ASPHALT = toon("Asfalto", "#2B3050")
M_SIDEWALK = toon("Calcada", "#5A6082")
M_LANE = toon("Faixa", "#E8D27A")
M_POLE = toon("Poste", "#2A2D3E")
M_ROOF = toon("Telhado", "#4A4E6E")
M_WIN_ON = emit("JanelaAcesa", "#FFC46B", 2.2)
M_WIN_OFF = toon("JanelaApagada", "#1E2542")
M_BULB = emit("Lampada", "#FFD9A0", 6.0)
M_GREEN = emit("Rachadura", "#7CFF4F", 7.0)
M_GREEN_GLOW = emit("RachaduraHalo", "#2E8C2A", 1.4)
M_HOLE = gradient_emit("OutroCeu", [(0.0, "#FF9A4D"), (0.42, "#FF5C9A"), (1.0, "#5B1A6E")], 1.5)
M_SUN = emit("SolOutroCeu", "#FFF1C9", 3.0)
M_SHARD = emit("Caco", "#CFF6FF", 2.5)
M_CAP_W = emit("LegendaBranca", "#FFFFFF")
M_CAP_Y = emit("LegendaAmarela", "#FFD21F")
M_CAP_O = emit("LegendaContorno", "#000000")
BUILD_COLS = [toon(f"Predio{i}", c) for i, c in enumerate(
    ["#D9C7A7", "#B9A6C9", "#8E9BC4", "#C98F72", "#A7B3A0", "#E0D3B8"])]


# ------------------------------------------------------------------ geometria
def add_outline(ob, t):
    ob.data.materials.append(OUTLINE)
    mod = ob.modifiers.new("Contorno", "SOLIDIFY")
    mod.thickness = t
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.use_rim = False
    mod.material_offset = len(ob.data.materials) - 1


def prim(name, kind, half, loc, mat, parent=None, rot=(0, 0, 0), outline=0.012, bevel=0.0):
    bm = bmesh.new()
    if kind == "sphere":
        bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=1.0)
    elif kind == "cyl":
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=24,
                              radius1=1.0, radius2=1.0, depth=2.0)
    else:
        bmesh.ops.create_cube(bm, size=2.0)
    bmesh.ops.scale(bm, vec=Vector(half), verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if kind != "cube":
        for p in me.polygons:
            p.use_smooth = True
    ob = link(bpy.data.objects.new(name, me))
    if parent:
        ob.parent = parent
    ob.location = loc
    ob.rotation_euler = rot
    me.materials.append(mat)
    if bevel:
        b = ob.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
    if outline:
        add_outline(ob, outline)
    return ob


def curve_obj(name, pts, mat, bevel, parent=None, cyclic=False, z=0.0):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = bevel
    cu.bevel_resolution = 2
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, (x, y) in zip(sp.points, pts):
        p.co = (x, y, z, 1.0)
    sp.use_cyclic_u = cyclic
    cu.materials.append(mat)
    ob = link(bpy.data.objects.new(name, cu))
    if parent:
        ob.parent = parent
    return ob


# ------------------------------------------------------------------ rua e prédios
prim("Chao", "cube", (12, 130, 0.05), (0, 50, -0.05), M_ASPHALT, outline=0)
for sx in (-1, 1):
    prim(f"Calcada{sx}", "cube", (0.9, 130, 0.08), (sx * 3.6, 50, 0.08), M_SIDEWALK, outline=0.03)
for y in range(-4, 120, 6):
    prim(f"Faixa{y}", "cube", (0.08, 1.4, 0.005), (0, y, 0.006), M_LANE, outline=0)

win_on, win_off = bmesh.new(), bmesh.new()


def window(bm, x, y, z, w=1.1, h=1.5):
    vs = [bm.verts.new((x, y - w / 2, z - h / 2)), bm.verts.new((x, y + w / 2, z - h / 2)),
          bm.verts.new((x, y + w / 2, z + h / 2)), bm.verts.new((x, y - w / 2, z + h / 2))]
    bm.faces.new(vs)


for sx in (-1, 1):
    y = -8.0
    i = 0
    while y < 115:
        length = random.uniform(6, 10)
        depth = random.uniform(5, 8)
        height = random.uniform(9, 27)
        yc = y + length / 2
        mat = random.choice(BUILD_COLS)
        prim(f"Predio{sx}_{i}", "cube", (depth / 2, length / 2 - 0.05, height / 2),
             (sx * (4.5 + depth / 2), yc, height / 2), mat, outline=0.08)
        prim(f"Beiral{sx}_{i}", "cube", (depth / 2 + 0.25, length / 2 - 0.05, 0.18),
             (sx * (4.5 + depth / 2) - sx * 0.2, yc, height + 0.1), M_ROOF, outline=0.05)
        z = 3.2
        while z < height - 1.4:
            wy = y + 1.5
            while wy < y + length - 1.2:
                bm = win_on if random.random() < 0.45 else win_off
                window(bm, sx * 4.47, wy, z)
                wy += 2.4
            z += 3.1
        y += length
        i += 1

for name, bm, mat in (("JanelasAcesas", win_on, M_WIN_ON), ("JanelasApagadas", win_off, M_WIN_OFF)):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    link(bpy.data.objects.new(name, me))

# postes
for (x, y) in ((-3.3, 7.0), (3.3, 17.0), (-3.3, 30.0)):
    prim(f"Poste{y}", "cyl", (0.07, 0.07, 2.1), (x, y, 2.1), M_POLE, outline=0.02)
    prim(f"Braco{y}", "cube", (0.45, 0.05, 0.05), (x - math.copysign(0.4, x), y, 4.15), M_POLE, outline=0.02)
    prim(f"Lampada{y}", "sphere", (0.16, 0.16, 0.12), (x - math.copysign(0.8, x), y, 4.05), M_BULB, outline=0)
    ld = bpy.data.lights.new(f"LuzPoste{y}", "POINT")
    ld.energy, ld.color, ld.shadow_soft_size = 220, lin("#FFB66E"), 0.3
    lo = link(bpy.data.objects.new(f"LuzPoste{y}", ld))
    lo.location = (x - math.copysign(0.8, x), y, 3.8)

# ------------------------------------------------------------------ personagem
root = empty("Personagem", (0, 0, 0))
body = empty("Corpo", (0, 0, 0.78), parent=root)
for sx in (-1, 1):
    prim(f"Perna{sx}", "cyl", (0.085, 0.085, 0.37), (sx * 0.11, 0, 0.40), M_PANTS, parent=root)
    prim(f"Tenis{sx}", "cube", (0.095, 0.15, 0.055), (sx * 0.11, -0.04, 0.055), M_SHOE, parent=root, bevel=0.03)
prim("Moletom", "cube", (0.25, 0.165, 0.31), (0, 0, 0.27), M_YEL, parent=body, bevel=0.09)
prim("Capuz", "cyl", (0.2, 0.16, 0.07), (0, 0.03, 0.6), M_YEL_D, parent=body)
prim("Bolso", "cube", (0.15, 0.012, 0.075), (0, -0.168, 0.1), M_YEL_D, parent=body, outline=0.006, bevel=0.02)
for sx in (-1, 1):
    prim(f"Cordao{sx}", "cyl", (0.012, 0.012, 0.11), (sx * 0.065, -0.17, 0.44), M_BLACK_E, parent=body, outline=0)

shoulders = {}
for sx in (-1, 1):
    sh = empty(f"Ombro{sx}", (sx * 0.3, 0, 0.5), parent=body, rot=(0, -sx * 0.12, 0))
    prim(f"Manga{sx}", "cyl", (0.075, 0.075, 0.24), (0, 0, -0.2), M_YEL, parent=sh)
    prim(f"Mao{sx}", "sphere", (0.07, 0.07, 0.075), (0, 0, -0.47), M_SKIN, parent=sh)
    shoulders[sx] = sh

head = empty("Cabeca", (0, 0, 0.6), parent=body)
prim("Pescoco", "cyl", (0.07, 0.07, 0.06), (0, 0, 0.0), M_SKIN, parent=head, outline=0)
prim("Rosto", "sphere", (0.27, 0.26, 0.28), (0, 0, 0.27), M_SKIN, parent=head)
prim("Cabelo", "sphere", (0.285, 0.28, 0.2), (0, 0.035, 0.40), M_HAIR, parent=head)
prim("Boina", "sphere", (0.31, 0.3, 0.1), (0.02, 0.02, 0.53), M_HAIR, parent=head, rot=(0.12, 0.1, 0))
prim("Nariz", "sphere", (0.035, 0.03, 0.03), (0, -0.265, 0.22), M_SKIN, parent=head, outline=0.006)
mouth = prim("Boca", "sphere", (0.045, 0.02, 0.02), (0, -0.25, 0.15), M_MOUTH_E, parent=head, outline=0)
eyes, pupils, brows = [], [], []
for sx in (-1, 1):
    eye = prim(f"Olho{sx}", "sphere", (0.06, 0.03, 0.07), (sx * 0.095, -0.235, 0.28), M_WHITE_E,
               parent=head, outline=0.006)
    pupils.append(prim(f"Pupila{sx}", "sphere", (0.026, 0.015, 0.03), (0, -0.022, 0.0), M_BLACK_E,
                       parent=eye, outline=0))
    brows.append(prim(f"Sobrancelha{sx}", "cube", (0.05, 0.012, 0.013), (sx * 0.095, -0.247, 0.355),
                      M_BROW_E, parent=head, outline=0, rot=(0, sx * 0.15, 0)))
    eyes.append(eye)

# animação do personagem: ouve o estalo, olha pra cima, cara de choque
key(head, "rotation_euler", 1, (0, 0, 0))
key(head, "rotation_euler", 16, (0, 0, 0))
key(head, "rotation_euler", 30, (-0.52, 0, 0.04))
key(head, "rotation_euler", 36, (-0.46, 0, 0.0))
key(head, "rotation_euler", F_END, (-0.5, 0, -0.03))
key(body, "rotation_euler", 16, (0, 0, 0))
key(body, "rotation_euler", 32, (-0.1, 0, 0))
key(body, "rotation_euler", F_END, (-0.11, 0, 0))
key(root, "location", 16, (0, 0, 0))
key(root, "location", 34, (0, 0.12, 0))
for sx, sh in shoulders.items():
    key(sh, "rotation_euler", 24, (0, -sx * 0.12, 0))
    key(sh, "rotation_euler", 34, (0, -sx * 0.5, 0))
    key(sh, "rotation_euler", F_END, (0, -sx * 0.44, 0))
for e in eyes:
    key(e, "scale", 26, (1, 1, 1))
    key(e, "scale", 32, (1.35, 1.35, 1.35))
    key(e, "scale", F_END, (1.3, 1.3, 1.3))
for p in pupils:
    key(p, "scale", 26, (1, 1, 1))
    key(p, "scale", 32, (0.7, 0.7, 0.7))
for b in brows:
    z0 = b.location.z
    key(b, "location", 26, (b.location.x, b.location.y, z0))
    key(b, "location", 32, (b.location.x, b.location.y, z0 + 0.035))
key(mouth, "scale", 26, (1, 1, 1))
key(mouth, "scale", 34, (0.85, 1, 2.6))
key(mouth, "scale", F_END, (0.9, 1, 2.4))

# ------------------------------------------------------------------ céu rachando
CRACK_C = Vector((0, 44, 37.3))
CRACK_R = math.radians(128)  # plano virado pra câmera
crack = empty("Rachadura", tuple(CRACK_C), rot=(CRACK_R, 0, 0))
RW = Matrix.Rotation(CRACK_R, 4, "X")

# linhas verdes crescendo a partir do centro
lines = []


def walk(start, ang, total, segs):
    pts, p, a = [start], start, ang
    for _ in range(segs):
        a += random.uniform(-0.45, 0.45)
        step = total / segs * random.uniform(0.6, 1.4)
        p = (p[0] + math.cos(a) * step, p[1] + math.sin(a) * step)
        pts.append(p)
    return pts


N_MAIN = 16
for i in range(N_MAIN):
    ang = 2 * math.pi * i / N_MAIN + random.uniform(-0.2, 0.2)
    r0 = random.uniform(0, 1.2)
    start = (math.cos(ang) * r0, math.sin(ang) * r0 * 1.6)
    segs = random.randint(7, 10)
    pts = walk(start, ang, random.uniform(16, 32), segs)
    f0 = random.uniform(14, 24)
    dur = random.uniform(22, 34)
    lines.append((pts, 0.14, f0, dur))
    for k in range(2, segs - 1):
        if random.random() < 0.3:
            sub = walk(pts[k], ang + random.choice([-1, 1]) * random.uniform(0.5, 1.0),
                       random.uniform(5, 11), random.randint(4, 6))
            lines.append((sub, 0.08, f0 + dur * k / segs, random.uniform(10, 16)))

for j, (pts, bev, f0, dur) in enumerate(lines):
    ob = curve_obj(f"Linha{j}", pts, M_GREEN, bev, parent=crack)
    cu = ob.data
    try:
        cu.bevel_factor_mapping_end = "SPLINE"
    except Exception:
        pass
    key(cu, "bevel_factor_end", int(f0), 0.0)
    key(cu, "bevel_factor_end", int(f0 + dur), 1.0)
    key(ob, "hide_render", 1, True)
    key(ob, "hide_render", int(f0) + 1, False)

# buraco que abre mostrando "outro céu"
hole_pts = []
NH = 46
for i in range(NH):
    a = 2 * math.pi * i / NH
    r = random.uniform(0.8, 1.1) * (1.15 if i % 2 == 0 else 0.92)
    hole_pts.append((math.cos(a) * 6.0 * r, math.sin(a) * 12.5 * r))
bm = bmesh.new()
bm.faces.new([bm.verts.new((x, y, 0)) for x, y in hole_pts])
me = bpy.data.meshes.new("Buraco")
bm.to_mesh(me)
bm.free()
me.materials.append(M_HOLE)
hole = link(bpy.data.objects.new("Buraco", me))
hole.parent = crack
hole.location = (0, 0, 0.05)
curve_obj("BordaBuraco", hole_pts, M_GREEN, 0.3, parent=hole, cyclic=True, z=0.05)
curve_obj("HaloBuraco", hole_pts, M_GREEN_GLOW, 0.8, parent=hole, cyclic=True, z=0.02)
bm = bmesh.new()
bmesh.ops.create_circle(bm, cap_ends=True, segments=40, radius=2.6)
me = bpy.data.meshes.new("Sol")
bm.to_mesh(me)
bm.free()
me.materials.append(M_SUN)
sun_disc = link(bpy.data.objects.new("Sol", me))
sun_disc.parent = hole
sun_disc.location = (0.6, -3.5, 0.03)

key(hole, "hide_render", 1, True)
key(hole, "hide_render", 38, False)
key(hole, "scale", 38, (0.02, 0.02, 1))
key(hole, "scale", 62, (1.06, 1.06, 1))
key(hole, "scale", 72, (1, 1, 1))

# cacos de vidro voando na direção da câmera
for i in range(40):
    s = random.uniform(0.4, 1.5)
    bm = bmesh.new()
    bm.faces.new([bm.verts.new((-s / 2, -s / 3, 0)), bm.verts.new((s / 2, -s / 4, 0)),
                  bm.verts.new((random.uniform(-0.3, 0.3) * s, s * random.uniform(0.5, 1.0), 0))])
    me = bpy.data.meshes.new(f"Caco{i}")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(M_SHARD)
    sh = link(bpy.data.objects.new(f"Caco{i}", me))
    a = random.uniform(0, 2 * math.pi)
    rr = random.uniform(0.6, 1.1)
    p0 = CRACK_C + RW @ Vector((math.cos(a) * 6 * rr, math.sin(a) * 12.5 * rr, 0.3))
    p1 = p0 + Vector((math.cos(a) * random.uniform(3, 10), -random.uniform(15, 35), -random.uniform(12, 28)))
    f0 = random.randint(42, 70)
    dur = random.randint(45, 70)
    r0 = Vector([random.uniform(0, 6.28) for _ in range(3)])
    key(sh, "scale", 1, (0, 0, 0))
    key(sh, "scale", f0 - 1, (0, 0, 0))
    key(sh, "scale", f0, (1, 1, 1))
    key(sh, "location", f0, tuple(p0))
    key(sh, "location", f0 + dur, tuple(p1))
    key(sh, "rotation_euler", f0, tuple(r0))
    key(sh, "rotation_euler", f0 + dur, tuple(r0 + Vector([random.uniform(-6, 6) for _ in range(3)])))

# ------------------------------------------------------------------ luzes e céu
moon = bpy.data.lights.new("Lua", "SUN")
moon.energy, moon.color, moon.angle = 2.2, lin("#A9B8FF"), math.radians(3)
mo = link(bpy.data.objects.new("Lua", moon))
mo.rotation_euler = (math.radians(55), 0, math.radians(-25))

gsun = bpy.data.lights.new("LuzVerde", "SUN")
gsun.color = lin("#8CFF6A")
go = link(bpy.data.objects.new("LuzVerde", gsun))
go.rotation_euler = (math.radians(-37), 0, 0)
key(gsun, "energy", 1, 0.0)
key(gsun, "energy", 36, 0.0)
key(gsun, "energy", 55, 3.5)
key(gsun, "energy", F_END, 2.5)

warm = bpy.data.lights.new("LuzQuente", "POINT")
warm.energy, warm.color, warm.shadow_soft_size = 300, lin("#FFB36B"), 0.5
wo = link(bpy.data.objects.new("LuzQuente", warm))
wo.location = (-2.0, -1.2, 2.8)

world = bpy.data.worlds.new("CeuNoturno")
scene.world = world
world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
bg = wn.get("Background") or wn.new("ShaderNodeBackground")
tc = wn.new("ShaderNodeTexCoord")
sep = wn.new("ShaderNodeSeparateXYZ")
ramp = wn.new("ShaderNodeValToRGB")
wl.new(tc.outputs["Generated"], sep.inputs[0])
wl.new(sep.outputs[2], ramp.inputs[0])
wl.new(ramp.outputs[0], bg.inputs[0])
els = ramp.color_ramp.elements
els[0].position, els[0].color = 0.0, (*lin("#23255A"), 1)
els[1].position, els[1].color = 1.0, (*lin("#05081C"), 1)
els.new(0.45).color = (*lin("#0E1440"), 1)
bg.inputs[1].default_value = 1.0
out_w = wn.get("World Output") or wn.new("ShaderNodeOutputWorld")
if not out_w.inputs[0].is_linked:
    wl.new(bg.outputs[0], out_w.inputs[0])

# ------------------------------------------------------------------ câmera
cd = bpy.data.cameras.new("Camera")
cd.lens = 24
cd.sensor_fit = "AUTO"
cd.clip_end = 600
cam = link(bpy.data.objects.new("Camera", cd))
scene.camera = cam
tgt = empty("AlvoCamera", (0, 20, 8))
con = cam.constraints.new("TRACK_TO")
con.target = tgt
con.track_axis = "TRACK_NEGATIVE_Z"
con.up_axis = "UP_Y"
key(cam, "location", 1, (0.3, -3.4, 0.55))
key(cam, "location", F_END, (0.15, -2.6, 0.62))
key(tgt, "location", 1, (0, 20, 8))
key(tgt, "location", F_END, (0, 20, 10))
for fc in fcurves_of(cam):
    if fc.data_path == "location" and fc.array_index in (0, 2):
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
        nz = fc.modifiers.new("NOISE")
        nz.scale, nz.strength, nz.phase = 2.5, 0.09, fc.array_index * 10
        nz.use_restricted_range = True
        nz.frame_start, nz.frame_end = 38, 85
        nz.blend_in, nz.blend_out = 4, 20

# ------------------------------------------------------------------ legenda (karaokê)
FONT = None
cands = [os.environ.get("FONTE_LEGENDA", ""), os.path.join(BASE, "RobotoCondensed-Bold.ttf"),
         os.path.join(BASE, "Poppins-Bold.ttf"), "C:/Windows/Fonts/arialbd.ttf",
         "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
for c in cands:
    if c and os.path.exists(c):
        try:
            FONT = bpy.data.fonts.load(c)
            break
        except Exception:
            pass

CAP_D, CAP_SIZE, CAP_Y = 1.2, 0.085, -0.40
WORDS = [("O", 8, M_CAP_W), ("CÉU", 14, M_CAP_W), ("RACHOU", 30, M_CAP_Y)]


def text_obj(name, body, mat, offset=0.0):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = CAP_SIZE
    cu.align_x = "LEFT"
    cu.align_y = "CENTER"
    cu.offset = offset
    if FONT:
        cu.font = FONT
    cu.materials.append(mat)
    return link(bpy.data.objects.new(name, cu))


caps = []
for w, f, mat in WORDS:
    t = text_obj(f"Leg_{w}", w, mat)
    o = text_obj(f"LegC_{w}", w, M_CAP_O, offset=0.006)
    t.parent = cam
    o.parent = t
    o.location = (0, 0, -0.002)
    caps.append((t, o, f))
bpy.context.view_layer.update()
widths = [(t.dimensions.x or len(t.data.body) * CAP_SIZE * 0.62) for t, _, _ in caps]
gap = CAP_SIZE * 0.3
x = -(sum(widths) + gap * (len(widths) - 1)) / 2
for (t, o, f), w in zip(caps, widths):
    t.location = (x, CAP_Y, -CAP_D)
    x += w + gap
    for ob in (t, o):
        key(ob, "hide_render", 1, True)
        key(ob, "hide_render", f, False)
    key(t, "scale", f, (0.6, 0.6, 0.6))
    key(t, "scale", f + 3, (1.1, 1.1, 1.1))
    key(t, "scale", f + 6, (1, 1, 1))

# ------------------------------------------------------------------ render
for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
    try:
        scene.render.engine = eng
        break
    except TypeError:
        pass
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 100
r.fps = FPS
scene.frame_start, scene.frame_end = 1, F_END
try:
    scene.eevee.taa_render_samples = 64
except Exception:
    pass
try:
    r.use_motion_blur = True
    r.motion_blur_shutter = 0.5
except Exception:
    try:
        scene.eevee.use_motion_blur = True
    except Exception:
        pass
scene.view_settings.view_transform = "Standard"
try:
    scene.view_settings.look = "None"
except Exception:
    pass


def setup_bloom():
    if bpy.app.version < (4, 2, 0):
        try:
            scene.eevee.use_bloom = True
            scene.eevee.bloom_threshold = 0.9
            scene.eevee.bloom_intensity = 0.08
            return
        except Exception:
            pass
    try:
        scene.use_nodes = True
        tree = scene.node_tree
        tree.nodes.clear()
        rl = tree.nodes.new("CompositorNodeRLayers")
        gl = tree.nodes.new("CompositorNodeGlare")
        for gt in ("BLOOM", "FOG_GLOW"):
            try:
                gl.glare_type = gt
                break
            except Exception:
                pass
        for k, v in (("quality", "HIGH"), ("threshold", 0.75), ("size", 8), ("mix", 0.0)):
            try:
                setattr(gl, k, v)
            except Exception:
                try:
                    gl.inputs[k.capitalize()].default_value = v
                except Exception:
                    pass
        comp = tree.nodes.new("CompositorNodeComposite")
        tree.links.new(rl.outputs["Image"], gl.inputs["Image"])
        tree.links.new(gl.outputs["Image"], comp.inputs["Image"])
    except Exception as e:
        print("AVISO: brilho (bloom) não configurado nesta versão:", e)


setup_bloom()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "ceu_rachou.blend"))
print("Cena salva em", OUT)

if "--preview" in ARGS:
    r.image_settings.file_format = "PNG"
    for f in (20, 60, 110):
        scene.frame_set(f)
        r.filepath = os.path.join(OUT, f"previa_{f:03d}.png")
        bpy.ops.render.render(write_still=True)
    print("Prévias prontas em", OUT)
elif "--render" in ARGS:
    s = r.image_settings
    try:
        try:
            s.media_type = "VIDEO"
        except Exception:
            pass
        s.file_format = "FFMPEG"
        r.ffmpeg.format = "MPEG4"
        r.ffmpeg.codec = "H264"
        r.ffmpeg.constant_rate_factor = "HIGH"
        r.filepath = os.path.join(OUT, "ceu_rachou_")
    except Exception as e:
        print("AVISO: sem saída MP4 direta (", e, ") — gerando PNGs")
        s.file_format = "PNG"
        r.filepath = os.path.join(OUT, "frame_")
    bpy.ops.render.render(animation=True)
    print("Render pronto em", OUT)
