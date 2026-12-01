"""Salon: zabudowa RTV z witrynami łukowymi (wg SALON_WYMIARY ZABUDOWY.pdf),
stolik kawowy naprzeciwko narożnika i organiczny dywan.

Zabudowa stoi na ścianie wschodniej salonu (lico X = 5.048, od narożnika
północnego Y = 6.753 w stronę południa). Klimatyzator Panasonic zostaje na
swoim miejscu (Y 2.615–3.485, Z 2.16–2.455), więc układ z rysunku
(180 + 180 + słupek 42) jest skorygowany tak, żeby go omijał:
  0.00–1.80 m  moduł RTV bez zmian, fornir dębowy (szuflady 2×25, wnęka TV 120, półka, wnęka 55)
  1.80–3.17 m  dwie witryny łukowe zwężone do 2 × 63 cm, lakier kremowy + szkło Kathedral Klein
               (≈10 cm odstępu od boku klimatyzatora)
  3.17–4.16 m  zamiast słupka 42 cm niska komoda dębowa 99 × 61 cm pod klimatyzatorem;
               ściana kończy się na Y = 2.573, zaraz za jednostką
               (kontynuuje linię szuflad, pod jednostką zostaje 1.55 m wolnej ściany)
Cokół 8 cm z trawertynu, głębokość 40 cm. Strop w modelu jest na 2.60 m
(rysunek zakłada 2.55), więc górna blenda ma 22 cm zamiast 15 cm.
"""
import math
import bpy
import bmesh
from mathutils import Vector

BLEND_PATH = "/Users/mateusz/.t3/projects/mieszkanie-michaly/output/A1_108_sciany_3D.blend"
COL_BUILTIN = "16 | Zabudowa RTV salon"
COL_LOUNGE = "17 | Stolik i dywan"

WALL_X = 5.048     # lico ściany wschodniej salonu
CORNER_Y = 6.753   # lico ściany północnej
DEPTH = 0.40
CEILING = 2.60

# Wysokości (m)
PLINTH = 0.08
DRAWERS_TOP = 0.61
SHELF_Z = 1.81
CARCASS_TOP = 2.38

# Witryny łukowe
GLASS_END = 3.17   # koniec witryn (bok klimatyzatora: u = 6.753 - 3.485 = 3.268)
DRESSER_END = 4.16 # koniec komody = 2 cm przed narożnikiem ściany (Y 2.573)
DOORS = [(1.84, 2.47), (2.50, 3.13)]
DOOR_BOTTOM = 0.10
ARCH_R = (DOORS[0][1] - DOORS[0][0]) / 2
APEX = 2.32
SPRING = APEX - ARCH_R
GLASS_SHELVES = (0.62, 1.10, 1.58, SPRING)


# ----------------------------------------------------------------- helpers
def get_or_create_collection(name):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(col)
    else:
        for obj in list(col.objects):
            bpy.data.objects.remove(obj, do_unlink=True)
    return col


def principled(name, color, roughness, metallic=0.0, alpha=1.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Alpha"].default_value = alpha
    if alpha < 1.0:
        mat.surface_render_method = "BLENDED"
    return mat


def box_uv(mesh, scale=1.0):
    """Cube projection in object space, 1 UV unit = 1/scale m (for image textures)."""
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv = mesh.uv_layers.active.data
    for poly in mesh.polygons:
        n = poly.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in poly.loop_indices:
            co = mesh.vertices[mesh.loops[li].vertex_index].co
            a, b = [(co.y, co.z), (co.x, co.z), (co.x, co.y)][ax]
            uv[li].uv = (a * scale, b * scale)


def add_box(bm, x0, x1, y0, y1, z0, z1):
    res = bmesh.ops.create_cube(bm, size=1.0)
    for v in res["verts"]:
        v.co.x = (x0 + x1) * 0.5 + v.co.x * (x1 - x0)
        v.co.y = (y0 + y1) * 0.5 + v.co.y * (y1 - y0)
        v.co.z = (z0 + z1) * 0.5 + v.co.z * (z1 - z0)


def ubox(bm, u0, u1, d0, d1, z0, z1):
    """Box in builtin-local coords: u along the wall (from north corner), d = depth from wall."""
    add_box(bm, u0, u1, -d1, -d0, z0, z1)


def prism(bm, pts_uz, d0, d1):
    """Extrude a planar (u, z) polygon between depths d0..d1 (local y = -d)."""
    front = [bm.verts.new((u, -d1, z)) for u, z in pts_uz]
    back = [bm.verts.new((u, -d0, z)) for u, z in pts_uz]
    n = len(pts_uz)
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front[i], back[i], back[j], front[j]))


def arc(cu, cz, r, a0, a1, segs):
    return [(cu + r * math.cos(a0 + (a1 - a0) * i / segs), cz + r * math.sin(a0 + (a1 - a0) * i / segs)) for i in range(segs + 1)]


def add_cylinder(bm, p0, p1, radius, segs=16):
    axis = Vector(p1) - Vector(p0)
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=radius, radius2=radius, depth=axis.length)
    quat = Vector((0, 0, 1)).rotation_difference(axis.normalized())
    mid = (Vector(p0) + Vector(p1)) * 0.5
    for v in res["verts"]:
        v.co = mid + quat @ v.co


def lathe(bm, profile, center, segs=28):
    """Revolve [(r, z)] profile around a vertical axis at center (x, y)."""
    rings = []
    for r, z in profile:
        rings.append([bm.verts.new((center[0] + r * math.cos(2 * math.pi * i / segs), center[1] + r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)])
    for a, b in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])


def superellipse(cx, cy, ax, ay, p, n=72, wobble=0.0):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        k = 1.0 + wobble * math.sin(2 * t + 0.7)
        pts.append((cx + k * ax * math.copysign(abs(c) ** (2 / p), c), cy + k * ay * math.copysign(abs(s) ** (2 / p), s)))
    return pts


def loft(bm, rings_xyz, cap=True):
    rings = [[bm.verts.new(p) for p in ring] for ring in rings_xyz]
    n = len(rings[0])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])


def finish(name, bm, col, mat, parent=None, smooth=False, uv_scale=None):
    mesh = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    if uv_scale:
        box_uv(mesh, uv_scale)
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.parent = parent
    mesh.materials.append(mat)
    return obj


# ----------------------------------------------------------------- builtin
def build_builtin(col, m):
    root = bpy.data.objects.new("Zabudowa RTV | 416 × 260 × 40 cm", None)
    col.objects.link(root)
    # Local +X runs along the wall to the south (world -Y), local -Y faces the room (world -X).
    root.location = (WALL_X, CORNER_Y, 0.0)
    root.rotation_euler = (0.0, 0.0, -math.pi / 2)

    # Travertine plinth under all three modules.
    bm = bmesh.new()
    ubox(bm, 0.0, DRESSER_END, 0.0, DEPTH, 0.0, PLINTH)
    finish("Zabudowa | cokół trawertyn", bm, col, m["travertine"], root, uv_scale=1.4)

    # --- Moduł RTV + słupek: fornir dębowy
    bm = bmesh.new()
    ubox(bm, 0.00, 0.02, 0.0, DEPTH, PLINTH, CARCASS_TOP)            # bok lewy
    ubox(bm, 1.78, 1.80, 0.0, DEPTH, PLINTH, CARCASS_TOP)            # bok prawy
    ubox(bm, 0.02, 1.78, 0.0, 0.02, DRAWERS_TOP, CARCASS_TOP)        # plecy wnęki
    ubox(bm, 0.02, 1.78, 0.02, DEPTH, DRAWERS_TOP - 0.02, DRAWERS_TOP)  # blat nad szufladami
    ubox(bm, 0.02, 1.78, 0.02, DEPTH, SHELF_Z, SHELF_Z + 0.02)       # półka
    ubox(bm, 0.02, 1.78, 0.02, DEPTH, CARCASS_TOP - 0.02, CARCASS_TOP)  # wieniec górny
    # Fronty szuflad 2 × 2 (push-to-open, bez uchwytów)
    for u0, u1 in ((0.022, 0.898), (0.902, 1.778)):
        for z0, z1 in ((PLINTH + 0.003, 0.333), (0.337, DRAWERS_TOP - 0.023)):
            ubox(bm, u0, u1, DEPTH - 0.019, DEPTH, z0, z1)
    # Komoda pod klimatyzatorem (zamiast słupka 42 cm): h = 61 cm jak szuflady RTV
    ubox(bm, DRESSER_END - 0.02, DRESSER_END, 0.0, DEPTH, PLINTH, DRAWERS_TOP)
    ubox(bm, GLASS_END, DRESSER_END, 0.0, DEPTH, DRAWERS_TOP - 0.02, DRAWERS_TOP)
    mid = (GLASS_END + DRESSER_END) / 2
    for u0, u1 in ((GLASS_END + 0.002, mid - 0.002), (mid + 0.002, DRESSER_END - 0.022)):
        for z0, z1 in ((PLINTH + 0.003, 0.333), (0.337, DRAWERS_TOP - 0.023)):
            ubox(bm, u0, u1, DEPTH - 0.019, DEPTH, z0, z1)
    finish("Zabudowa | fornir dębowy", bm, col, m["oak"], root)

    # Ciemny korpus szuflad widoczny w szczelinach frontów
    bm = bmesh.new()
    ubox(bm, 0.02, 1.78, 0.02, DEPTH - 0.02, PLINTH, DRAWERS_TOP - 0.02)
    ubox(bm, GLASS_END, DRESSER_END - 0.02, 0.0, DEPTH - 0.02, PLINTH, DRAWERS_TOP - 0.02)
    finish("Zabudowa | szczeliny frontów", bm, col, m["shadow"], root)

    # --- Witryny: lakier kremowy
    bm = bmesh.new()
    ubox(bm, 0.0, GLASS_END, 0.0, DEPTH, CARCASS_TOP, CEILING)       # górna blenda
    ubox(bm, 1.80, 1.82, 0.0, DEPTH, PLINTH, CARCASS_TOP)            # bok
    ubox(bm, GLASS_END - 0.02, GLASS_END, 0.0, DEPTH, PLINTH, CARCASS_TOP)  # bok
    ubox(bm, 1.82, GLASS_END - 0.02, 0.0, 0.02, PLINTH, CARCASS_TOP)  # plecy
    ubox(bm, 1.82, GLASS_END - 0.02, 0.02, DEPTH - 0.02, PLINTH, DOOR_BOTTOM)  # wieniec dolny
    for z in GLASS_SHELVES:
        ubox(bm, 1.82, GLASS_END - 0.02, 0.02, DEPTH - 0.05, z - 0.009, z + 0.009)
    # Lico ramy: słupki między drzwiami i nad łukami (spandrele)
    ubox(bm, 1.82, DOORS[0][0], DEPTH - 0.02, DEPTH, DOOR_BOTTOM, CARCASS_TOP)
    ubox(bm, DOORS[0][1], DOORS[1][0], DEPTH - 0.02, DEPTH, DOOR_BOTTOM, CARCASS_TOP)
    ubox(bm, DOORS[1][1], GLASS_END - 0.02, DEPTH - 0.02, DEPTH, DOOR_BOTTOM, CARCASS_TOP)
    for a, b in DOORS:
        c = (a + b) / 2
        prism(bm, [(a, CARCASS_TOP), (a, SPRING)] + arc(c, SPRING, ARCH_R, math.pi, math.pi / 2, 10)[1:] + [(c, CARCASS_TOP)], DEPTH - 0.02, DEPTH)
        prism(bm, [(c, CARCASS_TOP)] + arc(c, SPRING, ARCH_R, math.pi / 2, 0, 10)[1:] + [(b, CARCASS_TOP)], DEPTH - 0.02, DEPTH)
    finish("Zabudowa | lakier kremowy", bm, col, m["cream"], root)

    # Czarne stalowe ramy drzwi łukowych + szprosy
    bm = bmesh.new()
    t = 0.022
    for a, b in DOORS:
        c = (a + b) / 2
        d0, d1 = DEPTH - 0.022, DEPTH + 0.004
        ubox(bm, a, a + t, d0, d1, DOOR_BOTTOM, SPRING)
        ubox(bm, b - t, b, d0, d1, DOOR_BOTTOM, SPRING)
        ubox(bm, a, b, d0, d1, DOOR_BOTTOM, DOOR_BOTTOM + t)
        outer = arc(c, SPRING, ARCH_R, 0, math.pi, 32)
        inner = arc(c, SPRING, ARCH_R - t, 0, math.pi, 32)
        for i in range(32):
            prism(bm, [outer[i], outer[i + 1], inner[i + 1], inner[i]], d0, d1)
        ubox(bm, c - 0.008, c + 0.008, d0 + 0.004, d1 - 0.004, DOOR_BOTTOM, APEX - 0.01)  # przylga skrzydeł
        for z in GLASS_SHELVES:
            ubox(bm, a + t, b - t, d0 + 0.006, d1 - 0.006, z - 0.006, z + 0.006)
    finish("Zabudowa | rama stal czarna", bm, col, m["steel"], root)

    # Szkło Kathedral Klein (łuk + prostokąt)
    bm = bmesh.new()
    for a, b in DOORS:
        c = (a + b) / 2
        pts = [(a + 0.012, DOOR_BOTTOM + 0.012), (b - 0.012, DOOR_BOTTOM + 0.012)] + arc(c, SPRING, ARCH_R - 0.012, 0, math.pi, 32)
        prism(bm, pts, DEPTH - 0.013, DEPTH - 0.007)
    finish("Zabudowa | szkło Kathedral Klein", bm, col, m["glass"], root)

    # Długie uchwyty (mosiądz szczotkowany) przy przylgach
    bm = bmesh.new()
    for a, b in DOORS:
        c = (a + b) / 2
        for s in (-1, 1):
            u = c + s * 0.024
            add_cylinder(bm, (u, -(DEPTH + 0.030), 0.30), (u, -(DEPTH + 0.030), 1.20), 0.007, 12)
            for z in (0.36, 1.14):
                add_cylinder(bm, (u, -(DEPTH + 0.002), z), (u, -(DEPTH + 0.030), z), 0.004, 8)
    finish("Zabudowa | uchwyty mosiądz", bm, col, m["brass"], root, smooth=True)

    # TV 65" na ścianie wnęki
    bm = bmesh.new()
    ubox(bm, 0.90 - 0.725, 0.90 + 0.725, 0.025, 0.055, 0.83, 1.66)
    finish("Zabudowa | TV 65 cali", bm, col, m["tv"], root)

    # Dekoracje: grafika we wnęce, wazony, książki
    bm = bmesh.new()
    ubox(bm, 0.22, 0.60, 0.02, 0.045, SHELF_Z + 0.04, SHELF_Z + 0.50)
    finish("Dekoracja | rama grafiki", bm, col, m["steel"], root)
    bm = bmesh.new()
    ubox(bm, 0.25, 0.57, 0.045, 0.047, SHELF_Z + 0.07, SHELF_Z + 0.47)
    finish("Dekoracja | grafika", bm, col, m["print"], root)

    bm = bmesh.new()
    vase = [(0.001, 0.0), (0.055, 0.0), (0.075, 0.06), (0.07, 0.14), (0.035, 0.22), (0.03, 0.27), (0.001, 0.27)]
    lathe(bm, [(r, z + SHELF_Z + 0.02) for r, z in vase], (1.25, -0.20))
    lathe(bm, [(r * 0.7, z * 0.7 + SHELF_Z + 0.02) for r, z in vase], (1.45, -0.18))
    lathe(bm, [(r * 1.1, z * 0.9 + DRAWERS_TOP) for r, z in vase], (1.62, -0.22))
    lathe(bm, [(r, z + GLASS_SHELVES[1] + 0.009) for r, z in vase], (2.12, -0.20))
    lathe(bm, [(r * 0.8, z * 1.2 + GLASS_SHELVES[2] + 0.009) for r, z in vase], (2.98, -0.20))
    lathe(bm, [(r * 0.9, z * 0.8 + DRAWERS_TOP) for r, z in vase], (3.95, -0.20))
    finish("Dekoracja | ceramika", bm, col, m["ceramic"], root, smooth=True)

    bm = bmesh.new()
    u = 2.58
    for i, (w, h) in enumerate([(0.03, 0.26), (0.025, 0.24), (0.04, 0.28), (0.03, 0.25), (0.035, 0.27), (0.028, 0.23)]):
        ubox(bm, u, u + w, 0.06, 0.25, GLASS_SHELVES[2] + 0.009, GLASS_SHELVES[2] + 0.009 + h)
        u += w + 0.003
    for i in range(4):
        z = GLASS_SHELVES[0] + 0.009 + i * 0.035
        ubox(bm, 1.95, 2.25, 0.08 + i * 0.01, 0.30 - i * 0.01, z, z + 0.032)
    finish("Dekoracja | książki", bm, col, m["books"], root)

    # Blenda pod zasłony wzdłuż ściany północnej (okno O01)
    bm = bmesh.new()
    add_box(bm, 1.95, WALL_X - DEPTH, CORNER_Y - 0.17, CORNER_Y - 0.152, CEILING - 0.16, CEILING)
    finish("Blenda pod zasłony | O01", bm, col, m["paint"])
    return root


# ----------------------------------------------------------------- lounge
def rounded_rect(cx, cy, w, h, r, z, seg=8):
    pts = []
    for qx, qy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        ox, oy = cx + qx * (w / 2 - r), cy + qy * (h / 2 - r)
        for i in range(seg + 1):
            t = math.radians(a0 + 90 * i / seg)
            pts.append((ox + r * math.cos(t), oy + r * math.sin(t), z))
    return pts


def build_coffee_table(col, m):
    cx, cy = 1.80, 5.05
    W, D, H = 0.95, 0.58, 0.36
    bm = bmesh.new()
    # Miękko zaokrąglony blat 95 × 58 × 4 cm z fazą na krawędzi
    loft(bm, [
        rounded_rect(cx, cy, W - 0.03, D - 0.03, 0.20, H - 0.040),
        rounded_rect(cx, cy, W, D, 0.215, H - 0.028),
        rounded_rect(cx, cy, W, D, 0.215, H - 0.010),
        rounded_rect(cx, cy, W - 0.02, D - 0.02, 0.205, H),
    ])
    # Rozszerzająca się ku dołowi noga-cokół (jak na wizualizacji)
    loft(bm, [
        rounded_rect(cx, cy, 0.62, 0.36, 0.16, 0.0),
        rounded_rect(cx, cy, 0.60, 0.34, 0.15, 0.02),
        rounded_rect(cx, cy, 0.50, 0.25, 0.11, 0.18),
        rounded_rect(cx, cy, 0.46, 0.22, 0.10, H - 0.040),
    ])
    finish("Stolik kawowy | dąb | 95 × 58 × 36 cm", bm, col, m["oak"], smooth=True)

    bm = bmesh.new()
    lathe(bm, [(0.001, H), (0.07, H), (0.085, H + 0.02), (0.09, H + 0.045), (0.001, H + 0.045)], (cx + 0.22, cy + 0.05))
    finish("Stolik kawowy | misa ceramiczna", bm, col, m["ceramic"], smooth=True)
    bm = bmesh.new()
    ubox_world = lambda x0, x1, y0, y1, z0, z1: add_box(bm, x0, x1, y0, y1, z0, z1)
    ubox_world(cx - 0.28, cx - 0.02, cy - 0.12, cy + 0.08, H, H + 0.025)
    ubox_world(cx - 0.26, cx - 0.04, cy - 0.10, cy + 0.06, H + 0.025, H + 0.045)
    finish("Stolik kawowy | albumy", bm, col, m["books"])


def build_rug(col, m):
    bm = bmesh.new()
    outline = superellipse(2.00, 5.45, 1.20, 1.00, 2.9, n=96, wobble=0.035)
    z0, z1 = -0.002, 0.012
    loft(bm, [[(x, y, z0) for x, y in outline], [(x, y, z1 - 0.004) for x, y in outline],
              [(2.00 + (x - 2.00) * 0.995, 5.45 + (y - 5.45) * 0.993, z1) for x, y in outline]])
    finish("Dywan | wełna kremowa | 240 × 200 cm", bm, col, m["rug"], smooth=True)


def main():
    bpy.ops.wm.open_mainfile(filepath=BLEND_PATH)
    oak = bpy.data.materials.get("Kuchnia | dąb") or principled("Zabudowa | dąb", (0.49, 0.29, 0.135), 0.45)
    travertine = bpy.data.materials.get("Trawertyn 009 | ambientCG") or principled("Zabudowa | trawertyn", (0.80, 0.74, 0.64), 0.6)
    m = {
        "oak": oak,
        "travertine": travertine,
        "cream": principled("Zabudowa | lakier kremowy", (0.80, 0.765, 0.69), 0.42),
        "shadow": principled("Zabudowa | cień szczelin", (0.08, 0.065, 0.05), 0.9),
        "steel": principled("Zabudowa | stal czarna mat", (0.025, 0.025, 0.027), 0.45, 0.6),
        "glass": principled("Zabudowa | szkło Kathedral Klein", (0.90, 0.89, 0.85), 0.32, 0.0, alpha=0.42),
        "brass": principled("Zabudowa | mosiądz szczotkowany", (0.78, 0.62, 0.38), 0.3, 1.0),
        "tv": principled("Zabudowa | TV ekran", (0.012, 0.012, 0.014), 0.12, 0.2),
        "print": principled("Dekoracja | grafika beżowa", (0.72, 0.62, 0.50), 0.85),
        "ceramic": principled("Dekoracja | ceramika piaskowa", (0.66, 0.55, 0.44), 0.7),
        "books": principled("Dekoracja | książki", (0.36, 0.33, 0.30), 0.8),
        "paint": principled("Zabudowa | blenda biała", (0.86, 0.85, 0.82), 0.9),
        "rug": principled("Dywan | wełna tkanina kremowa", (0.66, 0.62, 0.54), 1.0),
    }
    build_builtin(get_or_create_collection(COL_BUILTIN), m)
    lounge = get_or_create_collection(COL_LOUNGE)
    build_coffee_table(lounge, m)
    build_rug(lounge, m)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print("Saved builtin, coffee table and rug into", BLEND_PATH)


if __name__ == "__main__":
    main()
