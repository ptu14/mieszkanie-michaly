"""Miamo Mayo Mini right chaise, in apartment world coordinates (metres)."""
import math

import bmesh
import bpy
from mathutils import Vector


TAU = 2.0 * math.pi
BOUNDS_MIN = Vector((26.328, 7.128, 0.01))
BOUNDS_MAX = Vector((27.898, 9.628, 0.91))


def _power(value, exponent):
    return math.copysign(abs(value) ** exponent, value)


def _finish_mesh(name, vertices, faces, material, uv_coords=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces, shade_flat=False)
    mesh.materials.append(material)
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    if uv_coords is not None:
        uv = mesh.uv_layers.new(name="UVMap")
        for polygon in mesh.polygons:
            coords = [uv_coords[mesh.loops[index].vertex_index] for index in polygon.loop_indices]
            wrapped = max(p[0] for p in coords) - min(p[0] for p in coords) > 0.5
            for index, (u, v) in zip(polygon.loop_indices, coords):
                if wrapped and u < 0.5:
                    u = 1.0
                uv.data[index].uv = (u, v)
    mesh.update()
    return mesh


def _cushion(name, center, radii, horizontal_exponent, vertical_exponent,
             material, segments, rings, deform=None, bottom_exponent=None):
    center = Vector(center)
    radii = Vector(radii)

    def point(theta, phi):
        # Distribute vertices along the broad, almost flat sides as well as
        # the corners. The chaise has an inset for the arm along its edge.
        if horizontal_exponent < .6:
            theta = math.atan2(_power(math.sin(theta), 2), _power(math.cos(theta), 2))
        exponent = vertical_exponent if phi >= 0.0 else (bottom_exponent or vertical_exponent)
        radial = _power(math.cos(phi), exponent)
        nx = radial * _power(math.cos(theta), horizontal_exponent)
        ny = radial * _power(math.sin(theta), horizontal_exponent)
        nz = _power(math.sin(phi), exponent)
        p = center + Vector((nx * radii.x, ny * radii.y, nz * radii.z))
        if deform is not None:
            p = deform(p, theta, phi, nx, ny, nz)
        return p

    def at_height(theta, z):
        q = (z - center.z) / radii.z
        exponent = vertical_exponent if q >= 0.0 else (bottom_exponent or vertical_exponent)
        sine = _power(q, 1.0 / exponent)
        return point(theta, math.asin(max(-1.0, min(1.0, sine))))

    vertices = [point(0.0, -math.pi / 2)]
    uv_coords = [(0.5, 0.0)]
    for j in range(1, rings):
        phi = -math.pi / 2 + math.pi * j / rings
        for i in range(segments):
            vertices.append(point(TAU * i / segments, phi))
            uv_coords.append((i / segments, j / rings))
    top = len(vertices)
    vertices.append(point(0.0, math.pi / 2))
    uv_coords.append((0.5, 1.0))

    faces = []
    for i in range(segments):
        faces.append((0, 1 + (i + 1) % segments, 1 + i))
    for j in range(rings - 2):
        a = 1 + j * segments
        b = a + segments
        for i in range(segments):
            k = (i + 1) % segments
            faces.append((a + i, a + k, b + k, b + i))
    last = 1 + (rings - 2) * segments
    for i in range(segments):
        faces.append((top, last + i, last + (i + 1) % segments))
    return _finish_mesh(name, vertices, faces, material, uv_coords), point, at_height


def _tube(name, path, radius, material, sides=6):
    path = [Vector(p) for p in path]
    count = len(path)
    tangents = [(path[(i + 1) % count] - path[(i - 1) % count]).normalized()
                for i in range(count)]
    normal = tangents[0].cross(Vector((0.0, 0.0, 1.0)))
    if normal.length < 0.01:
        normal = tangents[0].cross(Vector((1.0, 0.0, 0.0)))
    normal.normalize()
    vertices = []
    for i, (p, tangent) in enumerate(zip(path, tangents)):
        if i:
            normal = tangents[i - 1].rotation_difference(tangent) @ normal
            normal = (normal - tangent * normal.dot(tangent)).normalized()
        bitangent = tangent.cross(normal).normalized()
        for j in range(sides):
            angle = TAU * j / sides
            vertices.append(p + radius * (normal * math.cos(angle) + bitangent * math.sin(angle)))
    faces = []
    for i in range(count):
        a = i * sides
        b = ((i + 1) % count) * sides
        for j in range(sides):
            k = (j + 1) % sides
            faces.append((a + j, a + k, b + k, b + j))
    return _finish_mesh(name, vertices, faces, material)


def _horizontal_seam(name, sampler, z, material, radius=0.00065, count=192):
    return _tube(name, [sampler(TAU * i / count, z) for i in range(count)],
                 radius, material)


def _back_seam(name, sampler, material, count=144):
    path = []
    for i in range(count):
        t = TAU * i / count
        if t <= math.pi:
            theta = math.pi / 2
            phi = t - math.pi / 2
        else:
            theta = -math.pi / 2
            phi = 3 * math.pi / 2 - t
        path.append(sampler(theta, phi))
    return _tube(name, path, 0.0005, material)


def _ball_seam(name, center, radii, material, count=144):
    normal = Vector((0.27, 0.19, 0.94)).normalized()
    axis_a = normal.cross(Vector((0.0, 0.0, 1.0))).normalized()
    axis_b = normal.cross(axis_a).normalized()
    center = Vector(center)
    radii = Vector(radii)
    path = []
    for i in range(count):
        angle = TAU * i / count
        p = axis_a * math.cos(angle) + axis_b * math.sin(angle)
        path.append(center + Vector(tuple(p[j] * radii[j] for j in range(3))))
    return _tube(name, path, 0.00055, material)


def _foot(name, x, y, material):
    profile = [(0.020, 0.010), (0.0235, 0.012), (0.025, 0.017),
               (0.024, 0.030), (0.021, 0.035)]
    segments = 24
    vertices = []
    for radius, z in profile:
        for i in range(segments):
            angle = TAU * i / segments
            vertices.append(Vector((x + radius * math.cos(angle),
                                    y + radius * math.sin(angle), z)))
    faces = []
    for j in range(len(profile) - 1):
        a = j * segments
        b = a + segments
        for i in range(segments):
            k = (i + 1) % segments
            faces.append((a + i, a + k, b + k, b + i))
    faces.append(tuple(reversed(range(segments))))
    faces.append(tuple((len(profile) - 1) * segments + i for i in range(segments)))
    return _finish_mesh(name, vertices, faces, material)


def build(scene, objects, fabric, seam, feet):
    created = []

    def add(name, mesh):
        assert name not in objects, name
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        created.append(obj)
        return obj

    def seat_deform(p, theta, phi, nx, ny, nz):
        crown = max(0.0, nz) ** 4
        p.z += 0.008 * crown * max(0.0, 1.0 - nx * nx - ny * ny)
        ripple = (1.0 - nz * nz) * (0.0012 * math.sin(3.0 * theta + 0.7)
                                    + 0.0007 * math.sin(7.0 * theta - 2.0 * phi))
        p.x += ripple - .14 * min(nx, 0.)**2
        return p

    def chaise_deform(p, theta, phi, nx, ny, nz):
        p = seat_deform(p, theta, phi, nx, ny, nz)
        # Extend the front of the chaise under the end of the right arm.
        t = min(1., max(0., (p.x-27.03)/.41))
        p.y += .246*t*t*(3.-2.*t)*max(0., ny)**2
        p.z += 0.002 * math.sin(theta + 0.5) * max(0.0, nz) ** 3
        return p

    def back_deform(center_y):
        def deform(p, theta, phi, nx, ny, nz):
            rise = (nz + 1.0) * 0.5
            p.x += .048 - .11 * rise
            p.x += 0.010 * max(0.0, nx) * (1.0 - nz * nz)
            p.y = center_y + (p.y - center_y) * (1.055 - 0.085 * rise)
            p.z += 0.0025 * math.sin(2.2 * theta + 0.4) * (1.0 - nz * nz)
            return p
        return deform

    def arm_deform(p, theta, phi, nx, ny, nz):
        rise = max(0.0, nz)
        center_y = 7.2665 if p.y < 8.5 else 9.4895
        p.y = center_y + (p.y - center_y) * (1.0 - 0.075 * rise)
        p.x -= 0.025 * rise
        p.z -= 0.007 * max(0.0, nx) * rise
        return p

    add("Mayo_BackRail", _cushion(
        "Mayo_BackRail", (26.389, 8.378, 0.386), (0.061, 1.015, 0.346),
        0.48, 0.52, fabric, 64, 24)[0])

    left_mesh, _, left_height = _cushion(
        "Mayo_Seat_Left", (26.895, 7.960, 0.2385), (0.335, 0.585, 0.2135),
        0.36, 0.42, fabric, 112, 44, seat_deform, 0.32)
    add("Mayo_Seat_Left", left_mesh)
    add("Mayo_Seat_Left_Seam", _horizontal_seam(
        "Mayo_Seat_Left_Seam", left_height, 0.403, seam))

    chaise_mesh, _, chaise_height = _cushion(
        "Mayo_Seat_Chaise", (27.229, 8.947, 0.2385), (0.669, 0.435, 0.2135),
        0.36, 0.42, fabric, 112, 44, chaise_deform, 0.32)
    add("Mayo_Seat_Chaise", chaise_mesh)
    add("Mayo_Seat_Chaise_Seam", _horizontal_seam(
        "Mayo_Seat_Chaise_Seam", chaise_height, 0.403, seam))

    for name, y, ry, top in (
            ("Mayo_Back_Left", 7.965, 0.575, 0.91),
            ("Mayo_Back_Right", 8.945, 0.410, 0.908)):
        center_z = (0.326 + top) * 0.5
        mesh, point, _ = _cushion(
            name, (26.54, y, center_z), (0.135, ry, center_z - 0.326),
            0.44, 0.46, fabric, 96, 40, back_deform(y))
        add(name, mesh)
        add(name + "_Seam", _back_seam(name + "_Seam", point, seam))

    for name, center, radii in (
            ("Mayo_Arm_Left", (26.785, 7.2665, 0.3395), (0.420, 0.1385, 0.3105)),
            ("Mayo_Arm_Right", (26.771, 9.4895, 0.3395), (0.439, 0.1385, 0.3105))):
        mesh, _, _ = _cushion(name, center, radii, 0.44, 0.49,
                              fabric, 80, 40, arm_deform, 0.25)
        add(name, mesh)

    ball_center = (26.805, 9.197, 0.603)
    ball_radii = (0.165, 0.158, 0.166)
    add("Mayo_Ball", _cushion(
        "Mayo_Ball", ball_center, ball_radii, 1.0, 1.0,
        fabric, 72, 36)[0])
    add("Mayo_Ball_Seam", _ball_seam(
        "Mayo_Ball_Seam", ball_center, ball_radii, seam))

    for i, (x, y) in enumerate((
            (26.44, 7.22), (27.08, 7.22), (26.44, 8.43), (27.08, 8.43),
            (26.44, 9.51), (27.08, 9.51), (27.76, 8.69), (27.76, 9.47)), 1):
        add(f"Mayo_Foot_{i:02d}", _foot(f"Mayo_Foot_{i:02d}", x, y, feet))

    points = [v.co for obj in created for v in obj.data.vertices]
    low = Vector(tuple(min(p[i] for p in points) for i in range(3)))
    high = Vector(tuple(max(p[i] for p in points) for i in range(3)))
    scale = Vector(tuple((BOUNDS_MAX[i] - BOUNDS_MIN[i]) / (high[i] - low[i])
                         for i in range(3)))
    for obj in created:
        for vertex in obj.data.vertices:
            vertex.co = BOUNDS_MIN + Vector(tuple(
                (vertex.co[i] - low[i]) * scale[i] for i in range(3)))
        obj.data.update()
        obj.parent = None
        obj.matrix_world.identity()
        bounds = [v.co for v in obj.data.vertices]
        obj_low = Vector(tuple(min(p[i] for p in bounds) for i in range(3)))
        obj_high = Vector(tuple(max(p[i] for p in bounds) for i in range(3)))
        objects[obj.name] = (obj, (obj_low + obj_high) * 0.5)
