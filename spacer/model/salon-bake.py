"""Bake the lounge's diffuse irradiance with Cycles into two adjoining UV atlases.

Run Blender in background mode with --factory-startup -P this_file -- output.png
The proxy includes walls, openings and fixed volumes only. Furniture that can
be rearranged, doors and cupboard fronts must not cast permanent shadows.
"""
import os
from pathlib import Path
import struct
import sys
import zlib

import bpy
import numpy as np
from mathutils import Vector

output = Path(sys.argv[sys.argv.index('--') + 1])
output.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = int(os.environ.get('SALON_SAMPLES', '144'))
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 4
scene.cycles.glossy_bounces = 0
scene.cycles.use_adaptive_sampling = False
scene.cycles.sample_clamp_indirect = 4
scene.render.bake.margin = 8
scene.render.bake.margin_type = 'EXTEND'

def material(name, color):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    shader = nodes.new('ShaderNodeBsdfDiffuse')
    shader.inputs['Color'].default_value = (*color, 1)
    m.node_tree.links.new(shader.outputs[0], nodes.get('Material Output').inputs[0])
    return m

plaster = material('Plaster', (.73, .73, .72))
parquet = material('Oak', (.52, .43, .32))
wood = material('Cabinetry', (.31, .213, .13))
linen = material('Linen', (.54, .52, .48))

def block(low, high, mat=plaster, rounding=0):
    a, b = Vector(low), Vector(high)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(a+b)*.5)
    obj = bpy.context.object
    obj.scale = b-a
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if rounding:
        bevel = obj.modifiers.new('Edges', 'BEVEL')
        bevel.width = rounding
        bevel.segments = 4

# Pixel-space layouts, mirrored in salon-light.js. UVs are projected in metres.
width, height = 512, 1536
verts, faces, uvs, slots = [], [], [], []
def patch(origin, u, v, uv_origin, scale, reverse=False, slot=0):
    points = []
    for du, dv in ((0,0), (1,0), (1,1), (0,1)):
        p = Vector(origin)+Vector(u)*du+Vector(v)*dv
        points.append(len(verts))
        verts.append(p)
        uvs.append(((uv_origin[0]+du*Vector(u).length*scale)/width,
                    (uv_origin[1]+dv*Vector(v).length*scale)/height))
    faces.append(points[::-1] if reverse else points)
    slots.append(slot)

for z, start in ((0,10), (2.56,530)):
    for x, y, w, d in ((26.739,2.968,4.465,3.986), (26.139,6.954,5.065,2.726)):
        patch((x,y,z), (w,0,0), (0,d,0), (10+(x-26.139)*74,start+(y-2.968)*74),
              74, reverse=z>0, slot=0 if z else 1)

# Light does not cross the plaster. Leave real openings instead of simulating
# daylight with point lamps inside the room.
def wall(axis, plane, a, b, left, right, sill, top, start):
    for lo,hi,bottom,upper in ((a,left,0,2.56),(right,b,0,2.56),(left,right,0,sill),(left,right,top,2.56)):
        origin = (lo,plane,bottom) if axis=='y' else (plane,lo,bottom)
        span = (hi-lo,0,0) if axis=='y' else (0,hi-lo,0)
        patch(origin,span,(0,0,upper-bottom),(10+(lo-start[0])*72,start[1]+bottom*72),72)
wall('y',9.68,26.139,31.204,28.524,30.419,.25,2.12,(26.139,1050))
wall('x',26.139,6.954,9.68,7.366,9.266,.25,2.12,(2.968,1260))
wall('x',26.739,2.968,6.954,3.921,5.821,.05,2.47,(2.968,1260))

mesh = bpy.data.meshes.new('Room')
mesh.from_pydata(verts, [], faces)
mesh.materials.append(plaster)
mesh.materials.append(parquet)
uv = mesh.uv_layers.new()
for face, mat in zip(mesh.polygons,slots):
    face.material_index = mat
    for i in face.loop_indices:
        uv.data[i].uv = uvs[mesh.loops[i].vertex_index]
room = bpy.data.objects.new('Room',mesh)
scene.collection.objects.link(room)

# Reveal depth and mullions of the three windows.
for x0,x1,y0,y1,z0,z1 in (
    (28.524,30.419,9.68,9.86,.25,2.12),
    (25.959,26.139,7.366,9.266,.25,2.12),
    (26.559,26.739,3.921,5.821,.05,2.47)):
    # Avoid a coplanar overlap between the recessed frame and the receivers.
    if x1-x0>1: y0 += .005
    else: x1 -= .005
    block((x0,y0,z0-.05),(x1,y1,z0))
    block((x0,y0,z1),(x1,y1,z1+.05))
    if x1-x0>1:
        for x in (x0,(x0+x1)/2,x1):
            block((x-.04,y0+.05,z0),(x+.04,y1,z1))
    else:
        for y in (y0,(y0+y1)/2,y1):
            block((x0,y-.04,z0),(x1-.05,y+.04,z1))

block((26.139,6.87,0),(26.739,6.954,2.56))
block((26.249,6.954,2.46),(26.289,9.57,2.56))
block((26.289,9.53,2.46),(31.204,9.57,2.56))
block((31.204,5.5,0),(31.28,9.68,2.56))
block((31.204,2.968,0),(31.28,4.3,2.56))
block((26.739,2.87,0),(31.204,2.968,2.56))
block((26.739,2.968,0),(30.004,3.53,.85),wood)
block((26.739,2.968,1.404),(30.004,3.34,2.56))
block((30.028,2.968,0),(31.204,4.488,2.56),wood)
block((27.819,4.768,0),(29.219,5.468,.85),plaster)
block((30.795,5.918,.01),(31.204,9.53,.096),wood)
block((30.84,5.918,.096),(31.204,7.715,2.56))
block((30.84,7.715,.096),(31.204,9.53,.642),wood)
block((31.024,7.715,.642),(31.204,9.53,2.56),wood)
block((30.802,7.715,1.855),(31.024,9.53,1.88),wood)

# Outline and 55 mm floor clearance of the fixed sectional.
for low,high in (
    ((26.548,7.275,.055),(27.328,8.625,.43)),
    ((26.548,8.63,.055),(27.948,9.628,.43)),
    ((26.328,7.27,.055),(26.538,9.35,.635)),
    ((26.328,6.988,.055),(27.308,7.268,.53)),
    ((26.328,9.348,.055),(27.308,9.628,.53)),
    ((26.462,7.268,.34),(26.714,9.348,.83))):
    block(low,high,linen,.065)

# Include the fixed planter and the base of the floor lamp beside it.
# The separate plant by the display cabinet remains freely movable.
for x,y,bottom,top,r in ((27.053,6.578,.003,.48,.175),
                         (27.028,6.106,.003,.41,.109)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=top-bottom,
                                       location=(x,y,(top+bottom)/2))
    bpy.context.object.data.materials.append(linen)

lights = []
def fixture(kind, pos, direction, watts, tint, size, daytime=False):
    light = bpy.data.lights.new(kind,kind)
    light.energy = watts
    light.color = tint
    if kind=='AREA':
        light.shape = 'RECTANGLE'
        light.size,light.size_y = size
    elif kind=='SUN':
        light.angle = size
    else:
        light.shadow_soft_size = size
    obj = bpy.data.objects.new(kind, light)
    scene.collection.objects.link(obj)
    obj.location = pos
    obj.rotation_euler = Vector(direction).to_track_quat('-Z','Y').to_euler()
    lights.append((obj,daytime))

sky = (.74,.876,1.)
warm = (1.,.666,.382)
for pos,direction,power,dimensions in (
    ((29.47,9.925,1.185),(0,-1,0),34,(1.89,1.85)),
    ((25.87,8.316,1.185),(1,0,0),24,(1.88,1.85)),
    ((26.48,4.87,1.26),(1,0,0),24,(1.89,2.40))):
    fixture('AREA',pos,direction,power,sky,dimensions,True)
fixture('SUN',(28,11,6),(.54,-1,-.59),3.0,(1.,.89,.72),.106,True)
for x in (27.55,28.368,30.005):
    for y in (7.574,8.432):
        fixture('AREA',(x,y,2.49),(0,0,-1),2.65,warm,(.10,.10))
for h in (1.308,1.781):
    fixture('POINT',(27.725,9.56,h),(0,-1,0),1.25,(1.,.54,.22),.055)
for y in (5.822,6.498):
    fixture('POINT',(28.507,y,1.54),(0,0,-1),2.5,warm,.19)
fixture('AREA',(28.53,5.09,1.45),(0,0,-1),3.1,warm,(1.38,.1))
fixture('AREA',(28.35,3.25,1.38),(0,0,-1),4.3,warm,(3.18,.03))
fixture('AREA',(30.85,8.62,1.82),(0,0,-1),1.9,warm,(.025,1.70))
fixture('POINT',(27.03,6.1,.93),(0,0,-1),.85,warm,.15)
for x in (27.55,28.37,29.18):
    fixture('AREA',(x,4,2.455),(0,0,-1),3.2,warm,(.09,.09))

bpy.ops.object.select_all(action='DESELECT')
room.select_set(True)
bpy.context.view_layer.objects.active = room
img = bpy.data.images.new('Irradiance', width=width,height=height,float_buffer=True)
img.colorspace_settings.name = 'Non-Color'
for m in mesh.materials:
    node = m.node_tree.nodes.new('ShaderNodeTexImage')
    node.image = img
    m.node_tree.nodes.active = node

def bake(daytime):
    for obj,day in lights:
        obj.hide_render = daytime != day
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},use_clear=True,margin=8)
    data = np.empty(width*height*4,dtype=np.float32)
    img.pixels.foreach_get(data)
    rgb = data.reshape(height,width,4)[:,:,:3]
    print('Irradiance percentiles:',daytime,np.percentile(rgb,[10,20,50,70,90,95,99,100]),flush=True)
    # Both atlases have padding between islands, allowing a small low-pass
    # filter without a light leak between walls, ceiling and floor.
    for _ in range(5):
        for axis in (0,1):
            rgb = (.5*rgb+.25*(np.roll(rgb,1,axis)+np.roll(rgb,-1,axis)))
    return rgb

day, lamps = bake(True), bake(False)
# Store square-root encoded linear radiance. Use a raw PNG writer to avoid
# Blender's display transform or platform-dependent gamma metadata.
def chunk(tag, b):
    return struct.pack('>I',len(b))+tag+b+struct.pack('>I',zlib.crc32(tag+b))

atlas = np.concatenate((day,lamps),axis=1)
pixels = np.rint(255*np.sqrt(np.clip(atlas/4,0,1))).astype('uint8')
header = struct.pack('>IIBBBBB',width*2,height,8,2,0,0,0)
rows = b''.join(b'\0'+row.tobytes() for row in pixels[::-1])
output.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',header)+chunk(b'IDAT',zlib.compress(rows,9))+chunk(b'IEND',b''))
