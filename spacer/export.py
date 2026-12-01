import bpy, json, os
s=bpy.context.scene
ctrl=bpy.data.objects['BALKON | Sterowanie otwarciem']
for key in ('Otwarcie kuchnia','Otwarcie salon'):ctrl[key]=0.
ctrl.update_tag();s.frame_set(1)
selected=[]
for o in s.objects:
 if o.type!='MESH' or not o.visible_get() or o.hide_render:continue
 if not any(c.name[:2] in ('05','08','09','11','12','13','14','15','16','17') or c.name.startswith('O0') for c in o.users_collection):continue
 selected.append(o)
 if o.parent and o.parent.name.startswith('Zawias'):
  o.parent.name='HingeKitchen' if 'kuchni' in o.parent.name else 'HingeLiving'
# Flatten non-interactive hierarchy on this in-memory export copy.
for o in selected:
 if o.parent and not o.parent.name.startswith('Hinge'):
  mat=o.matrix_world.copy();o.parent=None;o.matrix_world=mat
for o in selected:
 for slot in o.material_slots:
  m=slot.material
  if not m or not m.use_nodes:continue
  p=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if not p:continue
  if 'Szkło okienne' in m.name:
   out=next(n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL');m.node_tree.links.new(p.outputs[0],out.inputs[0]);p.inputs['Transmission Weight'].default_value=0;p.inputs['Alpha'].default_value=.13;p.inputs['Base Color'].default_value=(.72,.88,.94,1)
  elif p.inputs['Base Color'].is_linked and p.inputs['Base Color'].links[0].from_node.type=='VALTORGB':
   ramp=p.inputs['Base Color'].links[0].from_node.color_ramp;col=ramp.evaluate(.5);m.node_tree.links.remove(p.inputs['Base Color'].links[0]);p.inputs['Base Color'].default_value=col
bpy.ops.object.select_all(action='DESELECT')
for o in selected:o.select_set(True)
for h in ('HingeKitchen','HingeLiving'):bpy.data.objects[h].select_set(True)
bpy.ops.export_scene.gltf(filepath='/tmp/108game.glb',use_selection=True,export_format='GLB',export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
