import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { loadModel } from './model.js';

// World X/Y of the plan become three.js X and -Z.
function meshes(root, pattern) {
  const found = [];
  root.traverse(node => node.isMesh && pattern.test(node.material.name) && found.push(node));
  assert.ok(found.length, String(pattern));
  return found;
}

function hit(targets, from, to) {
  const origin = new T.Vector3(from[0], from[2], -from[1]);
  const end = new T.Vector3(to[0], to[2], -to[1]);
  const ray = new T.Raycaster(origin, end.sub(origin).normalize(), 0, 3);
  const first = ray.intersectObjects(targets, false)[0];
  return first && [first.point.x, -first.point.z, first.point.y];
}

const near = (value, expected, tolerance = .004) =>
  assert.ok(Math.abs(value - expected) < tolerance, `${value} vs ${expected}`);

test('radiators from the CO plan stand on their walls with valves and the ladder in the bathroom', async () => {
  const {root} = await loadModel();
  const white = meshes(root, /^Grzejnik RAL 9016$/);
  // Panel fronts (wall face, gap 45 mm, depth 100 mm), sampled mid-height.
  for (const [x, y, z, dx, dy] of [
    [27.92, 8.8, .57, 0, 1], [32.06, 8.8, .42, 0, 1], [36.01, 8.8, .42, 0, 1],
    [39.87, 8.8, .42, 0, 1], [27.6, 6.42, .57, -1, 0]]) {
    const point = hit(white, [x, y, z], [x+dx, y+dy, z]);
    assert.ok(point, `${x},${y}`);
    if (dy) near(point[1], 9.681-.145, .006);
    else near(point[0], 26.738+.145, .006);
  }
  // Nothing on the wall outside each panel.
  assert.equal(hit(white, [27.3, 8.8, .57], [27.3, 9.8, .57]), undefined);
  // The ladder rungs sit 68 mm off the bathroom wall, between 0.47 and 1.69 m.
  const rung = hit(white, [36.08, 5.2, 1.3535], [36.08, 6.2, 1.3535]);
  near(rung[1], 5.953-.068-.011, .003);
  assert.equal(hit(white, [36.08, 5.2, .42], [36.08, 6.2, .42]), undefined);
  assert.ok(hit(white, [35.796, 5.2, 1.65], [35.796, 6.2, 1.65]));
  let oldRail = false;
  root.traverse(node => {
    if (!node.isMesh || !/<Silver>/.test(node.material.name)) return;
    const box = new T.Box3().setFromObject(node, true);
    oldRail ||= box.min.x > 35.9 && box.max.x < 36.36 && -box.max.z > 5.85;
  });
  assert.equal(oldRail, false);
});

test('bed and mirror moved clear of the radiators, towel still hangs on a rung', async () => {
  const {root} = await loadModel();
  const front = 9.681 - .145;
  for (const pattern of [/^BICHENO/, /^ZARA Kremowa powłoka MDF/]) {
    for (const mesh of meshes(root, pattern)) {
      const box = new T.Box3().setFromObject(mesh, true);
      if (box.max.x > 31.2 && box.min.x < 32.5 || box.max.x > 39.3 && box.min.x < 40.3)
        assert.ok(-box.max.z < front - .005, `${mesh.material.name} at ${-box.max.z}`);
    }
  }
  // The towel fold now wraps the 22 mm rung instead of the old 4 mm bar.
  const towel = meshes(root, /Textile Vinyl Textured Moccasin1/);
  const down = z => hit(towel, [36.08, 5.885, z], [36.08, 5.885, z-1]);
  near(down(1.45)[2], 1.375, .004);
  assert.ok(hit(towel, [36.08, 5.2, 1.2], [36.08, 6.2, 1.2])[1] < 5.885-.011);
});

test('air conditioner hangs per the plan on the cabinet top, under the ceiling', async () => {
  const {root} = await loadModel();
  const box = new T.Box3();
  for (const mesh of meshes(root, /^Klimatyzator /)) box.expandByObject(mesh, true);
  near(box.max.x, 30.77, .003);
  near(box.max.x - box.min.x, .229, .003);
  near(-box.min.z - -box.max.z, .870, .003);
  near(-box.max.z, 5.709, .003);
  near(box.max.y, 2.511, .003);
  near(box.max.y - box.min.y, .292, .003);
  assert.ok(box.max.y < 2.56);
});
