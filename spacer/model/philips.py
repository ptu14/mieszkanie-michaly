"""Philips 8001 television and slim wall mount, in world-space metres."""
from math import cos, pi, sin

import bmesh
import bpy
from mathutils import Matrix, Vector


DIMENSIONS = {
    43: (.957, .563, .087),
    50: (1.111, .650, .088),
    55: (1.226, .715, .088),
    65: (1.446, .838, .091),
}
VESA = {43: (.200,.100), 50: (.200,.100), 55: (.200,.100), 65: (.400,.300)}


def build(scene, objects, inches=65):
    if inches not in DIMENSIONS:
        raise ValueError(f"Unsupported Philips 8001 size: {inches}")
    width, height, depth = DIMENSIONS[inches]
    center_y, center_z = 8.618, 1.2545
    rear_x = 30.989
    front_x = rear_x - depth
    bottom_z = center_z - height / 2

    def material(name, color, metallic=0, roughness=.4):
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*color, 1)
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = (*color, 1)
        shader.inputs["Metallic"].default_value = metallic
        shader.inputs["Roughness"].default_value = roughness
        return mat

    graphite = material("Philips grafitowa ramka", (.035, .039, .043), .55, .27)
    lower_bar = material("Philips dolna listwa", (.025, .028, .031), .45, .3)
    shell_mat = material("Philips tylna obudowa", (.027, .030, .033), .08, .48)
    screen_mat = material("Philips 8001 ekran", (.012, .016, .021), .15, .16)
    metal = material("Philips uchwyt metalowy", (.19, .21, .23), .82, .3)
    dark = material("Philips porty i wentylacja", (.006, .008, .010), .05, .62)
    logo_mat = material("Philips logo", (.62, .65, .67), .65, .28)
    led_mat = material("Philips wskaznik LED", (.55, .85, .72), .1, .25)
    ambilight = material("Philips Ambilight", (.20, .38, .68), .05, .32)

    def register(name, mesh):
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        obj.matrix_world = Matrix.Identity(4)
        points = [v.co for v in mesh.vertices]
        center = Vector([
            (min(p[i] for p in points) + max(p[i] for p in points)) / 2
            for i in range(3)
        ])
        objects[obj.name] = (obj, center)
        return obj

    def mesh_object(name, vertices, faces, mat, smooth=False, recalc=True):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(vertices, [], faces)
        if recalc:
            bm = bmesh.new()
            bm.from_mesh(mesh)
            bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
            bm.to_mesh(mesh)
            bm.free()
        for face in mesh.polygons:
            face.use_smooth = smooth
        mesh.materials.append(mat)
        return register(name, mesh)

    def boxes(name, bounds, mat, bevel=0):
        mesh = bpy.data.meshes.new(name)
        bm = bmesh.new()
        for lo, hi in bounds:
            assert all(hi[i] > lo[i] for i in range(3)), name
            size = Vector(hi) - Vector(lo)
            center = (Vector(hi) + Vector(lo)) / 2
            verts = bmesh.ops.create_cube(bm, size=1)["verts"]
            for vert in verts:
                vert.co = center + vert.co * size
            if bevel:
                bmesh.ops.bevel(
                    bm, geom=list(vert.link_edges),
                    offset=min(bevel, min(size) / 4), segments=2, affect="EDGES")
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat)
        return register(name, mesh)

    def box(name, lo, hi, mat, bevel=0):
        return boxes(name, [(lo, hi)], mat, bevel)

    def cylinder(name, start, end, radius, mat, segments=20):
        start, end = Vector(start), Vector(end)
        bm = bmesh.new()
        result = bmesh.ops.create_cone(
            bm, cap_ends=True, segments=segments, radius1=radius,
            radius2=radius, depth=(end - start).length)
        rotation = (end - start).to_track_quat("Z", "Y").to_matrix()
        for vert in result["verts"]:
            vert.co = (start + end) / 2 + rotation @ vert.co
        for face in bm.faces:
            face.smooth = len(face.verts) == 4
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat)
        return register(name, mesh)

    def rounded_rect(w, h, radius, x, z, segments=5):
        half_y, half_z = w / 2, h / 2
        radius = min(radius, half_y, half_z)
        corners = [
            (half_y - radius, half_z - radius, 0),
            (-half_y + radius, half_z - radius, pi / 2),
            (-half_y + radius, -half_z + radius, pi),
            (half_y - radius, -half_z + radius, 3 * pi / 2),
        ]
        points = []
        for cy, cz, start in corners:
            for i in range(segments + 1):
                angle = start + i * pi / (2 * segments)
                points.append((x, center_y + cy + radius * cos(angle),
                               z + cz + radius * sin(angle)))
        return points

    screen_h = height - .028
    screen_w = screen_h * 16 / 9
    screen_z = bottom_z + .024 + screen_h / 2

    outer_front = rounded_rect(width, height, .007, front_x + .0005, center_z)
    inner_front = rounded_rect(screen_w, screen_h, .0015, front_x + .0005, screen_z)
    outer_back = rounded_rect(width, height, .007, front_x + .004, center_z)
    inner_back = rounded_rect(screen_w, screen_h, .0015, front_x + .004, screen_z)
    count = len(outer_front)
    vertices = outer_front + inner_front + outer_back + inner_back
    faces = []
    for i in range(count):
        j = (i + 1) % count
        faces.extend([
            (i, j, count + j, count + i),
            (i, 2 * count + i, 2 * count + j, j),
            (count + i, count + j, 3 * count + j, 3 * count + i),
            (2 * count + i, 3 * count + i, 3 * count + j, 2 * count + j),
        ])
    frame = mesh_object("Philips_Ramka", vertices, faces, graphite, smooth=True)
    frame.data.materials.append(lower_bar)
    for face in frame.data.polygons:
        if face.center.z < bottom_z + .0239:
            face.material_index = 1

    box("Philips_Ekran",
        (front_x, center_y - screen_w / 2, screen_z - screen_h / 2),
        (front_x + .0012, center_y + screen_w / 2, screen_z + screen_h / 2),
        screen_mat)

    profiles = [
        (front_x + .004, width - .003, height - .003, 0),
        (front_x + .016, width - .009, height - .009, -.001),
        (front_x + .028, width - .020, height - .020, -.003),
        (rear_x - .040, width * .95, height * .88, -.010),
        (rear_x - .022, width * .90, height * .75, -.018),
        (rear_x - .009, width * .86, height * .65, -.025),
        (rear_x - .0006, width * .84, height * .60, -.025),
    ]
    rows = [rounded_rect(w, h, .009 if i < 3 else .016, x, center_z + dz)
            for i, (x, w, h, dz) in enumerate(profiles)]
    vertices = [point for row in rows for point in row]
    faces = []
    for row in range(len(rows) - 1):
        for i in range(count):
            j = (i + 1) % count
            a, b = row * count, (row + 1) * count
            faces.append((a + i, a + j, b + j, b + i))
    faces.append(tuple(reversed(range(count))))
    faces.append(tuple(range((len(rows) - 1) * count, len(rows) * count)))
    shell = mesh_object("Philips_Obudowa", vertices, faces, shell_mat, smooth=True)
    shell.data.polygons[-1].use_smooth = False
    shell.data.polygons[-2].use_smooth = False

    rear_w = width * .84
    rear_z = center_z - .025
    vent_bounds = []
    vent_count = 28 if inches >= 55 else 22
    pitch = rear_w * .74 / vent_count
    for i in range(vent_count):
        y = center_y + (i - (vent_count - 1) / 2) * pitch
        vent_bounds.append(((rear_x - .0007, y - pitch * .31, rear_z + height * .205),
                            (rear_x, y + pitch * .31, rear_z + height * .207)))
    boxes("Philips_Wentylacja", vent_bounds, dark)

    port_y = center_y + rear_w * .29
    port_z = rear_z - height * .12
    box("Philips_Panel_zlaczy",
        (rear_x - .001, port_y - .080, port_z - .035),
        (rear_x - .0003, port_y + .080, port_z + .035), dark, .001)
    sockets = []
    for i in range(4):
        y = port_y - .056 + i * .035
        sockets.append(((rear_x - .0005, y - .011, port_z - .006),
                        (rear_x, y + .011, port_z + .006)))
    boxes("Philips_Zlacza", sockets, metal, .0005)

    strip_t = .001
    box("Philips_Ambilight_Gora",
        (rear_x - strip_t, center_y - rear_w * .38, rear_z + height * .225),
        (rear_x, center_y + rear_w * .38, rear_z + height * .225 + .004), ambilight)
    for suffix, sign in (("L", 1), ("P", -1)):
        y = center_y + sign * rear_w * .405
        box(f"Philips_Ambilight_{suffix}",
            (rear_x - strip_t, y - .002, rear_z - height * .19),
            (rear_x, y + .002, rear_z + height * .19), ambilight)

    span_y, span_z = VESA[inches]
    for i, (dy, dz) in enumerate(((-1, -1), (-1, 1), (1, -1), (1, 1)), 1):
        cylinder(f"Philips_VESA_{i:02d}",
                 (rear_x - .0012, center_y + dy * span_y / 2, center_z + dz * span_z / 2),
                 (rear_x, center_y + dy * span_y / 2, center_z + dz * span_z / 2),
                 .004, metal)

    box("Philips_Uchwyt_Plyta_TV",
        (rear_x, center_y - (span_y + .04) / 2, center_z - (span_z + .04) / 2),
        (rear_x + .006, center_y + (span_y + .04) / 2, center_z + (span_z + .04) / 2),
        metal, .0015)
    for suffix, sign in (("L", 1), ("P", -1)):
        y = center_y + sign * span_y / 2
        box(f"Philips_Uchwyt_Ramie_{suffix}",
            (rear_x + .006, y - .018, center_z - (span_z + .04) / 2),
            (31.016, y + .018, center_z + (span_z + .04) / 2), metal, .0015)
    box("Philips_Uchwyt_Plyta_scienna",
        (31.016, center_y - (span_y + .10) / 2, center_z - (span_z + .10) / 2),
        (31.024, center_y + (span_y + .10) / 2, center_z + (span_z + .10) / 2),
        metal, .0015)

    logo = bpy.data.curves.new("Philips_Logo_zrodlo", "FONT")
    logo.body = "PHILIPS"
    logo.align_x = "CENTER"
    logo.align_y = "CENTER"
    logo.size = height * .011
    logo.space_character = 1.05
    logo.materials.append(logo_mat)
    source = bpy.data.objects.new("Philips_Logo_zrodlo", logo)
    scene.collection.objects.link(source)
    source.matrix_world = Matrix((
        (0, 0, -1, front_x),
        (-1, 0, 0, center_y),
        (0, 1, 0, bottom_z + .0115),
        (0, 0, 0, 1),
    ))
    bpy.context.view_layer.update()
    evaluated = source.evaluated_get(bpy.context.evaluated_depsgraph_get())
    logo_mesh = bpy.data.meshes.new_from_object(evaluated)
    logo_mesh.transform(source.matrix_world)
    bpy.data.objects.remove(source, do_unlink=True)
    bpy.data.curves.remove(logo)
    register("Philips_Logo", logo_mesh)

    indicator_y = center_y - width / 2 + .027
    box("Philips_Odbiornik_IR",
        (front_x + .00024, indicator_y - .005, bottom_z + .007),
        (front_x + .0005, indicator_y + .005, bottom_z + .011), dark, .0005)
    cylinder("Philips_LED",
             (front_x, indicator_y, bottom_z + .009),
             (front_x + .0005, indicator_y, bottom_z + .009),
             .00115, led_mat, 16)
