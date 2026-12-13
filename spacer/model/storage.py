"""Storage outside the living area. Plan coordinates and dimensions are in metres."""
import bmesh
import bpy
from mathutils import Vector
from joinery import Parts, Run


def build(scene, objects, cabinet):
    def get(name):
        assert name in objects, name
        return objects[name][0]

    def bounds(obj):
        points = [obj.matrix_world @ Vector(point) for point in obj.bound_box]
        return ([min(point[i] for point in points) for i in range(3)],
                [max(point[i] for point in points) for i in range(3)])

    def remove(name):
        obj, _ = objects.pop(name)
        bpy.data.objects.remove(obj, do_unlink=True)

    def register(name, mesh):
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        center = sum((obj.matrix_world @ Vector(point) for point in obj.bound_box), Vector()) / 8
        objects[name] = (obj, center)
        return obj

    def box(name, lo, hi, material, bevel=.0008):
        assert all(hi[i] > lo[i] for i in range(3)), name
        mesh = bpy.data.meshes.new(name)
        bm = bmesh.new()
        verts = bmesh.ops.create_cube(bm, size=1)["verts"]
        size = Vector(hi) - Vector(lo)
        center = (Vector(hi) + Vector(lo)) / 2
        for vert in verts:
            vert.co = center + vert.co * size
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        if bevel:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) / 4),
                            segments=2, affect="EDGES")
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(material)
        uv = mesh.uv_layers.new(name="UVMap")
        for face in mesh.polygons:
            axis = max(range(3), key=lambda i: abs(face.normal[i]))
            axes = [i for i in range(3) if i != axis]
            for index in face.loop_indices:
                point = mesh.vertices[mesh.loops[index].vertex_index].co
                uv.data[index].uv = (point[axes[0]], point[axes[1]])
        mesh.update()
        return register(name, mesh)

    def rod(name, start, end, material, radius=.012):
        start, end = Vector(start), Vector(end)
        mesh = bpy.data.meshes.new(name)
        bm = bmesh.new()
        result = bmesh.ops.create_cone(bm, cap_ends=True, segments=32,
                                      radius1=radius, radius2=radius, depth=(end-start).length)
        rotation = (end-start).to_track_quat("Z", "Y").to_matrix()
        for vert in result["verts"]:
            vert.co = (start+end)/2 + rotation @ vert.co
        for face in bm.faces:
            face.smooth = len(face.verts) == 4
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(material)
        return register(name, mesh)

    def case(name, lo, hi, material, front, shelves=(), thickness=.018, top=True):
        x1, y1, z1 = lo
        x2, y2, z2 = hi
        t = thickness
        upper = z2-t if top else z2
        box(name+"_Dno", (x1,y1,z1), (x2,y2,z1+t), material)
        if top:
            box(name+"_Blat", (x1,y1,z2-t), (x2,y2,z2), material)
        if front in ("-Y", "+Y"):
            for suffix, a, b in (("L",x1,x1+t),("P",x2-t,x2)):
                box(name+"_Bok_"+suffix, (a,y1,z1+t), (b,y2,upper), material)
            by1, by2 = (y2-t,y2) if front == "-Y" else (y1,y1+t)
            box(name+"_Tyl", (x1+t,by1,z1+t), (x2-t,by2,upper), material)
            sy1, sy2 = (y1+.012,y2-t) if front == "-Y" else (y1+t,y2-.012)
            for i, z in enumerate(shelves, 1):
                box(f"{name}_Polka_{i:02d}", (x1+t,sy1,z-t/2), (x2-t,sy2,z+t/2), material)
        else:
            for suffix, a, b in (("L",y1,y1+t),("P",y2-t,y2)):
                box(name+"_Bok_"+suffix, (x1,a,z1+t), (x2,b,upper), material)
            bx1, bx2 = (x2-t,x2) if front == "-X" else (x1,x1+t)
            box(name+"_Tyl", (bx1,y1+t,z1+t), (bx2,y2-t,upper), material)
            sx1, sx2 = (x1+.012,x2-t) if front == "-X" else (x1+t,x2-.012)
            for i, z in enumerate(shelves, 1):
                box(f"{name}_Polka_{i:02d}", (sx1,y1+t,z-t/2), (sx2,y2-t,z+t/2), material)

    def existing_door(name, label, front, pivot, angle, extra=()):
        cabinet(name, label, *pivot, [get(front), *[get(part) for part in extra]], angle=angle)

    hall = [
        ("SzafaHol_01", "组#39.002", (31.28412,5.52836), -88),
        ("SzafaHol_02", "组#38.002", (32.19412,5.52836), 88),
        ("SzafaHol_03", "组#34.002", (32.19412,5.52836), -88),
        ("SzafaHol_04", "组#37.002", (33.10412,5.52836), 88),
        ("SzafaHol_05", "组#54.002", (33.10412,5.52836), -88),
        ("SzafaHol_06", "组#43.002", (34.01412,5.52836), 88),
    ]
    # All six 455 mm leaves are instances of the same profile. Only the
    # fifth has both the oak faces and the contrasting routed pull assigned
    # correctly. Keep each original (mirrored) transform and hinge.
    template = get("组#54.002").data
    for i, (name, front, pivot, angle) in enumerate(hall):
        segment, right = divmod(i, 2)
        if not right:
            veneer = bpy.data.materials["*77"].copy()
            veneer.name = f"Fornir hol {segment+1}"
        obj = get(front)
        mesh = obj.data = template.copy()
        uv = mesh.uv_layers["UVMap"]
        # Sample one continuous strip per pair, offsetting the next pair
        # within the same oak sheet. Preserve edge and grip UVs.
        for face in mesh.polygons:
            if mesh.materials[face.material_index].name != "*127 | *77":
                continue
            for j in face.loop_indices:
                x = (obj.matrix_world @ mesh.vertices[mesh.loops[j].vertex_index].co).x
                uv.data[j].uv.x = .10*segment + (x-hall[2*segment][2][0])/1.17
        for slot in obj.material_slots:
            if slot.material.name in {"*77", "*127 | *77"}:
                slot.material = veneer
        existing_door(name, "Szafa w holu", front, pivot, angle)

    green_material = get("Grupa#112.003").data.materials[0]
    remove("Grupa#112.003")
    for i, (x1, x2, hinge, angle) in enumerate([
        (31.28412,32.11106,31.28412,88),
        (32.11106,32.938,32.938,-88),
    ], 1):
        case(f"SzafaZielonaKorpus_{i:02d}", (x1,6.20836,.01), (x2,6.80932,2.56),
             green_material, "+Y", (.62,1.22,2.18))
        suffix = "003" if i == 1 else "004"
        pieces = [get(f"Component185.{suffix}"), get(f"Component186.{suffix}"),
                  get(f"Component143.{suffix}"), get(f"Component144.{suffix}"),
                  get(f"Component145.{suffix}")]
        cabinet(f"SzafaZielona_{i:02d}", "Zielona szafa w pokoju", hinge, 6.80932, pieces, angle=angle)
    metal = bpy.data.materials.get("Stal chromowana") or green_material
    rod("SzafaZielona_Drazek_01", (31.35,6.51,2.02), (32.04,6.51,2.02), metal)
    rod("SzafaZielona_Drazek_02", (32.18,6.51,2.02), (32.87,6.51,2.02), metal)

    for i, (front, y1, y2, hinge, angle) in enumerate([
        ("Group182.001",4.42136,4.91936,4.42136,88),
        ("Group149.001",4.92136,5.41936,4.92136,88),
        ("Group#1337.001",5.42136,5.91936,5.91936,-88),
    ], 1):
        pieces = [get(front)]
        for name, (obj, _) in objects.items():
            if name == front or not obj.data.materials:
                continue
            if not all(mat and mat.name.startswith("ARKADIA") for mat in obj.data.materials):
                continue
            lo, hi = bounds(obj)
            center = [(lo[j]+hi[j])/2 for j in range(3)]
            if center[0] < 35.084 and y1 <= center[1] < y2 and .09 < center[2] < .80:
                pieces.append(obj)
        # Keep the hinge cups with the leaf, batching their tiny fasteners.
        bpy.context.view_layer.objects.active = pieces[0]
        for piece in pieces:
            piece.select_set(True)
        for part in pieces[1:]:
            del objects[part.name]
        bpy.ops.object.join()
        pieces = pieces[:1]
        pieces[0].select_set(False)
        cabinet(f"KomodaArkadia_{i:02d}", "Komoda Arkadia", 35.06412, hinge, pieces, angle=angle)

    shelf_green = get("Component200.002").data.materials[0]
    for i, (front, inset, handles, y1, y2, angle) in enumerate([
        ("Component200.002","Component199.002",("Component155.002","Component156.002","Component157.002"),7.34673,7.76738,88),
        ("Component201.002","Component202.002",("Component152.002","Component153.002","Component154.002"),7.76943,8.19008,-88),
        ("Component203.002","Component204.002",("Component#108.001","Component#109.001","Component151.002"),8.19214,8.61279,88),
        ("Component205.002","Component206.002",("Component146.002","Component147.002","Component148.002"),8.61484,9.03549,-88),
    ], 1):
        box(f"SzafkiDzieciece_Polka_{i:02d}", (34.125,y1+.025,2.15),
            (34.405,y2-.025,2.168), shelf_green)
        hinge = y1 if angle > 0 else y2
        pieces = [get(front),get(inset),*[get(handle) for handle in handles]]
        cabinet(f"SzafkiDzieciece_{i:02d}", "Szafki nad biurkiem w dziecięcym",
                34.08663, hinge, pieces, angle=angle)
    cabinet("WitrynkaDziecieca_01", "Witrynka w dziecięcym", 34.0927, 7.34733,
            [get("Component210.002"),get("Component211.002")], angle=-90, lift=1.804, axis="z")

    child_material = get("Grupuj#8.002").data.materials[0]
    remove("Grupuj#8.002")
    case("SzafaDzieciecaKorpus", (34.58412,7.34336,.01), (35.18412,9.08036,2.56),
         child_material, "+X", (.60,1.18,2.18))
    for i, y in enumerate((7.78152,8.21768,8.65384), 1):
        box(f"SzafaDziecieca_Dzielnik_{i:02d}", (34.61,y-.009,.03),
            (35.17,y+.009,2.53), child_material)
    for i, (front, y1, y2, angle) in enumerate([
        ("组#48.003",7.34536,7.78152,-88),
        ("组#49.003",7.78152,8.21768,88),
        ("组#45.003",8.21768,8.65384,-88),
        ("组#46.003",8.65384,9.09,88),
    ], 1):
        hinge = y1 if angle < 0 else y2
        existing_door(f"SzafaDziecieca_{i:02d}", "Szafa w dziecięcym", front,
                      (35.1903,hinge), angle)

    for i, (front, y1, y2, angle) in enumerate([
        ("组#46.004",7.71133,8.16507,-88),
        ("组#45.004",8.16507,8.61881,88),
        ("组#49.004",8.61881,9.07255,-88),
        ("组#48.004",9.07255,9.52629,88),
    ], 1):
        hinge = y1 if angle < 0 else y2
        existing_door(f"SzafaSypialnia_{i:02d}", "Szafa w sypialni", front,
                      (39.28999,hinge), angle)

    remove("组#20.003")
    remove("组#20.004")
    existing_door("SzafaGabinet_01", "Szafa w gabinecie", "组#7.002",
                  (42.69412,9.08036), -88)
    existing_door("SzafaGabinet_02", "Szafa w gabinecie", "组#33.002",
                  (43.85912,9.08036), 88)
    wardrobe_wood = get("组#47.002").data.materials[0]
    rod("SzafaGabinet_Drazek_01", (42.77,9.39,1.93), (43.25,9.39,1.93), metal)
    rod("SzafaGabinet_Drazek_02", (43.31,9.39,1.93), (43.79,9.39,1.93), metal)
    for i, z in enumerate((1.25,1.62), 1):
        box(f"SzafaGabinet_Polka_{i:02d}", (42.742,9.12,z),
            (43.26,9.65,z+.018), wardrobe_wood)

    office_material = get("Grupo#16.002").data.materials[0]
    remove("Grupo#16.002")
    case("SzafkiBiuroKorpus", (42.69412,6.77536,1.823), (43.85912,7.05518,2.56),
         office_material, "+Y", (2.18,))
    existing_door("SzafkiBiuro_01", "Szafki nad monitorem", "Componente#334.003",
                  (42.69412,7.05518), 88)
    existing_door("SzafkiBiuro_02", "Szafki nad monitorem", "Componente#334.004",
                  (43.85912,7.05518), -88)

    # The desktop and its upstand share one mesh. Only the recessed
    # finger-pull below the desktop is the drawer front.
    drawer_mat = bpy.data.materials["Korpus satynowy"]
    drawer = [get("Grupa#97.002"),
              box("Biurko_Dno", (42.718,6.852,.664), (43.835,7.304,.676), drawer_mat),
              box("Biurko_Tyl", (42.718,6.838,.664), (43.835,6.852,.751), drawer_mat)]
    for i, x in enumerate((42.718,43.821)):
        drawer.append(box(f"Biurko_Bok_{i}",(x,6.852,.676),(x+.014,7.304,.751), drawer_mat))
    cabinet("SzufladaBiurka_01", "Szuflada biurka", 43.277, 7.304, drawer, slide=(0,.37))

    # Preserve the towel recess on the left. The drawer under the basin
    # needs a low tray with a U-shaped cutout around the waste pipe.
    oak = get("Grupuj#79.002").data.materials[0]
    remove("Grupuj#79.002")
    box("Wieszak_Recznik", (36.294,4.708,.475), (36.712,4.741,.588), oak)
    box("Wneka_Recznik", (36.294,4.28,.475), (36.712,4.708,.492), oak)
    case("Umywalka", (36.712,4.28,.213), (37.534,4.719,.588),oak,"+Y",top=False)
    drawer = [box("Umywalka_Front", (36.714,4.721,.215), (37.532,4.741,.593), oak,.0015),
              box("Umywalka_Dno", (36.739,4.624,.243), (37.507,4.721,.255),drawer_mat)]
    for i,(l,r) in enumerate(((36.739,37.027),(37.20,37.507))):
        drawer.append(box(f"Umywalka_Dno_{i}",(l,4.329,.243),(r,4.624,.255),drawer_mat))
        drawer.append(box(f"Umywalka_Tyl_{i}",(l,4.329,.255),(r,4.341,.405),drawer_mat))
        for j,x in enumerate((l,r-.012)):
            end = 4.721 if i == j else 4.624
            drawer.append(box(f"Umywalka_Bok_{i}_{j}",(x,4.341,.255),(x+.012,end,.405),drawer_mat))
    drawer.append(box("Umywalka_Wyciecie",(37.027,4.624,.255),(37.20,4.636,.405),drawer_mat))
    rod("Odplyw", (37.113,4.544,.337), (37.113,4.544,.48),metal,.024)
    rod("Syfon", (37.113,4.544,.357), (37.113,4.29,.357),metal,.026)
    cabinet("SzafkaUmywalkowa_01","Szuflada pod umywalką",37.123,4.741,drawer,slide=(0,.32))

    # Full height oak unit by the basin. Leave the picture in the hall
    # and the tiled shower wall, mixer and niches on the far side intact.
    remove("Grupuj#7.002")
    box("Slupek_Cokol",(35.905,4.274,.002),(36.294,4.914,.09),oak)
    case("Slupek", (35.905,4.274,.09), (36.294,4.937,2.56),oak,"+Y",
         (.49,.89,1.29,1.69,2.09))
    front = box("Slupek_Front",(35.907,4.939,.092),(36.292,4.958,2.558),oak,.0015)
    cabinet("SlupekLazienka_01","Słupek łazienkowy",36.291,4.958,[front],angle=-85)

    # The WC fronts face east. Keep the tiled concealed cistern and the
    # flush plate fixed below them, with no overlapping face at the seam.
    tile = get("Grupuj#1.002").data.materials[0]
    pale = get("Grupuj#33.003").data.materials[0]
    remove("Grupuj#1.002")
    remove("Grupuj#33.003")
    box("Obudowa_WC",(35.514,4.958,.001),(35.764,5.953,1.07),tile)
    case("Nad_WC",(35.514,4.958,1.07),(35.742,5.953,2.56),pale,"+X",(1.43,1.805,2.18))
    for j,(a,b) in enumerate(((4.958,5.008),(5.903,5.953))):
        box(f"Nad_WC_Listwa_{j}",(35.742,a,1.07),(35.764,b,2.56),pale)
    existing_door("ZabudowaWC_01","Szafka nad WC","Grupa#35.002",(35.764,5.008),-88)
    existing_door("ZabudowaWC_02","Szafka nad WC","Grupa#38.002",(35.764,5.903),88)

    # Two internal drawer blocks already have runners in the imported
    # wardrobes. Recess each tray behind the paired outer leaves.
    for name, source, face, normal, l, r, bottom, top, behind in [
        ("SzufladaHol", "组#9.003", 5623, (0,-1), 32245,33053,963,1103,"SzafaHol_03 SzafaHol_04"),
        ("SzufladaSypialnia", "组#9.004", 39219, (1,0), 7761,8570,914,1047,"SzafaSypialnia_01 SzafaSypialnia_02")
    ]:
        remove(source)
        run = Run(None,face,normal,495)
        tray = Parts()
        run.panel(tray,l,r,0,16,bottom,top-6,"[Color M06]",1.3)
        run.panel(tray,l+4,r-4,16,477,bottom+4,bottom+16)
        run.panel(tray,l+4,r-4,465,477,bottom+16,top-21)
        for u in (l+4,r-16):
            run.panel(tray,u,u+12,16,465,bottom+16,top-21)
        run.panel(tray,l+316,r-316,-14,0,top-44,top-36,"Uchwyt szczotkowany",1)
        x,y,_ = run.point((l+r)/2,0,0)
        obj = tray.add(scene,objects,"Panel_"+name)
        pivot = cabinet(name,"Szuflada w szafie",x*.001,y*.001,[obj],
                        slide=(normal[0]*.39,normal[1]*.39))
        pivot["behind"] = behind
