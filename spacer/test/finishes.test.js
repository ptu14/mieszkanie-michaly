import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as T from 'three';
import { loadModel } from './model.js';
import { lightScene } from '../shared/lighting.js';
import { createFinishes, palettes, surfaces, surfaceIds } from '../shared/finishes.js';

function bounds(root, name) {
  const part = root.getObjectByName(name);
  assert.ok(part, name);
  return new T.Box3().setFromObject(part, true);
}

function near(value, expected) {
  assert.ok(Math.abs(value-expected)<.0001, value+' vs '+expected);
}

test('scaled Mayo and mounted Philips replace the old assemblies without clipping', async () => {
  const {root} = await loadModel();
  const sofa = bounds(root,'Mayo_Mini');
  const tv = bounds(root,'Philips_8001');
  near(sofa.max.x-sofa.min.x,1.57);
  near(sofa.max.y-sofa.min.y,.90);
  near(sofa.max.z-sofa.min.z,2.50);
  near(sofa.min.y,.01);
  near(tv.max.z-tv.min.z,1.446);
  near(tv.max.y-tv.min.y,.838);
  near(tv.min.x,30.898);
  near(tv.max.x,31.024);
  near(tv.min.y-.661,.1745);
  near(1.848-tv.max.y,.1745);
  near(-tv.max.z-7.718,.177);
  near(9.518+tv.min.z,.177);
  let glass, vase;
  root.traverse(node => {
    if (!node.isMesh) return;
    if (node.material.name === 'Philips 8001 ekran') glass = new T.Box3().setFromObject(node,true);
    if (node.material.name.startsWith('CANYON_VASE_mat | Material #')) vase = new T.Box3().setFromObject(node,true);
    assert.doesNotMatch(node.material.name, /^CARNOS Melody 14$|Szwy kremowe|\[<0137_Black>\]/);
  });
  near((glass.max.z-glass.min.z)/(glass.max.y-glass.min.y),16/9);
  assert.ok(vase && !vase.intersectsBox(tv));
  const ray = new T.Raycaster(new T.Vector3(29,.27,-9), new T.Vector3(-1,0,0));
  const chaise = ray.intersectObject(root.getObjectByName('Mayo_Mini'))[0].distance;
  ray.ray.origin.z = -7.9;
  assert.ok(ray.intersectObject(root.getObjectByName('Mayo_Mini'))[0].distance-chaise > .55);
});

test('all six hall doors have the same oak texture and continuous front UVs per pair', async () => {
  // The headless loader omits images, so check the texture references in the shipped GLB.
  const glb = await readFile(new URL('../../docs/model/mieszkanie.glb', import.meta.url));
  const json = JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
  const texture = name => json.materials.find(m => m.name === name).pbrMetallicRoughness.baseColorTexture?.index;
  const oak = texture('*77');
  assert.ok(Number.isInteger(oak));
  const {root} = await loadModel();
  let seam;
  for (let i=0;i<6;i++) {
    const door = root.getObjectByName('SzafaHol_0'+(i+1));
    const segment = Math.floor(i/2);
    const name = 'Fornir hol '+(segment+1);
    assert.equal(texture(name),oak);
    const span = new T.Box2();
    door.traverse(mesh => {
      if (mesh.material?.name !== name) return;
      const {position,normal,uv} = mesh.geometry.attributes;
      assert.ok(uv,door.name);
      for (let j=0;j<position.count;j++) {
        // The narrow edge bands share positions with the outward face.
        const n = new T.Vector3().fromBufferAttribute(normal,j).transformDirection(mesh.matrixWorld);
        if (n.z < .99) continue;
        span.expandByPoint(new T.Vector2().fromBufferAttribute(uv,j));
      }
    });
    const size = span.getSize(new T.Vector2());
    assert.ok(size.x > .38 && size.y > .95, door.name);
    if (i%2) near(span.min.x,seam);
    else seam = span.max.x;
  }
});

for (const vr of [true,false]) {
  test((vr ? 'Quest' : 'desktop')+' finishes are independent and fully reversible', async () => {
    const home = await loadModel();
    lightScene(new T.Scene(),home,[new T.Data3DTexture(),new T.Texture(),new T.Texture()],vr);
    const original = new Map();
    home.root.traverse(node => {
      if (!node.isMesh) return;
      const mat = node.material;
      original.set(mat,mat.color.getHex());
    });
    const finishes = createFinishes(home.root);
    assert.equal(palettes.sofa.length, 7);
    for (const id of surfaceIds) {
      const parts = surfaces[id].parts ?? [id];
      const matches = mat => parts.some(part => surfaces[part].match.test(mat.name));
      const targets = [...original.keys()].filter(matches);
      assert.ok(targets.length,id);
      finishes.set(id, '#a812e6');
      for (const [mat,color] of original) {
        if (matches(mat)) assert.notEqual(mat.color.getHex(), color, id+' '+mat.name);
        else assert.equal(mat.color.getHex(), color, id+' '+mat.name);
      }
      finishes.set(id,null);
      for (const [mat,color] of original) assert.equal(mat.color.getHex(), color);
    }
    const leaf = home.root.getObjectByName('RTV_01');
    finishes.set('rtv','#101010');
    finishes.set('mayo','#789399');
    finishes.set('mayo','broken');
    home.toggleDoor({kind:'cabinet',ref:leaf});
    home.animate(2);
    assert.equal(finishes.value('mayo'),'#789399');
    finishes.reset();
    assert.equal(leaf.userData.progress,1);
    assert.equal(finishes.changed(),false);
  });
}
