import math
import bpy
import bmesh
from mathutils import Vector

BLEND_PATH = "/Users/mateusz/.t3/projects/mieszkanie-michaly/output/A1_108_sciany_3D.blend"
COLLECTION_NAME = "15 | Grzejniki i klimatyzacja"


def get_or_create_collection(name: str):
    scene = bpy.context.scene
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        scene.collection.children.link(col)
    else:
        for obj in list(col.objects):
            bpy.data.objects.remove(obj, do_unlink=True)
    return col


def make_material(name: str, color: tuple, roughness: float, metallic: float = 0.0, emission=None):
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    # Remove any linked base color if re-using material
    for link in list(bsdf.inputs["Base Color"].links):
        nt.links.remove(link)
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission[0], 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission[1]
    return mat


def add_box(bm: bmesh.types.BMesh, x0: float, x1: float, y0: float, y1: float, z0: float, z1: float):
    cx, cy, cz = (x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5
    sx, sy, sz = (x1 - x0), (y1 - y0), (z1 - z0)
    res = bmesh.ops.create_cube(bm, size=1.0)
    for v in res["verts"]:
        v.co.x = cx + v.co.x * sx
        v.co.y = cy + v.co.y * sy
        v.co.z = cz + v.co.z * sz


def add_cylinder(bm: bmesh.types.BMesh, p0: Vector, p1: Vector, radius: float, segs: int = 12):
    axis = p1 - p0
    length = axis.length
    if length < 1e-6:
        return
    mid = (p0 + p1) * 0.5
    quat = Vector((0, 0, 1)).rotation_difference(axis.normalized())
    res = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=radius,
        radius2=radius,
        depth=length,
    )
    for v in res["verts"]:
        v.co = mid + (quat @ v.co)


def mesh_obj(name: str, bm: bmesh.types.BMesh, col, parent, mat, smooth: bool = False):
    mesh = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(mat)
    return obj


def build_panel_radiator(
    name: str,
    col,
    mats: dict,
    wall_pos: Vector,
    rot_z: float,
    width: float,
    height: float,
    z_bottom: float = 0.15,
    valve_side: str = "right",
):
    """Build Type 22 panel radiator in local space: back wall at y=0, front at y=-0.135 (facing -Y)."""
    root = bpy.data.objects.new(name, None)
    col.objects.link(root)

    # White body (rear panel, front fluted panel, side cheeks, top grille)
    bm = bmesh.new()
    gap = 0.030  # distance from wall to rear panel
    depth = 0.105
    y_back = -gap
    y_front = -(gap + depth)
    hw = width * 0.5

    # Rear & front base panels
    add_box(bm, -hw + 0.008, hw - 0.008, y_back - 0.016, y_back, 0.0, height)
    add_box(bm, -hw, hw, y_front, y_front + 0.016, 0.0, height)
    # Convector core inset
    add_box(bm, -hw + 0.015, hw - 0.015, y_front + 0.016, y_back - 0.016, 0.018, height - 0.012)
    # Side cover panels
    add_box(bm, -hw, -hw + 0.014, y_front, y_back, 0.0, height)
    add_box(bm, hw - 0.014, hw, y_front, y_back, 0.0, height)
    # Top grille bar & slats
    add_box(bm, -hw, hw, y_front, y_back, height - 0.012, height)
    # Front vertical Purmo-style flutes (33 mm pitch)
    pitch = 0.0333
    count = max(4, int((width - 0.04) / pitch))
    x_start = -0.5 * (count - 1) * pitch
    for i in range(count):
        fx = x_start + i * pitch
        add_box(bm, fx - 0.009, fx + 0.009, y_front - 0.004, y_front, 0.012, height - 0.012)

    mesh_obj(f"{name} | korpus", bm, col, root, mats["white"])

    # Top grille recessed slots & wall brackets (dark/steel)
    bm_steel = bmesh.new()
    for bx in (-hw + 0.11, hw - 0.11):
        add_box(bm_steel, bx - 0.014, bx + 0.014, -gap, 0.0, height * 0.25, height * 0.78)
    # Bottom valve block + pipes to wall/floor
    vx = (hw - 0.055) if valve_side == "right" else (-hw + 0.055)
    add_box(bm_steel, vx - 0.038, vx + 0.038, y_front + 0.035, y_front + 0.065, -0.045, 0.0)
    add_cylinder(bm_steel, Vector((vx - 0.025, y_front + 0.05, -0.045)), Vector((vx - 0.025, y_front + 0.05, -z_bottom)), 0.0085, 10)
    add_cylinder(bm_steel, Vector((vx + 0.025, y_front + 0.05, -0.045)), Vector((vx + 0.025, y_front + 0.05, -z_bottom)), 0.0085, 10)
    mesh_obj(f"{name} | zawory i uchwyty", bm_steel, col, root, mats["chrome"], smooth=True)

    # Thermostatic head (top-side)
    bm_head = bmesh.new()
    tx = (hw + 0.045) if valve_side == "right" else (-hw - 0.045)
    tx_in = hw if valve_side == "right" else -hw
    add_cylinder(bm_head, Vector((tx_in, y_front + 0.035, height - 0.055)), Vector((tx, y_front + 0.035, height - 0.055)), 0.021, 14)
    mesh_obj(f"{name} | głowica", bm_head, col, root, mats["white"], smooth=True)

    root.location = (wall_pos.x, wall_pos.y, z_bottom)
    root.rotation_euler = (0.0, 0.0, rot_z)
    return root


def build_towel_radiator(
    name: str,
    col,
    mats: dict,
    wall_pos: Vector,
    rot_z: float,
    width: float,
    height: float = 1.22,
    z_bottom: float = 0.88,
):
    """Build bathroom ladder radiator (A-500 / A-600 x 1220 mm) facing -Y in local space."""
    root = bpy.data.objects.new(name, None)
    col.objects.link(root)

    bm = bmesh.new()
    y_tube = -0.078
    hw = width * 0.5 - 0.016
    # Two vertical collectors
    add_cylinder(bm, Vector((-hw, y_tube, 0.0)), Vector((-hw, y_tube, height)), 0.016, 14)
    add_cylinder(bm, Vector((hw, y_tube, 0.0)), Vector((hw, y_tube, height)), 0.016, 14)

    # Grouped horizontal ladder rungs (4 banks, 20 bars total across 1.22 m)
    banks = [
        (0.05, 0.25, 5),
        (0.36, 0.56, 5),
        (0.67, 0.87, 5),
        (0.98, 1.18, 5),
    ]
    for z0, z1, n in banks:
        for i in range(n):
            z = z0 + (z1 - z0) * (i / (n - 1))
            add_cylinder(bm, Vector((-hw, y_tube, z)), Vector((hw, y_tube, z)), 0.011, 12)
    mesh_obj(f"{name} | drabinka", bm, col, root, mats["white"], smooth=True)

    # 4 wall brackets + bottom chrome valves
    bm_chrome = bmesh.new()
    for sx in (-hw, hw):
        for sz in (0.14, height - 0.14):
            add_cylinder(bm_chrome, Vector((sx, 0.0, sz)), Vector((sx, y_tube, sz)), 0.009, 10)
        add_cylinder(bm_chrome, Vector((sx, y_tube, 0.0)), Vector((sx, y_tube, -0.05)), 0.011, 12)
        add_cylinder(bm_chrome, Vector((sx, y_tube, -0.04)), Vector((sx, 0.0, -0.04)), 0.009, 10)
    mesh_obj(f"{name} | zawory", bm_chrome, col, root, mats["chrome"], smooth=True)

    root.location = (wall_pos.x, wall_pos.y, z_bottom)
    root.rotation_euler = (0.0, 0.0, rot_z)
    return root


def build_ac_unit(
    name: str,
    col,
    mats: dict,
    wall_pos: Vector,
    rot_z: float,
    z_bottom: float = 2.16,
):
    """Build Panasonic Etherea CS-Z35ZKEW wall-mounted split AC (870 x 295 x 229 mm)."""
    root = bpy.data.objects.new(name, None)
    col.objects.link(root)

    w, h, d = 0.870, 0.295, 0.229
    hw = w * 0.5

    # Main pearl-white sculpted chassis
    bm = bmesh.new()
    res = bmesh.ops.create_cube(bm, size=1.0)
    for v in res["verts"]:
        # Taper slightly at bottom front like Etherea profile
        y_off = 0.018 if (v.co.y < 0 and v.co.z < 0) else 0.0
        v.co.x = v.co.x * w
        v.co.y = -d * 0.5 + v.co.y * d + y_off
        v.co.z = h * 0.5 + v.co.z * h
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.012, segments=3, affect="EDGES")
    mesh_obj(f"{name} | obudowa", bm, col, root, mats["ac_white"], smooth=True)

    # Recessed dark air outlet + twin Aerowings louvers + top intake grille
    bm_dark = bmesh.new()
    add_box(bm_dark, -hw + 0.045, hw - 0.045, -d + 0.032, -d + 0.068, 0.010, 0.052)
    add_box(bm_dark, -hw + 0.04, hw - 0.04, -d + 0.03, -0.025, h - 0.004, h + 0.002)
    mesh_obj(f"{name} | nawiew", bm_dark, col, root, mats["dark"])

    # Lower front Aerowings flap & subtle silver accent strip
    bm_flap = bmesh.new()
    add_box(bm_flap, -hw + 0.048, hw - 0.048, -d + 0.022, -d + 0.052, 0.020, 0.028)
    mesh_obj(f"{name} | żaluzja", bm_flap, col, root, mats["ac_white"])

    bm_trim = bmesh.new()
    add_box(bm_trim, -hw + 0.015, hw - 0.015, -d - 0.001, -d + 0.005, 0.068, 0.074)
    mesh_obj(f"{name} | listwa", bm_trim, col, root, mats["chrome"])

    # Small status indicator LED on lower right
    bm_led = bmesh.new()
    add_box(bm_led, hw - 0.072, hw - 0.058, -d - 0.002, -d + 0.002, 0.084, 0.090)
    mesh_obj(f"{name} | LED", bm_led, col, root, mats["led_blue"])

    root.location = (wall_pos.x, wall_pos.y, z_bottom)
    root.rotation_euler = (0.0, 0.0, rot_z)
    return root


def main():
    bpy.ops.wm.open_mainfile(filepath=BLEND_PATH)
    col = get_or_create_collection(COLLECTION_NAME)

    mats = {
        "white": make_material("HVAC | RAL 9016 biały satyna", (0.86, 0.855, 0.84), roughness=0.32),
        "ac_white": make_material("HVAC | Panasonic perłowa biel", (0.89, 0.885, 0.87), roughness=0.25),
        "chrome": make_material("HVAC | stal i chrom", (0.68, 0.69, 0.71), roughness=0.24, metallic=0.88),
        "dark": make_material("HVAC | ciemny wylot", (0.05, 0.05, 0.055), roughness=0.6),
        "led_blue": make_material("HVAC | LED status", (0.25, 0.75, 0.95), roughness=0.2, emission=((0.25, 0.75, 0.95), 2.5)),
    }

    # Orientation convention in local space:
    #   Back sits at y=0, front projects toward -Y.
    #   rot_z = 0       -> mounted on north wall, facing -Y (south)
    #   rot_z = pi      -> mounted on south wall, facing +Y (north)
    #   rot_z = +pi/2   -> mounted on west wall, facing +X (east)
    #   rot_z = -pi/2   -> mounted on east wall, facing -X (west)

    # 1. Salon (4.108.3) — North wall left of O01: NO 22/900 [900 mm]
    build_panel_radiator(
        "Grzejnik | Salon północ | NO 22/900 (900 mm)",
        col,
        mats,
        wall_pos=Vector((1.06, 6.753, 0.0)),
        rot_z=0.0,
        width=0.90,
        height=0.90,
        z_bottom=0.15,
        valve_side="right",
    )

    # 2. Salon (4.108.3) — Balcony pier above O06: NO 22/900 [800 mm]
    build_panel_radiator(
        "Grzejnik | Salon balkon | NO 22/900 (800 mm)",
        col,
        mats,
        wall_pos=Vector((0.536, 3.46, 0.0)),
        rot_z=math.pi * 0.5,
        width=0.80,
        height=0.90,
        z_bottom=0.15,
        valve_side="left",
    )

    # 3. Pokój 4 (4.108.4) — North wall left of O02: NO 22/600 [600 mm]
    build_panel_radiator(
        "Grzejnik | Pokój 4 | NO 22/600 (600 mm)",
        col,
        mats,
        wall_pos=Vector((5.52, 6.753, 0.0)),
        rot_z=0.0,
        width=0.60,
        height=0.60,
        z_bottom=0.15,
        valve_side="right",
    )

    # 4. Pokój 5 (4.108.5) — North wall between O02 and O03: NO 22/600 [600 mm]
    build_panel_radiator(
        "Grzejnik | Pokój 5 | NO 22/600 (600 mm)",
        col,
        mats,
        wall_pos=Vector((9.39, 6.753, 0.0)),
        rot_z=0.0,
        width=0.60,
        height=0.60,
        z_bottom=0.15,
        valve_side="right",
    )

    # 5. Pokój 6 (4.108.6) — North wall left of O04: NO 22/600 [1100 mm]
    build_panel_radiator(
        "Grzejnik | Pokój 6 | NO 22/600 (1100 mm)",
        col,
        mats,
        wall_pos=Vector((13.29, 6.753, 0.0)),
        rot_z=0.0,
        width=1.10,
        height=0.60,
        z_bottom=0.15,
        valve_side="right",
    )

    # 6. Mała łazienka (4.108.2) — South wall: A-500 [1220 mm]
    build_towel_radiator(
        "Grzejnik | Mała łazienka | A-500 (1220 mm)",
        col,
        mats,
        wall_pos=Vector((5.42, 0.043, 0.0)),
        rot_z=math.pi,
        width=0.50,
        height=1.22,
        z_bottom=0.88,
    )

    # 7. Duża łazienka (4.108.8) — North wall left of CL01: A-600 [1220 mm]
    build_towel_radiator(
        "Grzejnik | Duża łazienka | A-600 (1220 mm)",
        col,
        mats,
        wall_pos=Vector((9.76, 3.028, 0.0)),
        rot_z=0.0,
        width=0.60,
        height=1.22,
        z_bottom=0.88,
    )

    # 8. Klimatyzacja ścienna w salonie — Panasonic Etherea CS-Z35ZKEW (facing -X into salon)
    build_ac_unit(
        "Klimatyzacja | Salon | Panasonic CS-Z35ZKEW",
        col,
        mats,
        wall_pos=Vector((5.048, 3.05, 0.0)),
        rot_z=-math.pi * 0.5,
        z_bottom=2.16,
    )

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print("Saved 7 radiators + 1 AC unit into", BLEND_PATH)


if __name__ == "__main__":
    main()
