"""Living area millwork. All dimensions below are in millimetres, in plan coordinates."""
from math import acos, cos, sin
import bpy
import bmesh
from mathutils import Matrix, Vector

OAK = '*1'
CREAM = '*6'
INTERIOR = 'Korpus satynowy'
PULL = 'Uchwyt szczotkowany'
LINER = 'Dno szuflady'
HINGE = 'Okucia niklowane'
GLASS = 'Szkło witryny'
FRIDGE_WHITE = 'Wnętrze lodówki'
FRIDGE_SEAL = 'Uszczelka lodówki'
FRIDGE_GLASS = 'Szkło lodówki'
FRIDGE_DRAWER = 'Szuflada lodówki'
FRIDGE_TRIM = 'Stal lodówki'
FRIDGE_LIGHT = 'Światło lodówki'


class Parts:
    """One mesh per moving assembly. Project grain in metres, continuously across doors."""
    def __init__(self):
        self.bm = bmesh.new()
        self.slots = []

    def slot(self, name):
        if name not in self.slots:
            self.slots.append(name)
        return self.slots.index(name)

    def bar(self, lo, hi, mat, radius=0):
        slot = self.slot(mat)
        extent = (Vector(hi)-Vector(lo)) * .001
        assert min(extent) > 0, (lo, hi)
        center = (Vector(lo)+Vector(hi)) * .0005
        vertices = bmesh.ops.create_cube(self.bm, size=1)['verts']
        for v in vertices:
            v.co = center + v.co*extent
            for f in v.link_faces:
                f.material_index = slot
        if radius:
            edges = {e for v in vertices for e in v.link_edges}
            bmesh.ops.bevel(self.bm, geom=list(edges), offset=radius*.001,
                            segments=3, affect='EDGES', material=slot)

    def band(self, x, depth, outer, inner, mat):
        """Extrude a curved strip in YZ, keeping the frame, reveal and glass concentric."""
        prev = None
        closed = outer[0] == outer[-1]
        for a,b in zip(outer, inner):
            row = [self.bm.verts.new(Vector((u,y,z))*.001)
                   for u,(y,z) in [(x,a),(x,b),(x+depth,b),(x+depth,a)]]
            if prev:
                for i in range(4):
                    face = self.bm.faces.new((prev[i-1],prev[i],row[i],row[i-1]))
                    face.material_index = self.slot(mat)
                    face.smooth = i in (0,2)
            elif not closed:
                self.bm.faces.new(row).material_index = self.slot(mat)
            prev = row
        if not closed:
            self.bm.faces.new(prev[::-1]).material_index = self.slot(mat)

    def add(self, scene, objects, name):
        mesh = bpy.data.meshes.new(name)
        for key in self.slots:
            mesh.materials.append(bpy.data.materials[key])
        self.bm.normal_update()
        self.bm.to_mesh(mesh)
        self.bm.free()
        mesh.update()
        uv = mesh.uv_layers.new(name='UVMap')
        for face in mesh.polygons:
            axis = max(range(3),key=lambda i:abs(face.normal[i]))
            for i in face.loop_indices:
                x,y,z = mesh.vertices[mesh.loops[i].vertex_index].co
                u,v = ((y,z),(x,z),(x,y))[axis]
                uv.data[i].uv = ((30.048-u)/1.31,v/2.56)
        obj = bpy.data.objects.new(name,mesh)
        scene.collection.objects.link(obj)
        objects[obj.name] = (obj,(Vector(obj.bound_box[0])+Vector(obj.bound_box[6]))/2)
        return obj


class Run:
    """Coordinates along the fronts and into the carcass, measured from its outer face."""
    def __init__(self, build, face, normal, width, material=OAK):
        self.build = build
        self.face = face
        self.normal = normal
        self.depth = width
        self.mat = material

    def point(self, u, v, h):
        dx,dy = self.normal
        return (self.face-dx*v,u,h) if dx else (u,self.face-dy*v,h)

    def panel(self, part, l, r, a, b, low, high, mat=INTERIOR, radius=0):
        p,q = self.point(l,a,low),self.point(r,b,high)
        part.bar([min(i,j) for i,j in zip(p,q)], [max(i,j) for i,j in zip(p,q)],mat,radius)

    def case(self, l, r, low, high, shelves=(), top=True):
        carcass = self.build.fixed
        for i in (l,r-16):
            self.panel(carcass,i,i+16,20,self.depth,low,high,self.mat)
        self.panel(carcass,l+16,r-16,self.depth-10,self.depth,low,high)
        self.panel(carcass,l+16,r-16,20,self.depth-10,low,low+16)
        if top:
            self.panel(carcass,l+16,r-16,20,self.depth-10,high-16,high)
        for h in shelves:
            self.panel(carcass,l+16,r-16,29,self.depth-10,h-9,h+9)

    def front(self, name, label, l, r, low, high, *, right=False, drawer=False):
        part = Parts()
        self.panel(part,l+1.6,r-1.6,0,18,low+1.8,high-1.8,self.mat,1.35)
        dx,dy = self.normal
        if drawer:
            # Drawer box with raised rim and a recessed warm grey base.
            back = self.depth-35
            self.panel(part,l+26,r-26,18,back,low+23,low+34,LINER)
            for u in (l+22,r-34):
                self.panel(part,u,u+12,18,back,low+21,high-31)
            self.panel(part,l+34,r-34,back-12,back,low+34,high-31)
            slide = (.001*(back-55)*dx,.001*(back-55)*dy)
            angle = 0
            hinge = (r+l)/2
        else:
            slide = (0,0)
            hinge = r-3 if right else l+3
            angle = (dy-dx)*(-1 if right else 1)*88
            # Flush hinge cups on the leaf and the short arms on the side
            # panel. Leave the space between them free for the swing.
            for h in (low+94,high-94):
                e = r-16 if right else l+16
                u = e-6 if right else e+6
                self.panel(self.build.fixed,u-6,u+6,25,79,h-7,h+7,HINGE,1)
                self.panel(part,u-11,u+11,18,23,h-20,h+20,HINGE,1.7)
        x,y,_ = self.point(hinge,1,0)
        self.build.moving(name,label,x,y,part,angle,slide)


class Joinery:
    def __init__(self,scene,objects,cabinet):
        self.scene, self.objects, self.cabinet = scene,objects,cabinet
        self.fixed = Parts()
        self.reveal = Parts()

    def moving(self,name,label,x,y,part,angle,slide=(0,0)):
        obj = part.add(self.scene,self.objects,'Panel_'+name)
        self.cabinet(name,label,x*.001,y*.001,[obj],angle=angle,slide=slide)

    def kitchen(self):
        upper = Run(self,3368,(0,1),394,CREAM)
        for i in range(8):
            x = 26769 + 400*i
            upper.case(x,x+400,1404,2558,[1692,1980,2268])
            upper.front('KuchniaGora_%02d'%(i+1),'Szafka wisząca',x,x+400,1404,2558,right=i%2)
        self.fixed.bar((26739,2969,1404),(26769,3368,2560),CREAM,1)
        self.fixed.bar((29969,2969,1404),(30004,3368,2560),CREAM,1)
        lower = Run(self,3568,(0,1),594)
        self.fixed.bar((26739,2969,1),(30004,3528,70),OAK)
        for x1,x2 in [(26739,26769),(29969,30004)]:
            self.fixed.bar((x1,2969,70),(x2,3568,820),OAK,1)
        for i,(l,r) in enumerate([(26769,27069),(27069,27669),(27669,28269),
                                   (28269,28569),(29369,29969)]):
            lower.case(l,r,70,820,() if i==1 else (435,),top=False)
            lower.front('KuchniaDol_%02d'%(i+1),'Szafka pod zlewem' if i==1 else 'Szafka dolna',
                        l,r,70,820,right=i in (1,3,4))
        lower.case(28569,29369,70,820,top=False)
        for i,(lo,hi) in enumerate([(70,470),(470,670),(670,820)]):
            lower.front('KuchniaSzuflada_%02d'%(i+1),'Szuflada pod płytą',28569,29369,lo,hi,drawer=True)
        tall = Run(self,30004,(-1,0),645)
        self.fixed.bar((30044,2970,1),(30649,4488,70),OAK)
        self.thermomix(tall)
        tall.case(3598,3888,70,2559,(523,995,1465,1955,2260))
        tall.front('Slup_Waski','Wąska szafka',3598,3888,70,2559)
        self.fridge(tall)

        island = Run(self,4768,(0,-1),669)
        self.fixed.bar((27819,4768,0),(27849,5468,820),'*28',1.5)
        self.fixed.bar((29189,4768,0),(29219,5468,820),'*28',1.5)
        self.fixed.bar((27849,5437,0),(29189,5468,820),'*28')
        self.fixed.bar((27849,4799,0),(29189,5437,70),OAK)
        for i,(l,r) in enumerate([(27849,28287),(28887,29189)]):
            island.case(l,r,70,820,[450])
            island.front('Wyspa_%02d'%(i+1),'Szafka w wyspie',l,r,70,820,right=i==1)
        island.case(28287,28887,70,218)
        island.front('Wyspa_Szuflada','Szuflada pod piekarnikiem',28287,28887,70,218,drawer=True)

    def thermomix(self, tall):
        # The source shows the 21-piece appliance already on the counter.
        # Keep its orientation and replace the loose slab with a captive tray.
        old, _ = self.objects.pop('Grupa#50.002')
        bpy.data.objects.remove(old, do_unlink=True)
        appliance = [obj for obj,p in self.objects.values()
                     if 29.5 < p.x < 29.99 and 3.0 < p.y < 3.56 and .85 < p.z < 1.38]
        assert len(appliance) == 21, [obj.name for obj in appliance]
        # Batch matching materials together, preserving the bowl, display
        # and feet in the same rigid coordinate system as the housing.
        robot = Parts().add(self.scene,self.objects,'Robot_Thermomix')
        bpy.ops.object.select_all(action='DESELECT')
        bpy.context.view_layer.objects.active = robot
        robot.select_set(True)
        for obj in appliance:
            del self.objects[obj.name]
            obj.select_set(True)
        bpy.ops.object.join()
        robot.select_set(False)
        robot.data.transform(Matrix.Translation((.58, .021, .0105)))
        self.objects[robot.name] = (robot,Vector((30.33,3.288,1.058)))

        # Return the worktop into the recess and line the cavity in cream.
        # The oak door swings 90 deg onto the stone backsplash, leaving the
        # entire upper corner above z=1375 free for a shelved storage cupboard.
        case = self.fixed
        case.bar((30004,2970,70),(30649,3598,820),OAK)
        case.bar((30004,2970,820),(30649,3598,850),'*28')
        case.bar((30004,3568,850),(30649,3598,1375),OAK)
        case.bar((30025,2988,850),(30630,3006,1375),CREAM)
        case.bar((30630,2988,850),(30649,3568,1375),CREAM)
        case.bar((30022,2988,1375),(30649,3582,1383),CREAM)
        case.bar((30022,2988,1383),(30649,3582,1391),INTERIOR)
        # Upper corner storage cupboard above the Thermomix recess.
        case.bar((30004,2970,1375),(30649,2988,2559),OAK)
        case.bar((30024,3582,1375),(30649,3598,2559),OAK)
        case.bar((30639,2988,1391),(30649,3582,2543),INTERIOR)
        case.bar((30024,2988,2543),(30649,3582,2559),INTERIOR)
        case.bar((30004,2988,1375),(30022,3368,2559),OAK,1.2)
        for h in (1675, 1970, 2265):
            case.bar((30033,2988,h-9),(30639,3582,h+9),INTERIOR)
        tall.front('Thermomix_Gora','Szafka nad Thermomixem',3368,3598,1375,2559,right=True)

        # Side-hinged oak leaf flush with the tall cabinetry. Opening +90 deg
        # around (30.004, 2.990) folds it flat along the stone backsplash,
        # clearing the upper LED strip, induction hob and pull-out tray.
        case.bar((30022,2988,1368),(30034,3568,1375),OAK)
        leaf = Parts()
        leaf.bar((30004,2990,853),(30022,3566,1374),OAK,1.35)
        for h in (944, 1281):
            case.bar((30028,3000,h-7),(30079,3012,h+7),HINGE,1)
            leaf.bar((30022,3000,h-20),(30027,3020,h+20),HINGE,1.7)
        front = self.cabinet('Thermomix_Front','Szafka na Thermomix',30.004,2.990,
                             [leaf.add(self.scene,self.objects,'Panel_Thermomix')], angle=90)
        front['duration'] = .90

        tray, guides = Parts(), Parts()
        tray.bar((30057,3021,866),(30618,3555,886),CREAM,3)
        tray.bar((30057,3021,853),(30071,3555,866),CREAM,2)
        tray.bar((30054,3208,857),(30057,3368,865),PULL,1)
        # Nested steel runners. The intermediate channels move at half
        # speed, retaining overlap with both members at full extension.
        for y in (3053,3523):
            case.bar((30074,y-14,850),(30620,y+14,855),HINGE,1)
            guides.bar((30074,y-11,855),(30614,y+11,861),HINGE,1)
            tray.bar((30074,y-8,861),(30613,y+8,866),HINGE,1)
        rails = guides.add(self.scene,self.objects,'Prowadnice_Thermomix')
        rails['travelRatio'] = .5
        base = tray.add(self.scene,self.objects,'Taca_Thermomix')
        slide = self.cabinet('Thermomix_Taca','Thermomix',30.057,3.288,
                             [base, rails, robot], slide=(-.58,0))
        slide['behind'] = front.name
        slide['linked'] = True
        slide['duration'] = 1.18

    def fridge(self, tall):
        """Built-in 60 cm fridge-freezer with over-fridge storage cupboard."""
        case = self.fixed
        # Plinth ventilation grille below the built-in refrigerator.
        case.bar((30041,3948,14),(30045,4428,56),LINER)
        for z in (20, 29, 38, 47):
            case.bar((30039,3954,z),(30043,4422,z+3),FRIDGE_TRIM,.5)

        # Outer oak carcass housing the freezer (70..900) and fridge (900..2160).
        for y in (3888, 4472):
            tall.panel(case,y,y+16,20,645,70,2160,OAK)
        tall.panel(case,3904,4472,20,645,70,86,INTERIOR)
        tall.panel(case,3904,4472,20,645,2148,2160,INTERIOR)
        tall.panel(case,3904,4472,631,645,86,2148,INTERIOR)
        tall.panel(case,3904,4472,28,625,886,904,FRIDGE_WHITE)

        def liner(lo, hi, wall=28):
            for y1, y2 in ((3904, 3904+wall), (4472-wall, 4472)):
                case.bar((30032,y1,lo),(30625,y2,hi),FRIDGE_WHITE)
            case.bar((30032,3904+wall,lo),(30625,4472-wall,lo+wall),FRIDGE_WHITE)
            case.bar((30032,3904+wall,hi-wall),(30625,4472-wall,hi),FRIDGE_WHITE)
            case.bar((30605,3904+wall,lo+wall),(30625,4472-wall,hi-wall),FRIDGE_WHITE)

        # Freezer cavity and three frosted-front drawers.
        liner(86, 886)
        for lo, hi in ((122, 350), (364, 592), (606, 834)):
            case.bar((30088,3944,lo),(30590,4432,lo+8),FRIDGE_WHITE)
            for y in (3944, 4424):
                case.bar((30088,y,lo+8),(30590,y+8,hi-14),FRIDGE_WHITE)
            case.bar((30582,3952,lo+8),(30590,4424,hi-14),FRIDGE_WHITE)
            case.bar((30078,3944,lo+3),(30088,4432,hi-3),FRIDGE_DRAWER,1.5)
            case.bar((30074,4068,hi-20),(30090,4308,hi-5),FRIDGE_TRIM,1)

        # Refrigerator cavity, airflow column, cool LED strips, crispers and glass shelves.
        liner(904, 2148)
        # Top control panel and cool-white indicator bar.
        case.bar((30030,4070,2124),(30034,4306,2142),LINER,.8)
        case.bar((30029,4155,2130),(30031,4221,2136),FRIDGE_LIGHT)
        # Rear brushed airflow duct with horizontal vents.
        case.bar((30594,4120,1320),(30605,4256,2090),FRIDGE_TRIM,1)
        for z in (1410, 1610, 1810, 2010):
            case.bar((30592,4144,z),(30596,4232,z+10),LINER)
        # Interior cool-white LED bars (ceiling + twin side columns).
        case.bar((30135,4020,2113),(30165,4356,2120),FRIDGE_LIGHT)
        for y1, y2 in ((3932, 3937), (4439, 4444)):
            case.bar((30130,y1,1340),(30142,y2,2050),FRIDGE_LIGHT)
        # Two FreshZone crisper drawers at the bottom of the refrigerator.
        for lo, hi in ((942, 1134), (1146, 1296)):
            case.bar((30184,3942,lo),(30596,4434,lo+8),FRIDGE_WHITE)
            for y in (3942, 4426):
                case.bar((30184,y,lo+8),(30596,y+8,hi-10),FRIDGE_WHITE)
            case.bar((30588,3950,lo+8),(30596,4426,hi-10),FRIDGE_WHITE)
            case.bar((30174,3942,lo+3),(30184,4434,hi-3),FRIDGE_DRAWER,1.5)
            case.bar((30170,4065,hi-19),(30186,4311,hi-5),FRIDGE_TRIM,1)
        # Four tempered glass shelves with brushed front trim and side ledges.
        for z in (1312, 1514, 1716, 1918):
            case.bar((30186,3938,z-3),(30592,4438,z+3),FRIDGE_GLASS)
            case.bar((30176,3936,z-5),(30188,4440,z+6),FRIDGE_TRIM,1)
            case.bar((30592,3938,z-3),(30602,4438,z+9),FRIDGE_WHITE)
            for y1, y2 in ((3932, 3942), (4434, 4444)):
                case.bar((30195,y1,z-9),(30585,y2,z-3),FRIDGE_WHITE)

        def door(name, label, lo, hi, balconies=()):
            part = Parts()
            tall.panel(part,3888+1.6,4488-1.6,0,18,lo+1.8,hi-1.8,OAK,1.35)
            # Inner insulated door shell and magnetic gasket sized to clear the
            # cavity walls (3932..4444) throughout the full -88 deg swing.
            part.bar((30022,3944,lo+24),(30056,4438,hi-24),FRIDGE_WHITE,2)
            for y1, y2 in ((3944, 3958), (4424, 4438)):
                part.bar((30056,y1,lo+24),(30068,y2,hi-24),FRIDGE_SEAL)
            for z1, z2 in ((lo+24, lo+38), (hi-38, hi-24)):
                part.bar((30056,3958,z1),(30068,4424,z2),FRIDGE_SEAL)
            for z, height in balconies:
                part.bar((30056,3966,z),(30150,4424,z+9),FRIDGE_WHITE,1)
                for y in (3966, 4416):
                    part.bar((30056,y,z+9),(30150,y+8,z+height),FRIDGE_WHITE)
                part.bar((30142,3974,z+9),(30150,4416,z+height-8),FRIDGE_DRAWER,1)
                part.bar((30140,3966,z+height-8),(30152,4424,z+height),FRIDGE_TRIM,1)
            for h in (lo+94, hi-94):
                tall.panel(case,4460,4472,25,79,h-7,h+7,HINGE,1)
                tall.panel(part,4455,4477,18,23,h-20,h+20,HINGE,1.7)
            x, y, _ = tall.point(4485, 1, 0)
            self.moving(name,label,x,y,part,-88)

        door('Slup_01','Zamrażarka',70,900)
        door('Slup_02','Lodówka',900,2160,[(990,86),(1285,62),(1560,62),(1835,62)])
        tall.case(3888,4488,2160,2559,[2360])
        tall.front('Slup_03','Szafka nad lodówką',3888,4488,2160,2559,right=True)

    def living(self):
        # The original TV unit was closed by a solid face behind four drawer fronts.
        unit = Run(self,30802,(-1,0),370)
        for j in range(2):
            l = 7718+j*900
            unit.case(l,l+900,96,641,top=False)
            for i,(bottom,top) in enumerate([(102,372),(372,641)]):
                unit.front('RTV_%02d'%(j*2+i+1),'Szuflada RTV',l,l+900,bottom,top,drawer=True)
        self.fixed.bar((31024,7718,642),(31041,9518,1855),OAK)
        self.fixed.bar((31174,7718,1855),(31191,9518,2418),OAK)
        self.fixed.bar((30802,7690,96),(31175,7718,2418),OAK)
        self.fixed.bar((30802,9518,96),(31175,9529,2418),OAK)
        self.fixed.bar((30802,7718,2391),(31174,9518,2418),OAK)
        # Two shallow elliptical arches. The fixed reveal and each glass leaf
        # are made from the same analytic curve with a 3 mm running clearance.
        self.fixed.bar((30802,5930,96),(31174,5946,2418),CREAM)
        self.fixed.bar((30802,5946,96),(31174,7690,109),CREAM)
        self.fixed.bar((31174,5946,109),(31194,7690,2418),CREAM)
        for j,(a,b) in enumerate([(5946,6818),(6846,7690)]):
            mid = (a+b)/2
            for side in (-1,1):
                def edge(inset, gap=0):
                    radius = (b-a)/2 - inset
                    step = acos(gap/radius)/48
                    return [(mid+side*radius*cos(i*step),
                             1917+(400-inset)*sin(i*step)) for i in range(49)]
                outline = edge(0)
                self.reveal.band(30802,372,[(y,2418) for y,z in outline],outline,CREAM)
                leaf = Parts()
                outer,inner = edge(3,2),edge(17,17)
                for path,height in ((outer,111),(inner,125)):
                    path.insert(0,(path[0][0],height))
                    path.extend([(path[-1][0],height),path[0]])
                leaf.band(30799,16,outer,inner,'*72')
                # A single pane avoids two superimposed layers of reflected light.
                pane = [leaf.bm.verts.new(Vector((30807,y,z))*.001) for y,z in inner[:-1]]
                leaf.bm.faces.new(pane).material_index = leaf.slot(GLASS)
                u = mid+side*10
                leaf.bar((30770,u-4,1025),(30779,u+4,1220),PULL,1.5)
                for z in [1040,1196]:
                    leaf.bar((30779,u-4,z),(30799,u+4,z+8),PULL,1)
                self.moving('Witryna_%02d'%(2*j+(1 if side<0 else 2)),
                            'Witryna',30800,outer[0][0],leaf,-side*88)

def build(scene, objects, cabinet, source_names):
    for name,color in [(INTERIOR,(.69,.61,.49)),(PULL,(.49,.31,.16)),
                       (LINER,(.28,.235,.18)),(HINGE,(.38,.36,.33)),
                       (FRIDGE_WHITE,(.92,.94,.96)),(FRIDGE_SEAL,(.76,.78,.80)),
                       (FRIDGE_TRIM,(.84,.86,.89)),(FRIDGE_LIGHT,(.92,.96,1.0))]:
        bpy.data.materials.new(name).diffuse_color = (*color,1)
    for name in (GLASS, FRIDGE_GLASS, FRIDGE_DRAWER):
        mat = bpy.data.materials['Glass_Basic_01'].copy()
        mat.name = name
    # Match the source components alone. Blender suffixes copied instances.
    replaced = {'Grupuj#10','Grupa#48','Grupa#46.001','Grupa#47','Grupuj#14.001','Group#370','Group#368','Group#369',
                'Group#377','Grupa#36','Grupa#8','Grupa#106','Grupa#129','Grupa#62','Grupa#126.001','Grupa#85'}
    for key,(obj,center) in list(objects.items()):
        if source_names.get(obj) not in replaced or center.x > 31.23:
            continue
        del objects[key]
        bpy.data.objects.remove(obj,do_unlink=True)
    job = Joinery(scene,objects,cabinet)
    job.kitchen()
    job.fixed.add(scene,objects,'Korpusy kuchni')
    job.fixed = Parts()
    job.living()
    job.fixed.add(scene,objects,'Zabudowa_RTV')
    job.reveal.add(scene,objects,'Luki_witryny')
    # Initially identical oak and lacquer, independently editable in the walk.
    surfaces = {}
    for source, label in [(OAK,'RTV Dab'), (CREAM,'RTV Witryna')]:
        mat = bpy.data.materials[source].copy()
        mat.name = label
        surfaces[source] = mat
    for key, (obj, _) in objects.items():
        if key.startswith(('Zabudowa_RTV', 'Panel_RTV_', 'Luki_witryny')):
            for slot in obj.material_slots:
                if slot.material.name in surfaces:
                    slot.material = surfaces[slot.material.name]
