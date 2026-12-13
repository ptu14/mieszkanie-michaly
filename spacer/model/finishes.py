"""Interior details in the original metric Blender coordinates."""
from math import cos, exp, pi, sin, sqrt
import bmesh
import bpy
from mathutils import Vector


# The SketchUp importer puts some finished surfaces on the reverse side.
# Copy only those UV loops to the exported UV set before joining the meshes.
REVERSE = {"*78 | *17", "*78 | *73", "*127 | *1", "*127 | *77", "*127 | *51",
           "*127 | *52", "*77 | *51", "*77 | *52"}


def painted_faces(objects):
    seen = set()
    for obj, _ in objects.values():
        mesh = obj.data
        if mesh in seen:
            continue
        seen.add(mesh)
        ids = {i for i, mat in enumerate(mesh.materials) if mat and mat.name in REVERSE}
        if not ids or 'UVMap_back' not in mesh.uv_layers:
            continue
        front = mesh.uv_layers['UVMap']
        back = mesh.uv_layers['UVMap_back']
        for face in mesh.polygons:
            if face.material_index in ids:
                for i in face.loop_indices:
                    front.data[i].uv = back.data[i].uv
    for name in REVERSE:
        material = bpy.data.materials.get(name)
        if not material or not material.use_nodes:
            continue
        for node in material.node_tree.nodes:
            if node.type == 'UVMAP':
                node.uv_map = 'UVMap'


def wall_paint(objects):
    """Split continuous plaster above and below windows at the party walls."""
    paint = {'*78', '*78 | *71', '*78 | openskp_material_2', 'openskp_material_2 | *78'}
    regions = {}
    for obj, _ in objects.values():
        if obj.parent:
            continue
        mesh = obj.data
        slots = {i for i, mat in enumerate(mesh.materials) if mat and mat.name in paint}
        if not slots:
            continue
        mesh = obj.data = mesh.copy()
        bm = bmesh.new()
        bm.from_mesh(mesh)
        world = obj.matrix_world
        bm.transform(world)
        bm.normal_update()
        for x in (31.24, 34.54, 38.67):
            crossing = [f for f in bm.faces if f.material_index in slots
                        and abs(f.normal.z) < .05 and min(v.co.x for v in f.verts) < x
                        and max(v.co.x for v in f.verts) > x]
            if crossing:
                edges = {e for f in crossing for e in f.edges}
                bmesh.ops.bisect_plane(bm, geom=[*crossing, *edges],
                                       plane_co=(x,0,0), plane_no=(1,0,0), dist=1e-6)
        bm.normal_update()
        local = {}
        for face in bm.faces:
            if face.material_index not in slots or abs(face.normal.z) > .05:
                continue
            x,y,_ = face.calc_center_median()
            if x < 31.24:
                zone = 'salon'
            elif x > 38.67:
                zone = 'sypialnia'
            elif x < 34.54 and (y > 7.30 or (x < 34.05 and y > 6.17)):
                zone = 'pokoj1'
            elif y > 7.30 and x > 34.54:
                zone = 'pokoj2'
            else:
                zone = 'hol'
            if zone not in regions:
                mat = bpy.data.materials.new('Farba ' + zone)
                mat.diffuse_color = (.799, .784, .701, 1)
                regions[zone] = mat
            if zone not in local:
                local[zone] = len(mesh.materials)
                mesh.materials.append(regions[zone])
            face.material_index = local[zone]
        bm.transform(world.inverted())
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()


def details(scene):
    mesh = bpy.data.meshes.new("Detale wykończenia")
    fixed = bpy.data.objects.new(mesh.name, mesh)
    scene.collection.objects.link(fixed)
    bm = bmesh.new()
    def finish(name, rgb):
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*rgb, 1)
        mesh.materials.append(mat)
        return len(mesh.materials)-1

    gap = finish("Fuga stolarska", (.126, .101, .078))
    trim = finish("Listwa satynowa", (.75, .70, .62))
    led = finish("Oprawa liniowa", (.95, .88, .75))

    def bar(lo, hi, slot, radius=0):
        size = Vector(hi) - Vector(lo)
        assert min(size) > 0
        center = (Vector(hi) + Vector(lo)) / 2
        verts = bmesh.ops.create_cube(bm, size=1)['verts']
        for vert in verts:
            vert.co = center + vert.co * size
        edges = {edge for vert in verts for edge in vert.link_edges}
        for edge in edges:
            for face in edge.link_faces:
                face.material_index = slot
        if radius:
            bmesh.ops.bevel(bm, geom=list(edges), offset=radius, segments=2,
                            affect='EDGES', material=slot)

    bar((26.78,3.284,1.397), (29.96,3.303,1.405), led)
    bar((30.141,3.072,1.368), (30.16,3.504,1.375), led)
    bar((30.883,7.743,1.848), (30.898,9.49,1.855), led)
    for y in (6.02,6.873):
        for height in (.641,1.25):
            bar((30.847,y,height-.006), (30.86,y+.74,height), led)
    # Case the openings outside the swing envelope on both sides.
    for x, y, width, across in [(34.054,6.293,.872,False),(35.594,7.303,.88,True),
                                (38.674,6.213,.887,False),(36.474,6.003,.88,True),
                                (31.854,4.246,.88,True)]:
        def jamb(a,b,c,d):
            lo = (x+a,y-.063,c) if across else (x-.054,y+a,c)
            hi = (x+b,y+.063,d) if across else (x+.054,y+b,d)
            bar(lo, hi, trim, .003)
        jamb(-.047,-.002,0,2.005)
        jamb(width+.002,width+.047,0,2.005)
        jamb(-.047,width+.047,2.005,2.05)
    # Low skirting at exposed plaster walls, with breaks for doors.
    for x1,y1,x2,y2 in [
        (31.22,4.304,31.806,4.319),(32.746,4.304,33.616,4.319),
        (34.096,7.248,35.535,7.263),(36.53,7.248,38.63,7.263),
        (34.094,5.51,34.109,6.24),(34.094,7.22,34.109,7.26),
        (35.396,4.3,35.411,5.94),(35.415,6.054,36.412,6.069),
        (37.42,6.054,38.53,6.069),(26.145,9.665,28.52,9.68),
        (26.739,5.88,26.754,6.94),(29.98,4.509,31.18,4.524)]:
        bar((x1,y1,.002),(x2,y2,.078),trim,.002)
    # Mixer over the existing Franke bowl. Sweep the spout through a half
    # circle with a vertical outlet and finish it with a separate aerator.
    steel = finish("Stal satynowa", (.51,.49,.44))
    def tube(profile, slot):
        rings = []
        for x,y,z,angle,r in profile:
            ring = []
            for i in range(24):
                a = i*pi/12
                ring.append(bm.verts.new((x+r*cos(a), y+r*sin(a)*cos(angle), z-r*sin(a)*sin(angle))))
            if rings:
                prev = rings[-1]
                for i in range(24):
                    f = bm.faces.new([prev[i-1],prev[i],ring[i],ring[i-1]])
                    f.material_index = slot
                    f.smooth = True
            rings.append(ring)
        bm.faces.new(rings[0][::-1]).material_index = slot
        bm.faces.new(rings[-1]).material_index = slot
    tube([(27.213,3.036,z,0,r) for z,r in [(.851,.03),(.859,.03),(.86,.023),(.969,.023),(.977,.015)]],steel)
    tube([(27.213,3.036,.976,0,.012)]+[
        (27.213,3.139-.103*cos(t),1.074+.103*sin(t),t,.012) for t in (i*pi/24 for i in range(25))]+
        [(27.213,3.242,1.023,pi,.012)],steel)
    tube([(27.213,3.242,1.018,0,.011),(27.213,3.242,1.024,0,.011)],gap)
    tube([(27.213,y,.938,pi/2,.016) for y in (3.046,3.08)],steel)
    tube([(27.213,3.074,z,0,.004) for z in (.95,1.043)],steel)
    # Bottle trap and the horizontal outlet behind the existing strainer.
    tube([(27.269,3.256,z,0,r) for z,r in [
        (.325,.042),(.332,.048),(.349,.048),(.351,.044),(.445,.044),
        (.448,.048),(.462,.048),(.466,.026),(.583,.026),(.586,.031),
        (.605,.031),(.607,.027),(.626,.027)]],trim)
    tube([(27.269,y,.406,pi/2,r) for y,r in [
        (2.99,.042),(2.998,.042),(3.001,.023),(3.182,.023),
        (3.184,.028),(3.205,.028),(3.207,.023),(3.224,.023)]],trim)

    # Flush-mounted opal lights fitted to the two nursery ceilings.
    shade = finish("Klosz opalowy", (.93,.93,.91))
    for x in (32.86,36.78):
        for slot, z, depth, r in [(trim,2.52,.08,.23), (shade,2.473,.016,.218)]:
            verts = bmesh.ops.create_cone(bm, cap_ends=True, segments=48,
                                          radius1=r, radius2=r, depth=depth)['verts']
            for v in verts:
                v.co += Vector((x,8.42,z))
                for face in v.link_faces:
                    face.material_index = slot
                    face.smooth = len(face.verts) == 4

    # Two layers on the 160 x 200 cm mattress. Round over the long edges,
    # allowing the foot and side folds to hang clear of the upholstered base.
    duvet = finish("Pikowana bawełna", (.83,.798,.735))
    throw = finish("Pled lniany", (.39,.32,.235))
    def fabric(slot, length, start, drop, lift):
        rows = []
        for j in range(65):
            row = []
            for i in range(97):
                u, v = i/48-1, j/64
                y = start+length*v+.012*sin(6*u+2*v)+.008*sin(12*u+4*v)
                x = u*(.86 if slot == duvet else .883)
                depth = max(0, abs(u)-.88)/.12
                foot = max(0, y-8.8)/.14
                t = sqrt(depth**2 + foot**2)
                # Use the same world-space folds for both layers.
                phase = (y-7.59)/1.35
                flutter = sin(37*u+6*phase)+.55*cos(21*phase-29*u)+.48*sin(53*u+8*phase)
                bulge = .012*sin(9*u+6*phase)+.006*cos(16*phase-4*u)+.005*flutter
                z = .609+bulge+lift-drop*t*t
                if slot == throw:
                    z += .009*sin(25*v+4*u)+.014*exp(-((v-.08)*21)**2)
                else:
                    z -= .008*exp(-30*sin(16*u)**2)+.007*exp(-25*sin(v*13)**2)
                    z -= .032*exp(-v*44)
                x += depth*(.012*sin(phase*26)+.005*flutter)
                y += .012*foot*sin(19*u)
                row.append(bm.verts.new((41.218+x,y,z)))
                if i and j:
                    face = bm.faces.new([rows[-1][i-1],rows[-1][i],row[i],row[i-1]])
                    face.material_index = slot
                    face.smooth = True
            rows.append(row)
        rim = rows[0]+[r[-1] for r in rows[1:-1]]+rows[-1][::-1]+[r[0] for r in rows[-2:0:-1]]
        bottom = [bm.verts.new(v.co-Vector((0,0,.017))) for v in rim]
        for i in range(len(rim)):
            bm.faces.new([rim[i],rim[i-1],bottom[i-1],bottom[i]]).material_index = slot
    fabric(duvet,1.35,7.59,.18,0)
    fabric(throw,.505,8.25,.21,.036)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    fixed.select_set(True)


def bedding(objects):
    # Some imported bedclothes have one material per side and UV seams on
    # almost every triangle. Rebuild smooth, connected fabric before decimation.
    fabrics = {
        'Pościel bawełniana': ((.82,.77,.69), {'Material~12', '[Color B06] | Material~12',
                                            'Material~12 | [Color B06]', 'Cattelan Italy Adam 6'}),
        'Len naturalny': ((.56,.49,.39), {'Cattelan Italy Adam 4', 'Cattelan Italy Adam 4 | 00 - METAL DO CABIDE',
                                         '00 - METAL DO CABIDE | Cattelan Italy Adam 4',
                                         '[Color B06] | openskp_material_2'}),
        'Poduszka karmelowa': ((.62,.35,.21), {'[Color B07] | openskp_material_2'}),
        'Prześcieradło': ((.7,.67,.61), {'[Color M00] | Material~2', 'Material~2 | [Color M00]',
                                        '[Color M00]1 | beton whc', 'beton whc | [Color M00]1'}),
    }
    slots = {}
    for name, (color, aliases) in fabrics.items():
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*color, 1)
        slots.update(dict.fromkeys(aliases, mat))
    for obj, _ in objects.values():
        mesh = obj.data
        if not mesh.materials or not all(m and m.name in slots for m in mesh.materials):
            continue
        for i, mat in enumerate(mesh.materials):
            mesh.materials[i] = slots[mat.name]
        for layer in list(mesh.uv_layers):
            mesh.uv_layers.remove(layer)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00003)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        for face in bm.faces:
            face.smooth = True
        for edge in bm.edges:
            edge.smooth = True
        bm.to_mesh(mesh)
        bm.free()
        if mesh.has_custom_normals:
            mesh.normals_split_custom_set([(0,0,0)] * len(mesh.loops))
        mesh.update()
