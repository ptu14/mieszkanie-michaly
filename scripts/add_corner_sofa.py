import math
import bpy
import bmesh
from mathutils import Vector

BLEND_PATH = "/Users/mateusz/.t3/projects/mieszkanie-michaly/output/A1_108_sciany_3D.blend"
COLLECTION_NAME = "14 | Narożnik bouclé"
SOFA_ROOT_NAME = "Narożnik bouclé | 250 × 157 × 90 cm"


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


def get_or_create_boucle_material():
    name = "Narożnik | bouclé kremowe"
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    bump = nt.nodes.new("ShaderNodeBump")

    noise.inputs["Scale"].default_value = 95.0
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.72

    # Warm ivory / cream boucle tones (evaluated at 0.5 by spacer/export.py)
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (0.68, 0.63, 0.55, 1.0)
    ramp.color_ramp.elements[1].position = 0.78
    ramp.color_ramp.elements[1].color = (0.79, 0.75, 0.67, 1.0)

    bsdf.inputs["Roughness"].default_value = 0.93
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.35
    if "Sheen Roughness" in bsdf.inputs:
        bsdf.inputs["Sheen Roughness"].default_value = 0.65

    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.004

    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def get_or_create_foot_material():
    name = "Narożnik | nóżki czarne"
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (0.04, 0.04, 0.04, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.45
    return mat


def make_soft_block(
    name: str,
    col,
    parent,
    mat,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    cuts=(4, 4, 3),
    subdiv=2,
    deform=None,
):
    """Create a softly subdivided, cushioned box in parent-local coordinates."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)

    cx, cy, cz = (x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5
    sx, sy, sz = (x1 - x0), (y1 - y0), (z1 - z0)

    # Subdivide along axes by edge-ring cuts via simple grid-like subdivision
    bmesh.ops.subdivide_edges(
        bm,
        edges=bm.edges[:],
        cuts=max(cuts),
        use_grid_fill=True,
    )

    for v in bm.verts:
        # Normalized [-1, 1] coordinates inside box
        nx = v.co.x * 2.0
        ny = v.co.y * 2.0
        nz = v.co.z * 2.0
        px = cx + v.co.x * sx
        py = cy + v.co.y * sy
        pz = cz + v.co.z * sz
        if deform is not None:
            px, py, pz = deform(px, py, pz, nx, ny, nz)
        v.co = Vector((px, py, pz))

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(mat)

    mod = obj.modifiers.new("Subsurf", "SUBSURF")
    mod.levels = subdiv
    mod.render_levels = subdiv
    return obj


def make_foot(name: str, col, parent, mat, x: float, y: float, z0: float = 0.0, h: float = 0.03):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=14,
        radius1=0.022,
        radius2=0.026,
        depth=h,
    )
    for v in bm.verts:
        v.co.x += x
        v.co.y += y
        v.co.z += z0 + h * 0.5
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(mat)
    return obj


def make_ball_pillow(name: str, col, parent, mat, center: Vector, radius: float = 0.16):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=radius)
    for v in bm.verts:
        # Slightly squashed cushion feel
        v.co.z *= 0.90
        v.co += center
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(mat)
    return obj


def build_sofa():
    col = get_or_create_collection(COLLECTION_NAME)
    boucle = get_or_create_boucle_material()
    foot_mat = get_or_create_foot_material()

    root = bpy.data.objects.new(SOFA_ROOT_NAME, None)
    col.objects.link(root)

    # Local coordinates (m):
    # X: 0.00 (left outer armrest) .. 2.50 (right outer armrest)
    # Y: 0.00 (rear back face) .. -1.57 (front of right chaise)
    # Z: 0.00 (floor) .. 0.90 (top of backrest cushions)

    # 1. Low hidden feet (2.5 cm clearance under upholstery)
    for idx, (fx, fy) in enumerate(
        [
            (0.10, -0.10),
            (0.10, -0.80),
            (1.32, -0.10),
            (1.32, -0.84),
            (1.50, -1.46),
            (2.15, -1.46),
            (2.40, -0.10),
            (2.40, -0.86),
        ],
        start=1,
    ):
        make_foot(f"Nóżka {idx}", col, root, foot_mat, fx, fy, z0=0.0, h=0.03)

    # 2. Rear backrest frame (low upholstered rail visible behind cushions)
    def deform_back_frame(px, py, pz, nx, ny, nz):
        # Slightly round top and outer corners
        if nz > 0.5:
            py -= 0.015 * (nz - 0.5)
        return px, py, pz

    make_soft_block(
        "Korpus pleców",
        col,
        root,
        boucle,
        x0=0.22,
        x1=2.28,
        y0=-0.14,
        y1=0.00,
        z0=0.025,
        z1=0.77,
        cuts=(4, 2, 3),
        subdiv=2,
        deform=deform_back_frame,
    )

    # 3. Left armrest (26.5 cm wide, 64 cm tall, 89 cm deep)
    def deform_arm_left(px, py, pz, nx, ny, nz):
        t_top = max(0.0, (pz - 0.30) / 0.34)
        px += (0.1325 - px) * 0.18 * (t_top ** 1.35)
        if ny < -0.25:
            py += 0.055 * (t_top ** 1.25)
        if nz > 0.55 and abs(nx) > 0.55:
            pz -= 0.028 * ((abs(nx) - 0.55) / 0.45) ** 2
        return px, py, pz

    make_soft_block(
        "Podłokietnik lewy",
        col,
        root,
        boucle,
        x0=0.00,
        x1=0.265,
        y0=-0.89,
        y1=-0.01,
        z0=0.025,
        z1=0.64,
        cuts=(3, 4, 4),
        subdiv=2,
        deform=deform_arm_left,
    )

    # 4. Right armrest (26.5 cm wide, 64 cm tall, 96 cm deep along chaise)
    def deform_arm_right(px, py, pz, nx, ny, nz):
        t_top = max(0.0, (pz - 0.30) / 0.34)
        px += (2.3675 - px) * 0.18 * (t_top ** 1.35)
        if ny < -0.25:
            py += 0.06 * (t_top ** 1.25)
        if nz > 0.55 and abs(nx) > 0.55:
            pz -= 0.028 * ((abs(nx) - 0.55) / 0.45) ** 2
        return px, py, pz

    make_soft_block(
        "Podłokietnik prawy",
        col,
        root,
        boucle,
        x0=2.235,
        x1=2.50,
        y0=-0.96,
        y1=-0.01,
        z0=0.025,
        z1=0.64,
        cuts=(3, 4, 4),
        subdiv=2,
        deform=deform_arm_right,
    )

    # 5. Left seat section (x: 0.26 .. 1.40 -> 140 cm total with left arm; seat height 45 cm)
    def deform_left_seat(px, py, pz, nx, ny, nz):
        # Gentle pillow crown on top surface + soft front bullnose
        if nz > 0.4:
            crown = 0.014 * (1.0 - nx * nx * 0.7) * (1.0 - ny * ny * 0.6)
            pz += crown
        if ny < -0.6 and nz > 0.5:
            pz -= 0.018 * ((abs(ny) - 0.6) / 0.4) ** 2
        return px, py, pz

    make_soft_block(
        "Siedzisko lewe",
        col,
        root,
        boucle,
        x0=0.255,
        x1=1.402,
        y0=-0.95,
        y1=-0.09,
        z0=0.025,
        z1=0.45,
        cuts=(4, 4, 3),
        subdiv=2,
        deform=deform_left_seat,
    )

    # 6. Right chaise section (x: 1.40 .. 2.24 -> 110 cm with right arm; depth 157 cm; height 45 cm)
    def deform_chaise(px, py, pz, nx, ny, nz):
        if nz > 0.4:
            crown = 0.015 * (1.0 - nx * nx * 0.7) * (1.0 - ny * ny * 0.6)
            pz += crown
        if ny < -0.7 and nz > 0.5:
            pz -= 0.02 * ((abs(ny) - 0.7) / 0.3) ** 2
        return px, py, pz

    make_soft_block(
        "Szezlong prawy",
        col,
        root,
        boucle,
        x0=1.398,
        x1=2.245,
        y0=-1.57,
        y1=-0.09,
        z0=0.025,
        z1=0.45,
        cuts=(4, 5, 3),
        subdiv=2,
        deform=deform_chaise,
    )

    # 7. Left backrest cushion (115 cm wide, 45 cm tall above seat -> top at 90 cm)
    def deform_back_cushion(px, py, pz, nx, ny, nz):
        # Slight recline backward toward top & pillow puff in middle
        t_up = max(0.0, (pz - 0.43) / 0.47)
        py += 0.065 * t_up
        if ny < 0:
            puff = 0.025 * (1.0 - nx * nx * 0.75) * (1.0 - nz * nz * 0.65)
            py -= puff
        if nz > 0.5:
            pz -= 0.016 * (nx * nx * 0.4)
        return px, py, pz

    make_soft_block(
        "Oparcie lewe | 115 cm",
        col,
        root,
        boucle,
        x0=0.255,
        x1=1.405,
        y0=-0.35,
        y1=-0.12,
        z0=0.43,
        z1=0.90,
        cuts=(4, 3, 4),
        subdiv=2,
        deform=deform_back_cushion,
    )

    # 8. Right backrest cushion (82 cm wide, 45 cm tall above seat -> top at 90 cm)
    make_soft_block(
        "Oparcie prawe | 82 cm",
        col,
        root,
        boucle,
        x0=1.405,
        x1=2.225,
        y0=-0.35,
        y1=-0.12,
        z0=0.43,
        z1=0.90,
        cuts=(4, 3, 4),
        subdiv=2,
        deform=deform_back_cushion,
    )

    # 9. Signature round boule pillow in the right corner
    make_ball_pillow(
        "Poduszka kula",
        col,
        root,
        boucle,
        center=Vector((2.10, -0.43, 0.565)),
        radius=0.155,
    )

    # Place in living room top-left corner, facing +X (directly opposite the TV wall at X=5.05):
    # Left wall inner face is X=-0.017, top wall inner face is Y=6.753, floor top is Z=-0.003.
    # With +90 deg Z rotation:
    #   local X=0..2.50 -> world Y=4.10..6.60 (leaving ~15 cm clearance for north wall radiator)
    #   local Y=0..-1.57 -> world X=0.01..1.58 (leaving ~2.7 cm gap to left wall)
    root.location = (0.01, 4.10, -0.003)
    root.rotation_euler = (0.0, 0.0, math.pi * 0.5)

    bpy.context.view_layer.update()
    return root


def main():
    bpy.ops.wm.open_mainfile(filepath=BLEND_PATH)
    build_sofa()
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print("Saved sofa into", BLEND_PATH)


if __name__ == "__main__":
    main()
