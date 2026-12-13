"""Radiators and the wall-mounted air conditioner from the A1_108 CO plan.

Positions come from the vector drawing "A1_108 CO i klimatyzacja", anchored to
the four 1.90 m window openings, which match the model to the millimetre
(38.1 pt per metre, north wall face at Y 9.681). All values are world metres.
"""
from math import pi

import bmesh
import bpy
from mathutils import Matrix, Vector

UP = Vector((0, 0, 1))

# Compact type 22 panels (NO 22/height [length]). Each entry gives the start
# of the panel on the wall face, the wall direction, the room-side normal and
# the end that carries the thermostatic valve and the floor connections.
PANELS = [
    # name, start (x, y), tangent, normal, length, height, valve end
    ("Grzejnik_salon_okno", (27.468, 9.681), (1, 0), (0, -1), .9, .9, "end"),
    ("Grzejnik_salon_balkon", (26.738, 6.017), (0, 1), (1, 0), .8, .9, "start"),
    ("Grzejnik_pokoj_4108_4", (31.759, 9.681), (1, 0), (0, -1), .6, .6, "end"),
    ("Grzejnik_pokoj_4108_5", (35.714, 9.681), (1, 0), (0, -1), .6, .6, "end"),
    # 6.5 cm right of the plan, to clear the side of the wardrobe at X 39.30.
    ("Grzejnik_sypialnia", (39.32, 9.681), (1, 0), (0, -1), 1.1, .6, "end"),
]
PANEL_GAP, PANEL_DEPTH, PANEL_FLOOR = .045, .100, .12

# Panasonic Etherea CS-Z35ZKEW indoor unit, 870 x 295 x 229 mm. The plan
# places it on the salon wall at Y 5.709-6.579. The full-height display
# cabinet stands there, so the unit hangs on the face of its top section.
AC = dict(front=30.77, y=(6.579, 5.709), top=2.51, size=(.870, .295, .229))

# Bathroom ladder A-600 [1220 mm]. It replaces the designer's flat towel rail.
LADDER = dict(x=(35.78, 36.38), wall=5.953, bottom=.4685, height=1.22)
TOWEL_RUNG = 1.3535   # centre of the rung that carries the existing towel
OLD_RAIL = {"Group#90", "Group#3", "Group#17", "Group#18", "Group#19"}


def _material(name, color, metallic=0., roughness=.5):
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return mat


class Mesh:
    """Build in a local frame: u along the wall, v away from it, w up."""
    def __init__(self, frame):
        self.bm = bmesh.new()
        self.frame = frame
        self.slots = []

    def slot(self, mat):
        if mat not in self.slots:
            self.slots.append(mat)
        return self.slots.index(mat)

    def box(self, lo, hi, mat, bevel=0.):
        size = Vector(hi) - Vector(lo)
        assert min(size) > 0, (lo, hi)
        verts = bmesh.ops.create_cube(self.bm, size=1)["verts"]
        center = (Vector(lo) + Vector(hi)) / 2
        for vert in verts:
            vert.co = center + vert.co * size
        index = self.slot(mat)
        faces = {f for v in verts for f in v.link_faces}
        for face in faces:
            face.material_index = index
        if bevel:
            edges = list({e for v in verts for e in v.link_edges})
            bmesh.ops.bevel(self.bm, geom=edges, offset=min(bevel, min(size)/2.05),
                            segments=2, affect="EDGES", material=index)

    def tube(self, a, b, radius, mat, segments=16, smooth=True):
        a, b = Vector(a), Vector(b)
        axis = b - a
        made = bmesh.ops.create_cone(self.bm, cap_ends=True, cap_tris=False, segments=segments,
                                     radius1=radius, radius2=radius, depth=axis.length)
        rotation = Vector((0, 0, 1)).rotation_difference(axis.normalized()).to_matrix().to_4x4()
        bmesh.ops.transform(self.bm, matrix=Matrix.Translation((a + b) / 2) @ rotation,
                            verts=made["verts"])
        index = self.slot(mat)
        for face in {f for v in made["verts"] for f in v.link_faces}:
            face.material_index = index
            face.smooth = smooth and len(face.verts) == 4

    def add(self, scene, objects, name):
        matrix = self.frame
        bmesh.ops.transform(self.bm, matrix=matrix, verts=self.bm.verts)
        if matrix.to_3x3().determinant() < 0:
            bmesh.ops.reverse_faces(self.bm, faces=self.bm.faces)
        mesh = bpy.data.meshes.new(name)
        self.bm.normal_update()
        self.bm.to_mesh(mesh)
        self.bm.free()
        for mat in self.slots:
            mesh.materials.append(mat)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        points = [Vector(v.co) for v in mesh.vertices]
        center = Vector([(min(p[i] for p in points) + max(p[i] for p in points)) / 2
                         for i in range(3)])
        objects[name] = (obj, center)
        return obj


def _frame(start, tangent, normal, z):
    t = Vector((*tangent, 0))
    n = Vector((*normal, 0))
    matrix = Matrix.Identity(4)
    for row in range(3):
        matrix[row][0], matrix[row][1], matrix[row][2] = t[row], n[row], UP[row]
    matrix.translation = Vector((*start, z))
    return matrix


def _panel(scene, objects, mats, name, start, tangent, normal, length, height, valve):
    white, fins, chrome, head = mats
    m = Mesh(_frame(start, tangent, normal, PANEL_FLOOR))
    L, H, b = length, height, PANEL_GAP
    front = b + PANEL_DEPTH
    # Rear and front panels. The front shows the usual vertical fluting.
    m.box((.004, b, .006), (L-.004, b+.018, H-.006), white, .004)
    m.box((.004, front-.020, .006), (L-.004, front-.003, H-.006), white, .004)
    pitch = .0333
    count = int((L - .03) / pitch)
    offset = (L - count * pitch) / 2
    for i in range(count):
        u = offset + i * pitch
        m.box((u+.004, front-.004, .030), (u+pitch-.004, front, H-.030), white, .0016)
    # Convector fins and the slotted top grille between the side covers.
    m.box((.012, b+.018, .028), (L-.012, front-.020, H-.010), fins)
    for v0, v1 in ((b, b+.007), (front-.007, front)):
        m.box((.002, v0, H-.006), (L-.002, v1, H+.001), white, .0015)
    slats = int((L - .012) / .012)
    for i in range(slats + 1):
        u = .006 + i * (L - .012) / slats
        m.box((u-.0022, b+.006, H-.004), (u+.0022, front-.006, H), white)
    for u0, u1 in ((-.0015, .0015), (L-.0015, L+.0015)):
        m.box((u0, b, .004), (u1, front, H+.001), white, .0012)
    # Thermostatic valve on the upper side port and lockshield below. Both
    # pipes rise from the floor with small rosettes.
    side = 1 if valve == "end" else -1
    edge = L if valve == "end" else 0
    def at(du):
        return edge + side * du
    top, low = H - .040, .040
    supply_v, return_v = front - .012, b + .012
    m.tube((at(0), supply_v, top), (at(.050), supply_v, top), .012, chrome)
    m.tube((at(.050), supply_v, top), (at(.064), supply_v, top), .019, chrome)
    m.tube((at(.064), supply_v, top), (at(.138), supply_v, top), .026, head, 24)
    for du in (.074, .090, .106, .122):
        m.tube((at(du), supply_v, top), (at(du+.006), supply_v, top), .0268, head, 24)
    m.tube((at(.030), supply_v, -PANEL_FLOOR+.006), (at(.030), supply_v, top-.012), .0075, chrome, 12)
    m.tube((at(0), return_v, low), (at(.046), return_v, low), .011, chrome)
    m.tube((at(.046), return_v, low-.012), (at(.046), return_v, low+.012), .013, chrome)
    m.tube((at(.030), return_v, -PANEL_FLOOR+.006), (at(.030), return_v, low), .0075, chrome, 12)
    for v in (supply_v, return_v):
        m.tube((at(.030), v, -PANEL_FLOOR), (at(.030), v, -PANEL_FLOOR+.006), .019, white, 20)
    m.add(scene, objects, name)


def _ladder(scene, objects, mats):
    white, chrome = mats
    x0, x1 = LADDER["x"]
    L, H = x1 - x0, LADDER["height"]
    m = Mesh(_frame((x0, LADDER["wall"]), (1, 0), (0, -1), LADDER["bottom"]))
    v, r = .068, .016
    collectors = (r, L - r)
    for u in collectors:
        m.tube((u, v, .006), (u, v, H-.006), r, white, 20)
        for w in (0, H):
            sign = 1 if w == 0 else -1
            m.tube((u, v, w), (u, v, w + sign*.006), r - .003, white, 20)
    # Four groups of rungs. The top of the third group carries the towel.
    groups, pitch, gap = (6, 5, 4, 4), .050, .100
    rungs, w = [], 0.
    for size in groups:
        rungs += [w + i * pitch for i in range(size)]
        w = rungs[-1] + gap
    shift = TOWEL_RUNG - LADDER["bottom"] - rungs[sum(groups[:3]) - 1]
    for w in rungs:
        m.tube((collectors[0], v, w + shift), (collectors[1], v, w + shift), .011, white, 14)
    assert rungs[0] + shift > .05 and rungs[-1] + shift < H - .05
    # Wall brackets and the bleed screw.
    for u in collectors:
        for w in (.16, H - .16):
            m.tube((u, 0, w), (u, v - r + .002, w), .007, white, 12)
            m.tube((u, 0, w), (u, .004, w), .021, white, 20)
    m.tube((collectors[1], v, H), (collectors[1], v, H+.012), .005, chrome, 10)
    # Angle valves below both collectors with rosettes on the wall.
    for u in collectors:
        m.tube((u, v, -.052), (u, v, .002), .009, chrome)
        m.tube((u, v, -.062), (u, v, -.040), .013, chrome)
        m.tube((u, 0, -.052), (u, v, -.052), .009, chrome)
        m.tube((u, 0, -.052), (u, .006, -.052), .024, chrome, 20)
    m.tube((collectors[1], v, -.090), (collectors[1], v, -.062), .015, chrome, 20)
    m.add(scene, objects, "Grzejnik_lazienka_drabinka")


def _air_conditioner(scene, objects, mats):
    body, panel, dark, led = mats
    W, H, D = AC["size"]
    y_left, _ = AC["y"]
    # Viewed from the salon the unit faces -X: u runs to the right (-Y).
    m = Mesh(_frame((AC["front"], y_left), (0, -1), (-1, 0), AC["top"] - H))
    m.box((.003, 0, .050), (W-.003, D-.022, H), body, .014)
    m.box((.012, .012, .006), (W-.012, D-.030, .070), body, .024)
    # Flat front panel, the dark seam and the closed lower air flap.
    m.box((0, D-.024, .082), (W, D, H-.004), panel, .007)
    m.box((.020, D-.040, .066), (W-.020, D-.020, .082), dark, .002)
    m.box((.022, D-.052, .020), (W-.022, D-.016, .066), panel, .010)
    m.box((.040, .040, .004), (W-.040, D-.060, .012), dark)
    # Intake grille on top.
    m.box((.030, .030, H-.004), (W-.030, D-.050, H+.0005), dark)
    count = 58
    for i in range(count + 1):
        u = .032 + i * (W - .064) / count
        m.box((u-.0025, .028, H-.003), (u+.0025, D-.048, H+.001), body)
    # Status lights at the lower right of the panel.
    for i, color in enumerate((led, led, led)):
        u = W - .118 + i * .018
        m.box((u, D-.0004, .094), (u+.006, D+.0012, .099), color)
    m.add(scene, objects, "Klimatyzator_salon")


def build(scene, objects):
    """Replace conflicting decor, then add the heating and cooling fittings."""
    def bounds(obj):
        points = [obj.matrix_world @ Vector(p) for p in obj.bound_box]
        return ([min(p[i] for p in points) for i in range(3)],
                [max(p[i] for p in points) for i in range(3)])

    def inside(obj, lo, hi):
        a, b = bounds(obj)
        return all(lo[i] <= a[i] and b[i] <= hi[i] for i in range(3))

    def shift(lo, hi, dy, expect):
        moved = []
        for key, (obj, center) in objects.items():
            if obj.parent is None and inside(obj, lo, hi):
                obj.location.y += dy
                center.y += dy
                moved.append(key)
        assert len(moved) >= expect, (lo, moved)
        return moved

    # The flat rail in the bathroom gives way to the ladder from the plan.
    removed = [key for key, (obj, c) in objects.items()
               if key.split(".")[0] in OLD_RAIL and 35.9 < c.x < 36.4 and 5.85 < c.y < 5.96
               and .8 < c.z < 1.7]
    assert len(removed) == 5, removed
    for key in removed:
        obj, _ = objects.pop(key)
        bpy.data.objects.remove(obj, do_unlink=True)
    towel = [obj for key, (obj, c) in objects.items()
             if key.startswith("Group#1036") and 35.9 < c.x < 36.3 and 5.8 < c.y < 5.96]
    assert len(towel) == 1, towel
    # Lift the fold onto the 22 mm rung and open both layers around the
    # rungs below it, keeping the back layer off the wall.
    towel = towel[0]
    towel.data = towel.data.copy()
    world = towel.matrix_world.copy()
    local = world.inverted()
    plane = LADDER["wall"] - .068
    for vert in towel.data.vertices:
        point = world @ vert.co
        offset = (point.y - plane) * 1.8
        if point.z < TOWEL_RUNG - .006:
            offset = max(abs(offset), .017) * (1 if offset >= 0 else -1)
        point.y = plane + offset
        point.z += .012
        vert.co = local @ point
    towel.data.update()

    # Free the wall behind the bedroom mirror and behind the bed in 4.108.4.
    shift((39.36, 9.60, .10), (40.19, 9.70, 1.95), -.16, 10)
    shift((31.28, 7.55, -.01), (32.42, 9.70, .96), -.16, 40)

    white = _material("Grzejnik RAL 9016", (.86, .865, .85), .0, .32)
    fins = _material("Lamele konwektora", (.42, .42, .41), .2, .55)
    chrome = _material("Armatura chromowana", (.80, .81, .83), 1., .14)
    head = _material("Głowica termostatyczna", (.90, .90, .88), .0, .38)
    for name, start, tangent, normal, length, height, valve in PANELS:
        _panel(scene, objects, (white, fins, chrome, head), name, start, tangent, normal,
               length, height, valve)
    _ladder(scene, objects, (white, chrome))
    _air_conditioner(scene, objects, (
        _material("Klimatyzator obudowa", (.88, .885, .88), .0, .48),
        _material("Klimatyzator panel", (.92, .925, .92), .0, .22),
        _material("Klimatyzator wylot", (.06, .065, .07), .0, .6),
        _material("Klimatyzator wskaźnik", (.35, .78, .98), .0, .3)))
