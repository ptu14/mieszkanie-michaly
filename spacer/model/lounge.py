"""Rebuild the rounded profiles of the designer's lounge furniture (metres)."""
from math import cos, sin, tau

import bmesh
import bpy
from mathutils import Vector

import mayo
import philips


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


def _round(obj):
    box = [obj.matrix_world @ Vector(v) for v in obj.bound_box]
    center = sum(box,Vector())/8
    radii = Vector(max(abs((p-center)[i]) for p in box) for i in range(3))
    mesh = bpy.data.meshes.new(obj.data.name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=1)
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

    # Remove the whole Carnos assembly, including its independent seams,
    # glides and bolster, and the original flat TV with its two fittings.
    for i in [*range(179,191),192,193,194,196,197,198,199,200,201,
              204,205,206,207,208,209,210,211,212,213,214,215,222,223,
              380,381,385]:
        obj = part(i)
        scene.collection.objects.unlink(obj)
        del objects[obj.name]
    # Bring the vase forward on the shelf to clear the lower corner of the TV.
    vase = objects['Assembly~5_Defintion.001'][0]
    vase.location.x -= .039
    objects[vase.name][1].x -= .039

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
            _round(obj)
        elif obj.name.startswith('Group#67.'):
            _sconce(obj, center)
        elif (abs(center.y-9.6564) < .001 and obj.data.materials
              and obj.data.materials[0].name == 'Dąb naturalny'):
            scene.collection.objects.unlink(obj)
            del objects[key]


def install(scene):
    """Keep the finished pieces as individual batches for precise export."""
    def material(name, color):
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*color, 1)
        return mat

    parts = {}
    mayo.build(scene, parts, material('Mayo Boucle', (.738,.680,.604)),
               material('Mayo Szew', (.572,.521,.465)), material('Mayo Stopki', (.017,.015,.013)))
    philips.build(scene, parts)
    bpy.context.view_layer.update()
    models = []
    for prefix, name in [('Mayo_', 'Mayo_Mini'), ('Philips_', 'Philips_8001')]:
        pieces = [obj for key,(obj,_) in parts.items() if key.startswith(prefix)]
        assert pieces, name
        bpy.ops.object.select_all(action='DESELECT')
        for piece in pieces:
            piece.select_set(True)
        model = pieces[0]
        bpy.context.view_layer.objects.active = model
        bpy.ops.object.join()
        model.name = name
        model.select_set(False)
        models.append(model)
    return models
