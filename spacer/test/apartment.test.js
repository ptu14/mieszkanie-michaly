import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { loadModel } from './model.js';
import { start, turnStep } from '../shared/apartment.js';
import { createControls } from '../vr/controls.js';

const close = (a, b) => assert.ok(Math.abs(a-b) < 1e-5, `${a} != ${b}`);
const head = new T.Vector3(start.x, 1.58, start.z);

test('four dining chairs, office chair, complete tables and plant in the distributed GLB', async () => {
  const home = await loadModel();
  assert.equal(home.furniture.length, 8);
  assert.equal(home.root.getObjectByName('Stol_jadalniany').children.length, 15);
  assert.equal(home.root.getObjectByName('Stolik_kawowy').children.length, 3);
  assert.equal(home.root.getObjectByName('Roslina').children.length, 10);
  for (let i = 1; i <= 4; i++) {
    const chair = home.root.getObjectByName('Krzeslo_0' + i);
    assert.equal(chair.children.length, 6);
    assert.equal(chair.userData.kind, 'furniture');
    const box = new T.Box3().setFromObject(chair, true);
    assert.ok(box.min.y < .02 && box.max.y > .7 && box.max.y < .8);
  }
  assert.ok(home.canStand(head.x, head.z));
});

test('each door and both handles rotate around the hinge and clear the threshold', async () => {
  const home = await loadModel();
  assert.equal(home.doors.length, 5);
  for (const door of home.doors) {
    assert.equal(door.children.length, 3);
    const pos = new T.Box3().setFromObject(door).getCenter(new T.Vector3());
    assert.equal(home.canStand(pos.x, pos.z), false);
    const target = {kind: 'door', ref: door};
    home.toggleDoor(target);
    home.animate(2);
    close(Math.abs(door.rotation.y), Math.PI / 2);
    assert.equal(home.canStand(pos.x, pos.z), true);
    home.toggleDoor(target);
    home.animate(2);
    assert.equal(home.canStand(pos.x, pos.z), false);
  }
});

test('picking, blocked placement, movement, collision grid and shared storage', async () => {
  let saved;
  globalThis.localStorage = {getItem: () => saved, setItem: (_, value) => saved = value};
  try {
    const home = await loadModel();
    const chair = home.root.getObjectByName('Krzeslo_01');
    const direction = chair.position.clone().setY(.53).sub(head).normalize();
    const pick = home.pick(new T.Raycaster(head, direction, 0, 3.5));
    assert.equal(pick?.ref.name, chair.name);
    assert.ok(home.grab(pick));
    assert.ok(home.moveHeld(head, 29.5, -7.5, turnStep));
    assert.ok(!home.moveHeld(head, 28, -8)); // coffee table
    assert.ok(!home.moveHeld(head, 28.5, -6.2)); // dining table
    assert.ok(!home.moveHeld(head, head.x, head.z));
    assert.ok(!home.moveHeld(head, 0, 0));
    home.release();
    assert.ok(!home.canStand(29.5, -7.5));
    const restored = await loadModel();
    const copy = restored.root.getObjectByName(chair.name);
    assert.deepEqual(copy.position.toArray(), [29.5, 0, -7.5]);
    close(copy.rotation.y, turnStep);
    const before = new T.Vector3(29.5, 0, -8.3);
    restored.walk(before, Math.PI, 0, 1, 2);
    assert.ok(before.z < -7.8);
  } finally { delete globalThis.localStorage; }
});

test('Touch controllers in reverse order, pickup, snap turn, depth, release and room-scale origin', async () => {
  const home = await loadModel();
  const rig = new T.Group();
  let switches = 0;
  const controls = createControls(home, rig, {getReferenceSpace: () => ({})}, () => switches++);
  const source = handedness => ({handedness, targetRayMode: 'tracked-pointer', gamepad: {axes:[0,0,0,0]}});
  const left = source('left'), right = source('right');
  const session = Object.assign(new EventTarget(), {inputSources: [right, left], visibilityState: 'visible'});
  const tracked = {position: new T.Vector3(.5, 1.68, -.3), orientation: new T.Quaternion()};
  const hand = {position: tracked.position.clone(), orientation: new T.Quaternion()};
  const frame = {session, getViewerPose: () => ({transform:tracked}), getPose: () => ({transform:hand})};
  const event = (type, inputSource) => session.dispatchEvent(Object.assign(new Event(type), {inputSource, frame}));
  const step = () => controls.update(frame, .05);
  controls.connect(session);
  step();
  const button = {pressed:true};
  right.gamepad.buttons = {4:button};
  step();
  step();
  assert.equal(switches, 1);
  button.pressed = false;
  step();
  button.pressed = true;
  step();
  assert.equal(switches, 2);
  button.pressed = false;
  const viewer = () => rig.localToWorld(tracked.position.clone());
  close(viewer().x, start.x);
  close(viewer().z, start.z);
  close(viewer().y, 1.68);
  const chair = home.root.getObjectByName('Krzeslo_01');
  hand.position.y = 1.58;
  const drawer = home.root.getObjectByName('RTV_01');
  const aim = new T.Vector3(30.8,.24,-8.17).sub(head).normalize().applyQuaternion(rig.quaternion.clone().invert());
  hand.orientation.setFromUnitVectors(new T.Vector3(0,0,-1),aim);
  event('selectstart',right);
  home.animate(2);
  assert.equal(drawer.userData.progress,1);
  event('selectstart',right);
  home.animate(2);
  assert.equal(drawer.userData.progress,0);
  const direction = chair.position.clone().setY(.53).sub(head).normalize().applyQuaternion(rig.quaternion.clone().invert());
  hand.orientation.setFromUnitVectors(new T.Vector3(0,0,-1), direction);
  event('squeezestart', left);
  assert.equal(home.held?.name, chair.name);
  hand.position.add(new T.Vector3(.5,0,-.7).applyQuaternion(rig.quaternion.clone().invert()));
  right.gamepad.axes[2] = 1;
  step();
  step();
  close(chair.rotation.y, -turnStep);
  close(chair.position.x, 29.528);
  const previous = chair.position.clone();
  right.gamepad.axes[3] = 1;
  step();
  assert.ok(chair.position.distanceTo(previous) > .01);
  event('squeezeend', right);
  assert.ok(home.held);
  event('squeezeend', left);
  assert.equal(home.held, null);
  right.gamepad.axes = [0,0,0,0];
  step();
  right.gamepad.axes[2] = -1;
  step();
  step();
  close(rig.rotation.y, start.yaw + Math.PI/6);
  close(viewer().x, start.x);
  close(viewer().z, start.z);
  left.gamepad.axes[3] = -1;
  const before = viewer();
  step();
  assert.ok(viewer().distanceTo(before) > .04);
  session.dispatchEvent(new Event('end'));
  assert.equal(rig.children.length, 0);
});

test('VR culling skips fixed furnishings behind walls and keeps movable items visible', async () => {
  const { visibility } = await import('../vr/visibility.js');
  const { partitions } = await import('../model/partitions.js');
  const home = await loadModel();
  const fixed = [];
  home.root.getObjectByName('Mieszkanie').traverse(mesh => {
    if (mesh.isMesh && !mesh.material.transparent) fixed.push(mesh);
  });
  const ray = new T.Raycaster();
  ray.far = .2;
  ray.firstHitOnly = true;
  for (const [axis, plane, low, high] of partitions) {
    for (let u = low; u < high; u += .12) {
      for (const y of [.15, 1.2, 1.85, 2.4]) {
        const x = axis === 'x';
        ray.ray.origin.set(x ? plane-.1 : u, y, x ? u : plane-.1);
        ray.ray.direction.set(x ? 1 : 0, 0, x ? 0 : 1);
        assert.ok(ray.intersectObjects(fixed, false).length, `Gap at ${axis}=${plane}, ${u}, ${y}`);
      }
    }
  }
  const cull = visibility(home.root);
  cull(head);
  const hidden = fixed.filter(mesh => !mesh.visible);
  assert.ok(hidden.length > 0);
  cull({x:40, z:-7});
  assert.ok(hidden.some(mesh => mesh.visible));
  for (const item of [...home.furniture, ...home.doors]) {
    item.traverse(node => assert.ok(node.visible));
  }
});

test('opening a door restores room details without requiring a step', async () => {
  const { visibility } = await import('../vr/visibility.js');
  const home = await loadModel();
  const cull = visibility(home.root);
  const viewer = {x:38.26,z:-6.65};
  const door = home.root.getObjectByName('Drzwi_03');
  let duvet;
  home.root.traverse(m => {
    if (m.material?.name === 'Pikowana bawełna') duvet = m;
  });
  cull(viewer);
  assert.equal(duvet.visible,false);
  home.toggleDoor({kind:'door',ref:door});
  home.animate(.1);
  cull(viewer);
  assert.equal(duvet.visible,true);
  home.toggleDoor({kind:'door',ref:door});
  home.animate(2);
  cull(viewer);
  assert.equal(duvet.visible,false);
});
