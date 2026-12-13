"""Export the designer's Blender scene with independent, floor-level pivots."""
import base64
import json
import sys
from pathlib import Path
import bpy
from mathutils import Matrix, Vector

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / "spacer/model"))
import finishes
import heating
import joinery
import lounge
import storage
work = root / "tmp" / "model"
work.mkdir(parents=True, exist_ok=True)

# The source is made of instanced SketchUp components. Copy only this apartment.
instances = []
for instance in bpy.context.evaluated_depsgraph_get().object_instances:
    obj = instance.object
    if obj.type != "MESH" or not len(obj.data.polygons):
        continue
    matrix = instance.matrix_world.copy()
    center = matrix @ ((Vector(obj.bound_box[0]) + Vector(obj.bound_box[6])) / 2)
    if (25.8 < center.x < 44.2 and 2.45 < center.y < 10.15 and -.3 < center.z < 3.2
            or obj.name == "ROOT_MODEL" and instance.is_instance):
        instances.append((obj.original, matrix, center))

scene = bpy.data.scenes.new("Mieszkanie interaktywne")
bpy.context.window.scene = scene
objects = {}
source_names = {}
for source, matrix, center in instances:
    copy = bpy.data.objects.new(source.name, source.data)
    scene.collection.objects.link(copy)
    copy.matrix_world = matrix
    objects[copy.name] = (copy, center)
    source_names[copy] = source.name

# Give each interaction its own node. The children's original rotations (including
# doors perpendicular to the corridor) remain independent of the interaction.
def group(name, x, y, parts, **extras):
    pivot = bpy.data.objects.new(name, None)
    scene.collection.objects.link(pivot)
    pivot.matrix_world = Matrix.Translation((x, y, 0))
    assert pivot.name == name and parts, name
    for key, value in extras.items():
        pivot[key] = value
    for part in parts:
        obj, center = objects[part]
        if obj.parent or (center.x-x)**2 + (center.y-y)**2 > 1.1**2:
            raise ValueError(f"Sprawdź przypisanie {part} do {name}")
        world = obj.matrix_world.copy()
        obj.parent = pivot
        obj.matrix_parent_inverse = pivot.matrix_world.inverted()
        obj.matrix_world = world
    return pivot

def groups(*ids, instance=1):
    return [f"Group#{i}.{instance:03d}" for i in ids]

group("Stolik_kawowy", 28.005, 8.005, groups(176,177,178),
      kind="furniture", label="Stolik kawowy", footprint=[.85,.85])
group("Stol_jadalniany", 28.522, 6.168,
      groups(82,83,84,92,103,106,107,108,110,111,112,113) +
      ["Agrupar#20.002","Agrupar#4.002","Agrupar#2.002"],
      kind="furniture", label="Stół jadalniany", footprint=[.90,1.40])
group("Roslina", 30.831, 5.663, groups(*range(1213,1223)),
      kind="furniture", label="Roślina", footprint=[.45,.45])
for i, (x,y) in enumerate([(29.028,6.50),(29.028,5.86),(28.030,6.50),(28.030,5.86)],1):
    group(f"Krzeslo_{i:02d}", x, y, groups(2073,2074,2075,2077,2078,2080,instance=i),
          kind="furniture", label=f"Krzesło {i}", footprint=[.55,.54])

utility = next(name for name, (obj,p) in objects.items()
               if source_names[obj] == "Grupuj#28.001" and abs(p.x-32.297) < .01)
for i, (leaf,x,y,angle) in enumerate([
    ("Grupuj#161.003",34.07,6.30,90), ("Grupuj#9.003",36.47,7.28,-90),
    ("Grupuj#22.003",38.65,6.22,-90), ("Grupuj#28.008",37.36,6.03,90),
    (utility,31.854,4.303,90)
],1):
    handles = [name for name, (_,p) in objects.items() if name.startswith("Group#39.")
               and (p.x-x)**2 + (p.y-y)**2 < .83**2]
    assert len(handles) == 2, handles
    group(f"Drzwi_{i:02d}", x, y, [leaf,*handles], kind="door", angle=angle)

# Both faces of the coffee table use the same veneer. Project continuous
# UVs across the original SketchUp material seam.
top = objects["Group#178.001"][0]
top.data = top.data.copy()
top.data.materials.clear()
top.data.materials.append(bpy.data.materials["VENO Fornir jesionowy orzech"])
uv = top.data.uv_layers.active or top.data.uv_layers.new()
for face in top.data.polygons:
    face.material_index = 0
    for index in face.loop_indices:
        point = top.matrix_world @ top.data.vertices[top.data.loops[index].vertex_index].co
        uv.data[index].uv = (point.x - 27.58, point.y - 7.58)

lounge.refine(scene,objects)
finishes.painted_faces(objects)
finishes.bedding(objects)

# Export the painted SketchUp face instead of its Blender-specific back-face shader.
for material in bpy.data.materials:
    if not material.use_nodes:
        continue
    nodes = material.node_tree.nodes
    surface = next((n for n in nodes if n.type == "OUTPUT_MATERIAL"), None)
    front = next((n for n in nodes if n.type == "BSDF_PRINCIPLED"), None)
    if material.name.startswith("openskp_material_2 | ") or material.name in finishes.REVERSE:
        front = next((n for n in nodes if n.type == "BSDF_PRINCIPLED" and n != front), front)
    elif material.name == "openskp_material_4" and front:
        front.inputs["Base Color"].default_value = (.77, .77, .77, 1)
    if surface and front:
        material.node_tree.links.new(front.outputs[0], surface.inputs["Surface"])
    material.use_backface_culling = False

# Cabinet pivots use the front edge of the door or the middle of a drawer.
# Coordinates in Blender XY become X and -Z. A third slide component is lift travel.
def cabinet(name, label, x, y, pieces, *, angle=0, slide=(0,0), lift=0, axis="y"):
    assert pieces and bool(angle) != any(slide), name
    pivot = bpy.data.objects.new(name, None)
    scene.collection.objects.link(pivot)
    assert pivot.name == name, name
    pivot.matrix_world = Matrix.Translation((x,y,lift))
    pivot["kind"] = "cabinet"
    pivot["label"] = label
    pivot["angle"] = angle
    if axis != "y":
        pivot["axis"] = axis
    pivot["slide"] = [float(slide[0]),-float(slide[1])]
    if len(slide) == 3:
        pivot["rise"] = float(slide[2])
    for obj in pieces:
        assert not obj.parent, obj.name
        world = obj.matrix_world.copy()
        obj.parent = pivot
        obj.matrix_parent_inverse = pivot.matrix_world.inverted()
        obj.matrix_world = world
    return pivot

joinery.build(scene,objects,cabinet,source_names)
storage.build(scene,objects,cabinet)
heating.build(scene,objects)

# Batch the swivel chair (including all five pairs of wheels) under a
# single floor pivot. Roll it back just enough to clear the desk drawer.
chair = [obj for key,(obj,p) in objects.items() if key.startswith("Group")
         and 42.83 < p.x < 43.72 and 7 < p.y < 7.7 and p.z < .79]
assert len(chair) == 61, len(chair)
seat = objects["Group#64.001"][0]
seat.data = seat.data.copy()
bpy.context.view_layer.objects.active = seat
for part in chair:
    part.select_set(True)
    if part != seat:
        del objects[part.name]
bpy.ops.object.join()
seat.select_set(False)
swivel = group("Fotel_biurowy",43.249,7.384,[seat.name],kind="furniture",
               label="Fotel biurowy",footprint=[.61,.59])
swivel.location.y += .21
objects["Group#1214.001"][0].data.validate(clean_customdata=False)
bpy.context.view_layer.update()
finishes.wall_paint(objects)
models = lounge.install(scene)
# Join the fixed geometry into material batches. Keep all interactive meshes
# under their pivots, so gltfpack -kn can optimize without baking away hinges.
shell = bpy.data.objects.new("Mieszkanie", bpy.data.meshes.new("Mieszkanie"))
scene.collection.objects.link(shell)
bpy.context.view_layer.objects.active = shell
shell.select_set(True)
dynamic = []
for obj, _ in objects.values():
    obj.select_set(obj.parent is None and obj.name != "Luki_witryny")
    if obj.parent and obj.parent.get("kind") != "cabinet":
        dynamic.append(obj)
finishes.details(scene)
bpy.ops.object.join()
shell.data.validate(clean_customdata=False)
scene.objects["Luki_witryny"].parent = shell
for model in models:
    model.parent = shell
bpy.ops.export_scene.gltf(
    filepath=str(work / "source.glb"), use_active_scene=True, export_animations=False,
    export_texcoords=True, export_extras=True, export_image_format="JPEG", export_jpeg_quality=85)

# Only fixed obstacles belong to the navigation grid. The runtime checks doors
# and furniture separately, at their current positions.
for obj in dynamic:
    scene.collection.objects.unlink(obj)
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
step = .08
width, height = 227, 91
mask = bytearray(width * height)
for j in range(height):
    y = 2.70 + j * step
    for i in range(width):
        x = 25.94 + i * step
        hit, p, *_ = scene.ray_cast(dg, (x, y, 1.77), (0, 0, -1), distance=1.94)
        if not hit or p.z > .085:
            continue
        if any(scene.ray_cast(dg, (x, y, z), direction, distance=.13)[0]
               for z in (.35, 1.45) for direction in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0))):
            continue
        mask[j * width + i] = 1
(work / "navigation.json").write_text(json.dumps(dict(width=width,height=height,x=25.94,y=2.70,step=step,data=base64.b64encode(mask).decode())))
