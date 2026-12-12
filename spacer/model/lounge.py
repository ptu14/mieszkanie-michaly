"""Rebuild the rounded profiles of the designer's lounge furniture (metres)."""
from math import ceil, cos, pi, sin, tau

import bmesh
import bpy
from mathutils import Vector


def _mesh(obj, rows, *, wrap=False, projection=None, scale=1, split_at=None):
    """Loft closed contours in world space, keeping the object's original pivot."""
    width = len(rows[0])
    faces = []
    for j in range(len(rows) if wrap else len(rows)-1):
        a, b = width*j, width*((j+1) % len(rows))
        for i in range(width):
            k = (i+1) % width
            faces.append((a+i, a+k, b+k, b+i))
    if not wrap:
        last = width*(len(rows)-1)
        faces.extend([tuple(reversed(range(width))), tuple(range(last, last+width))])
    points = [p for row in rows for p in row]
    local = obj.matrix_world.inverted()
    mesh = bpy.data.meshes.new(obj.data.name)
    mesh.from_pydata([local @ p for p in points], [], faces, shade_flat=False)
    mesh.materials.append(obj.data.materials[0])
    if projection:
        uv = mesh.uv_layers.new(name='UVMap')
        # Unwrap the vertical fabric or veneer around the contour, with only
        # one break in the grain. Project the top through the entire rolled lip.
        row = rows[len(rows)//2]
        length = [0.]
        for i in range(width):
            length.append(length[-1] + (row[(i+1) % width] - row[i]).length)
        for f in mesh.polygons:
            j, i = divmod(f.index, width)
            side = len(f.vertices) == 4 and j < split_at
            for n, index in enumerate(f.loop_indices):
                p = points[mesh.loops[index].vertex_index]
                if side:
                    u, v = length[i + (n in (1, 2))], p.z
                else:
                    u, v = p.x-projection[0], p.y-projection[1]
                uv.data[index].uv = (u*scale, v*scale)
    mesh.update()
    obj.data = mesh


def _upholstery(block, cord):
    # The original six rings are ordered along the outline. Keep the actual
    # asymmetric chaise cutout and the larger radii on the arms.
    points = [block.matrix_world @ v.co for v in block.data.vertices]
    low, high = min(p.z for p in points), max(p.z for p in points)
    seam = high-.065
    outline = [p.xy for p in points if abs(p.z-seam) < .0001]
    if len(outline) < 3:
        raise ValueError(f'Unexpected cushion contour on {block.name}')
    path = []
    for i, p in enumerate(outline):
        q = outline[(i+1) % len(outline)]
        steps = ceil((p-q).length/.04)
        path.extend(p.lerp(q, j/steps) for j in range(steps))

    normals = []
    for i, p in enumerate(path):
        tangent = ((p-path[i-1]).normalized() + (path[(i+1) % len(path)]-p).normalized()).normalized()
        normals.append(Vector((tangent.y, -tangent.x)))

    def ring(inset, z, ripple=0.):
        result = []
        for p, n in zip(path, normals):
            x, y = p-n*inset
            # A millimetre of uneven tension along the stitched edge.
            dz = .001*ripple*(sin(20*x+7*y)+.45*sin(18*y-6*x))
            result.append(Vector((x, y, z+dz)))
        return result

    # Quarter-ellipses at the foot and crown replace the original three
    # flat bevels. A shallow recess on each side seats the welt in the cloth.
    rows = []
    for j in range(9):
        a = j*pi/16
        rows.append(ring(.037*(1-sin(a)),low+.056*(1-cos(a))))
    rows.extend([ring(-.001,(low+seam)/2), ring(0,seam-.01,.6),
                 ring(.0017,seam-.002,1), ring(.0019,seam,1)])
    lip = len(rows)-1
    for j in range(13):
        a = j*pi/24
        rows.append(ring(.001+.045*(1-cos(a)),seam+.002+.063*sin(a),1-sin(a)))
    _mesh(block, rows, projection=path[0], scale=3.25, split_at=lip)

    # A separate round piping follows the same varying height as the groove.
    piping = [ring(-.0022*cos(tau*j/10),seam+.0022*sin(tau*j/10),1) for j in range(10)]
    _mesh(cord, piping, wrap=True)


def _table(obj, top):
    # Measured underside, lip, recessed tray and pedestal sections in mm.
    # A quadratic fillet through each control point avoids hard profile breaks.
    if top:
        profile = [(220,273),(300,274),(337.5,277),(370,283),(392.5,292),
                   (408.5,302),(419,311),(425,318),(425,325),(423,329),
                   (418.5,330),(407.5,326),(390,319),(365,313),(330,309),
                   (280,307),(200,306.2),(100,306)]
    else:
        profile = [(262.5,14),(274,16),(281.5,22),(285,32),(284,41),(280,57),
                   (272,88),(260,130),(246,175),(233,218),(220.5,256),(215,267),(211.5,274)]
    profile = [Vector(v)*.001 for v in profile]
    curve = [profile[0]]
    for a,b,c in zip(profile,profile[1:],profile[2:]):
        p,q = (a+b)/2,(b+c)/2
        for t in (0.,.5):
            curve.append(p*(1-t)**2 + b*(2*t*(1-t)) + q*t*t)
    curve.append(profile[-1])

    # The VENO design is a rounded square, not a circle. Sample by polar
    # angle, so there are no long chords halfway along the straighter sides.
    center = sum((obj.matrix_world @ Vector(v) for v in obj.bound_box), Vector())/8
    outline = []
    for i in range(192):
        a = tau*i/192
        x,y = cos(a),sin(a)
        r = (abs(x)**4.4+abs(y)**4.4)**(-1/4.4)
        outline.append((r*x,r*y))
    rows = [[Vector((center.x+x*r,center.y+y*r,z)) for x,y in outline] for r,z in curve]
    _mesh(obj, rows, projection=(center.x-.425,center.y-.425),
          split_at=0 if top else len(rows))


def _round(obj, fabric):
    # Opal glass and the round bolster share the same lathe profile, but
    # the diffuser is shallower in Y. Keep the original overall dimensions.
    box = [obj.matrix_world @ Vector(v) for v in obj.bound_box]
    center = sum(box,Vector())/8
    radii = Vector(max(abs((p-center)[i]) for p in box) for i in range(3))
    mesh = bpy.data.meshes.new(obj.data.name)
    bm = bmesh.new()
    if fabric:
        bm.loops.layers.uv.new('UVMap')
    bmesh.ops.create_uvsphere(bm, u_segments=72 if fabric else 96, v_segments=36 if fabric else 48,
                              radius=1, calc_uvs=True)
    local = obj.matrix_world.inverted()
    for v in bm.verts:
        v.co = local @ (center+v.co*radii)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(obj.data.materials[0])
    mesh.update()
    obj.data = mesh


def _sconce(obj, center):
    # The source contains fifteen narrow separate rings suspended about 3 mm
    # off the wood. Turn one continuous fluted relief so its grooves never
    # intersect the disc or detach as the silhouette is simplified.
    section = [(.143,-.010),(.149,-.010),(.150,-.009),(.150,.007),
               (.149,.010),(.147,.011)]
    for i in range(15):
        r = .1425 - i*.00567
        section.extend([(r+.0028,.011),(r+.0016,.0125),(r,.013),
                        (r-.0016,.0125),(r-.0024,.011)])
    section.extend([(.058,.010),(.049,.010)])
    angles = [(cos(tau*i/144),sin(tau*i/144)) for i in range(144)]
    rows = [[center+Vector((r*x,-depth,r*z)) for x,z in angles] for r,depth in section]
    _mesh(obj, rows)


def _floor_lamp(obj,center):
    # The imported liner sits less than a millimetre from the canvas.
    # Roll the two edges onto the inner wall of one continuous shade.
    profile = [(.157,.400),(.159,.401),(.160,.403),
               (.160,1.247),(.159,1.249),(.157,1.250),
               (.155,1.249),(.154,1.247),(.154,.403),(.155,.401)]
    circle = [(cos(tau*i/128),sin(tau*i/128)) for i in range(128)]
    rows = [[Vector((center.x+x*r,center.y+y*r,z)) for x,y in circle] for r,z in profile]
    _mesh(obj,rows,wrap=True,projection=center.xy,split_at=len(rows),scale=2)


def refine(scene, objects):
    def part(i):
        return objects[f'Group#{i}.001'][0]

    for block, cord in [(190,185),(194,182),(193,187),(192,207),(205,198),(212,208)]:
        _upholstery(part(block),part(cord))
    _round(part(206),True)
    _table(part(177), False)
    _table(part(178), True)
    _floor_lamp(part(574),objects['Group#574.001'][1])
    for number in (489,494,497,498,502,563):
        liner = part(number)
        scene.collection.objects.unlink(liner)
        del objects[liner.name]
    for key, (obj, center) in list(objects.items()):
        if abs(center.x-27.725) > .01 or not 9.62 < center.y < 9.68:
            continue
        if obj.name.startswith('Group16.'):
            _round(obj,False)
        elif obj.name.startswith('Group#67.'):
            _sconce(obj, center)
        elif (abs(center.y-9.6564) < .001 and obj.data.materials
              and obj.data.materials[0].name == 'Dąb naturalny'):
            scene.collection.objects.unlink(obj)
            del objects[key]
