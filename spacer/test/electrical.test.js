import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { loadModel } from './model.js';
import { points, circuits, ceiling } from '../model/electrical.js';
import { routes } from '../shared/electrical.js';

const kinds = ['socket', 'data', 'switch', 'light', 'wall-light', 'panel', 'ac', 'intercom', 'bonding'];

test('electrical points from the drawing are complete and inside the apartment', () => {
  assert.equal(points.length, 58);
  assert.equal(new Set(points.map(point => point.id)).size, points.length);
  const count = kind => points.filter(point => point.kind === kind).length;
  assert.deepEqual([count('socket'), count('switch'), count('light'), count('wall-light'), count('data')], [25, 11, 10, 2, 4]);
  for (const point of points) {
    assert.ok(kinds.includes(point.kind), point.id);
    assert.ok(circuits[point.circuit] || point.circuit === 'TM2', point.id);
    const [x, y, h = ceiling] = point.at;
    assert.ok(x > 26.2 && x < 43.9 && y > 2.9 && y < 9.7, point.id);
    assert.ok(h > 0 && h <= ceiling, point.id);
    assert.equal(Boolean(point.normal), point.kind !== 'light', point.id);
    if (point.normal) assert.equal(Math.hypot(...point.normal), 1, point.id);
  }
});

test('every switch reaches its lights and every light has a switch', () => {
  const runs = routes().filter(([circuit]) => circuit === '1E');
  const top = ([x, y]) => runs.filter(([, a, b]) => [a, b].some(end => Math.hypot(end[0] - x, end[1] - y) < .001 && end[2] > 2.4));
  for (const point of points.filter(p => p.circuit === '1E')) assert.ok(top(point.at).length, point.id);
  const fixtures = points.filter(point => point.kind === 'light' || point.kind === 'wall-light');
  for (const fixture of fixtures) {
    const switched = points.some(point => point.kind === 'switch' &&
      (point.group === fixture.group || point.group.includes(fixture.group) && !fixtures.some(f => f.group === point.group)));
    assert.ok(switched, fixture.id);
  }
});

test('cable runs reach every point and stay in walls, floors or ceilings', () => {
  const all = routes();
  const on = (p, [, a, b]) => {
    const ab = new T.Vector3(...b).sub(new T.Vector3(...a));
    const t = T.MathUtils.clamp(new T.Vector3(...p).sub(new T.Vector3(...a)).dot(ab) / ab.lengthSq(), 0, 1);
    return new T.Vector3(...a).addScaledVector(ab, t).distanceTo(new T.Vector3(...p)) < .001;
  };
  for (const point of points) {
    const at = point.normal ? point.at : [...point.at, ceiling - .03];
    assert.ok(all.some(run => on(at, run)), point.id);
  }
  for (const [circuit, a, b] of all) {
    for (const [x, y, h] of [a, b]) assert.ok(x > 26.2 && x < 43.9 && y > 2.9 && y < 9.7 && h >= 0 && h < ceiling, circuit);
    // Runs are vertical in a wall or level in the floor or ceiling.
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < .001 || Math.abs(a[2] - b[2]) < .001, circuit);
  }
});

test('wall points without a note sit on a wall of the model', async () => {
  const {root} = await loadModel();
  const meshes = [];
  root.traverse(node => node.isMesh && meshes.push(node));
  const ray = new T.Raycaster();
  for (const point of points.filter(p => p.normal && !p.note)) {
    const [x, y] = point.at, [nx, ny] = point.normal;
    // Furniture may stand in front of a socket. Look for the wall at any of three heights.
    const distances = [point.at[2], 1.2, 2.4].map(h => {
      ray.set(new T.Vector3(x + nx * .02, h, -(y + ny * .02)), new T.Vector3(-nx, 0, ny));
      ray.far = .06;
      return ray.intersectObjects(meshes, false)[0]?.distance;
    }).filter(distance => distance !== undefined);
    assert.ok(distances.length, point.id);
  }
});
