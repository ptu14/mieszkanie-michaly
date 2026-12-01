import bpy,bmesh,json
root='/Users/mateusz/.t3/projects/mieszkanie-michaly'
scene=bpy.context.scene;S=scene['pdf_points_per_meter']
wall=next(o for o in bpy.data.collections['05_SCIANY_3D'].objects if o.type=='MESH')
# Preserve the full-height base mesh; openings remain editable Boolean modifiers.
col=bpy.data.collections.new('07_OTWORY_WYMIAROWE');scene.collection.children.link(col)
def enum(obj,prop,value):
 return next(i.identifier for i in obj.bl_rna.properties[prop].enum_items if i.identifier==value)
spec=[]
def opening(name,axis,start,fixed,width,height,sill,depth):
 center=start+width*S/2
 x,y=(center,fixed) if axis=='X' else (fixed,center)
 dims=(width,depth,height) if axis=='X' else (depth,width,height)
 # Extend floor-level cutters below z=0 without changing the specified clear height.
 z0=sill if sill else -.02;z1=sill+height
 cx,cy=(x-135)/S,(409-y)/S
 dx,dy=dims[0]/2,dims[1]/2
 vs=[(cx+sx*dx,cy+sy*dy,z) for z in [z0,z1] for sy in [-1,1] for sx in [-1,1]]
 fs=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update();o=bpy.data.objects.new(name,m);col.objects.link(o)
 o.display_type=enum(o,'display_type','WIRE');o.hide_render=True
 o['szerokosc_m']=width;o['wysokosc_m']=height;o['parapet_m']=sill
 o['zrodlo']='A1_108 Architektura.pdf; szerokosc otworu wg lancucha wymiarow, wysokosc wg oznaczenia stolarki'
 mod=wall.modifiers.new(name,'BOOLEAN');mod.operation=enum(mod,'operation','DIFFERENCE');mod.solver=enum(mod,'solver','EXACT');mod.object=o
 o.hide_set(True)
 spec.append(dict(name=name,width_m=width,height_m=height,sill_m=sill))
for i,start in enumerate([222.719,370.873,519.028,667.181],1):opening('O%02d | okno 190 x 207 | hp25'%i,'X',start,155.557,1.90,2.07,.25,.5)
opening('O05 | okno zachodnie 190 x 207 | hp25','Y',174.169,131.048,1.90,2.07,.25,.5)
opening('O06 | balkon 190 x 242','Y',301.766,153.272,1.90,2.42,0,.5)
# 88 cm openings for nominal 80 cm doors, per dimensional chains.
opening('D01 | pokoj 4 | 88 x 200','Y',251.672,427.542,.88,2.00,0,.3)
opening('D02 | pokoj 5 | 88 x 200','X',484.582,246.857,.88,2.00,0,.3)
opening('D03 | pokoj 6 | 88 x 200','Y',254.266,598.660,.88,2.00,0,.3)
opening('D04 | pokoj 7 | 88 x 200','Y',187.596,746.073,.88,2.00,0,.3)
opening('D05 | lazienka mala | 88 x 200','X',346.057,360.380,.88,2.00,0,.3)
opening('D06 | lazienka duza | 88 x 200','X',517.175,295.006,.88,2.00,0,.3)
opening('D07 | wejscie | 98.6 x 200','X',428.728,362.417,.986,2.00,0,.5)
wall.name='Sciany 2.60 m | 13 otworow wymiarowych'
wall['otwory']='13 edytowalnych wyciec Boolean; patrz kolekcja 07_OTWORY_WYMIAROWE'
scene['ZALOZENIA_3D']='Sciany 2.60 m. Otwory wg PDF. Wysokosc drzwi 2.00 m wg oznaczen nominalnych stolarki; luz montazowy w pionie nie okreslony w dokumencie.'
bpy.context.view_layer.update()
eval_ob=wall.evaluated_get(bpy.context.evaluated_depsgraph_get());mesh=eval_ob.to_mesh();bm=bmesh.new();bm.from_mesh(mesh)
print('Openings:',len(spec),'nonmanifold edges:',sum(not e.is_manifold for e in bm.edges),'volume:',bm.calc_volume());bm.free();eval_ob.to_mesh_clear()
json.dump(spec,open(root+'/output/otwory_wymiary.json','w'),indent=2,ensure_ascii=False)
bpy.ops.wm.save_as_mainfile(filepath=root+'/output/A1_108_sciany_3D.blend')
