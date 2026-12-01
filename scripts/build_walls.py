import bpy,math
from mathutils import Quaternion
scene=bpy.context.scene
S=scene['pdf_points_per_meter'];H=2.70
col=bpy.data.collections.new('05_SCIANY_3D');scene.collection.children.link(col)
mat=bpy.data.materials.new('Sciany | jasny tynk');mat.diffuse_color=(.8,.78,.72,1);mat.use_nodes=True
node=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED');node.inputs['Base Color'].default_value=(.8,.78,.72,1)
def box(name,x1,y1,x2,y2,z0=0,z1=H):
 if z1<=z0:return
 x1,x2=sorted([(x1-135)/S,(x2-135)/S]);y1,y2=sorted([(409-y1)/S,(409-y2)/S])
 vs=[(x,y,z) for z in (z0,z1) for y in (y1,y2) for x in (x1,x2)]
 fs=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update();o=bpy.data.objects.new(name,m);col.objects.link(o);o.data.materials.append(mat)
 o['wysokosc_sciany_m']=H;o['wysokosc_status']='zalozenie do potwierdzenia'
 return o
def wall(name,a,b,t,openings=[]):
 # Horizontal or vertical wall, openings measured in PDF coordinates along its axis.
 horizontal=abs(a[1]-b[1])<.01
 start,end=sorted([a[0],b[0]] if horizontal else [a[1],b[1]])
 fixed=a[1] if horizontal else a[0]
 def part(lo,hi,z0,z1,suffix):
  if hi-lo<.001:return
  if horizontal:box(name+suffix,lo,fixed-t/2,hi,fixed+t/2,z0,z1)
  else:box(name+suffix,fixed-t/2,lo,fixed+t/2,hi,z0,z1)
 cursor=start
 for lo,hi,sill,head in sorted(openings):
  part(cursor,lo,0,H,' | filar');part(lo,hi,0,sill,' | pod oknem');part(lo,hi,head,H,' | nadproze');cursor=hi
 part(cursor,end,0,H,' | pelna')
# Facade and windows: source window tags hp=25 cm, height=207 cm.
wall('Elewacja polnocna',(127.5,152.5),(797.4,152.5),13.3,[(223,293.37,.25,2.32),(370.5,440.87,.25,2.32),(518.5,588.87,.25,2.32),(666.4,736.77,.25,2.32)])
wall('Elewacja zachodnia',(127.7,152.5),(127.7,265),13.3,[(175.5,245.9,.25,2.32)])
wall('Uskok salonu',(127.7,265),(151,265),13.3)
wall('Salon balkon',(151,265),(151,412.5),13.3,[(303,373.37,0,2.42)])
wall('Sciana dolna',(151,412.5),(418,412.5),7.4)
wall('Lazienka mala zewnetrzna',(418,364),(418,412.5),13.3)
wall('Wejscie',(418,368),(478,368),13.3,[(431.5,468,0,2.00)])
wall('Lazienka dolna',(478,367),(597,367),13.3)
wall('Lazienka prawa',(597,293),(597,367),13.3)
wall('Uskok przy sypialni',(597,293),(657,293),13.3)
wall('Uskok pionowy',(657,272),(657,293),13.3)
wall('Sypialnia dolna',(657,272),(797.4,272),13.3)
wall('Elewacja wschodnia',(797.4,152.5),(797.4,272),13.3)
# Partition walls follow paired faces in the PDF: 8 cm = 2.963 PDF points.
wall('Salon pokoj 4',(323.465,159.2),(323.465,314),2.963)
wall('Pokoj 4 pokoj 5',(445.691,159.2),(445.691,245.8),2.963)
wall('Pokoj 5 pokoj 6',(598.66,159.2),(598.66,293),2.963,[(253.5,286.1,0,2.00)])
wall('Pokoj 5 korytarz',(445.691,245.8),(598.66,245.8),2.963,[(485,517.6,0,2.00)])
wall('Pokoj 4 uskok',(429,245.8),(445.691,245.8),2.963)
wall('Pokoj 4 drzwi',(429,245.8),(429,314),2.963,[(251.2,283.8,0,2.00)])
wall('Pokoj 4 dol',(323.465,288.6),(429,288.6),2.963)
wall('Lazienka duza gora',(481.5,294.5),(591,294.5),2.963,[(520.7,553.3,0,2.00)])
wall('Lazienka duza lewa',(481.5,294.5),(481.5,367),2.963)
wall('Lazienka mala gora',(323.465,360.5),(411.3,360.5),2.963,[(347.5,380.1,0,2.00)])
wall('Lazienka mala lewa',(323.465,352),(323.465,409),2.963)
# Small end room / storage, per source plan.
wall('Pokoj 7 przegroda',(746.07,159.2),(746.07,265.3),2.963,[(186.5,219.1,0,2.00)])
scene['WYSOKOSC_SCIAN_M']=H
scene['ZALOZENIA_3D']='Wysokosc scian 2.70 m zalozona. Drzwi wewnetrzne 2.00 m wg oznaczen. Okna hp .25 m i wysokosc 2.07 m wg PDF. Polozenia segmentow odtworzone z rzutu; model roboczy.'
# Keep technical drawing available but hide its clutter in 3D.
for c in scene.collection.children:
 if c!=col:c.hide_viewport=True;c.hide_render=True
for a in bpy.context.screen.areas:
 if a.type=='VIEW_3D':
  sp=a.spaces.active;sp.region_3d.view_rotation=Quaternion((.880,.280,.115,.365)).normalized();sp.region_3d.view_perspective='ORTHO';sp.region_3d.view_location=(8,3.8,1);sp.region_3d.view_distance=23
bpy.ops.wm.save_as_mainfile(filepath='/Users/mateusz/.t3/projects/mieszkanie-michaly/output/A1_108_sciany_3D.blend')
print('Walls:',len(col.objects),'height:',H)
