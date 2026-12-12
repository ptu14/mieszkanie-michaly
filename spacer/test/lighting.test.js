import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import * as T from 'three';
import { loadModel } from './model.js';
import { grid } from '../model/grid.js';
import { lightScene } from '../shared/lighting.js';

test('distributed irradiance separates sun, indoor lighting and local occlusion', async () => {
  const bytes = gunzipSync(await readFile(new URL('../../docs/model/light.bin', import.meta.url)));
  const [width,height,depth] = grid.size;
  assert.equal(bytes.length, width*height*depth*4);
  function sample(...point) {
    const [x,y,z] = point.map((v,i) => Math.floor((v-grid.origin[i])*grid.scale));
    const i = 4*(x+width*(y+height*z));
    return bytes.subarray(i,i+4);
  }
  const window = sample(29.5,9.34,1.28);
  const hall = sample(34.76,6.64,2);
  assert.ok(window[0] > hall[0] && window[3] > hall[3]);
  assert.ok(hall[1] > window[1]);
  assert.ok(sample(28.5,6.17,.82)[1] > 45);
  assert.ok(sample(37.4,4.54,1.66)[2] < window[2]);
});

for (const vr of [true,false]) {
  test((vr ? 'VR' : 'desktop') + ' uses finished floor, fixtures and switchable illumination', async () => {
    const scene = new T.Scene(), home = await loadModel();
    const salon = new T.Texture();
    const toggle = lightScene(scene, home, [new T.Data3DTexture(),new T.Texture(),salon], vr);
    scene.add(home.root);
    const materials = new Map();
    home.root.traverse(node => { if (node.isMesh) materials.set(node.material.name,node.material); });
    for (const name of ['*78 | *17','Stal satynowa','Pikowana bawełna','Pled lniany','Fuga stolarska']) {
      assert.ok(materials.has(name), name);
    }
    const emitters = [...materials.values()].filter(m => m.emissive.getHex() && m.emissiveIntensity);
    for (const name of ['Szkło witryny','Uchwyt szczotkowany','VENO Fornir jesionowy orzech'])
      assert.ok(materials.get(name)?.isMeshStandardMaterial,name);
    assert.ok(materials.get('Szkło witryny').transparent);
    assert.ok(emitters.length >= 10);
    const shader = {fragmentShader:'#include <opaque_fragment>', uniforms:{}};
    materials.get('*78 | *17').onBeforeCompile(shader);
    assert.ok(materials.get('*78 | *17').defines.SALON_RECEIVER);
    assert.equal(shader.uniforms.salonLight.value,salon);
    assert.match(shader.fragmentShader, /texture\(roomLight/);
    assert.equal(shader.uniforms.lightSwitch.value, 1);
    toggle();
    assert.equal(shader.uniforms.lightSwitch.value, 0);
    assert.ok(emitters.every(m => !m.emissiveIntensity));
    toggle();
    assert.equal(shader.uniforms.lightSwitch.value, 1);
    assert.ok(emitters.every(m => m.emissiveIntensity > 0));
  });
}
