import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { loadModel } from './model.js';

// Use a standing eye height and the desktop interaction range. Require a
// walkable viewpoint, including for the drawer below the oven and high doors.
function approach(home, panel) {
  const {recess,anchor,angle,travel,axis} = panel.userData;
  const mid = recess.getCenter(new T.Vector3());
  const normal = travel.clone();
  if (angle) {
    const hinge = new T.Vector3();
    hinge[axis] = Math.sign(angle);
    normal.crossVectors(hinge,mid.clone().sub(anchor)).setY(0);
    if (Math.abs(normal.x) > Math.abs(normal.z)) normal.z = 0;
    else normal.x = 0;
  }
  normal.normalize();
  const tangent = new T.Vector3(-normal.z,0,normal.x);
  const depth = recess.getSize(new T.Vector3()).multiply(normal).length();
  mid.addScaledVector(normal,depth/2-.005);
  for (const distance of [1,1.35,.8,1.6,.6,1.8,.4,2.1]) {
    for (const sideways of [0,.28,-.28,.6,-.6,.94,-.94,1.25,-1.25]) {
      const eye = mid.clone().addScaledVector(normal,distance).addScaledVector(tangent,sideways).setY(1.58);
      if (!home.canStand(eye.x,eye.z)) continue;
      for (const h of [.5,.26,.74,.15,.85]) {
        const point = mid.clone().setY(T.MathUtils.lerp(recess.min.y,recess.max.y,h));
        const ray = new T.Raycaster(eye,point.sub(eye).normalize(),0,2.6);
        if (home.pick(ray)?.ref === panel) return ray;
      }
    }
  }
}

test('each independent cabinet has an exposed moving face and a reversible pivot or slide', async () => {
  const home = await loadModel();
  assert.equal(home.cabinets.length,68);
  assert.equal(new Set(home.cabinets.map(item => item.name)).size,home.cabinets.length);
  for (const panel of home.cabinets) {
    if (panel.name.startsWith('Thermomix_')) continue; // Coupled mechanism tested below.
    const {openAngle,anchor,travel} = panel.userData;
    assert.notEqual(!!openAngle,!!travel.lengthSq(),panel.name);
    const covers = panel.userData.behind?.split(' ').map(name => home.root.getObjectByName(name)) ?? [];
    for (const leaf of covers) home.toggleDoor({kind:'cabinet',ref:leaf});
    home.animate(2);
    const ray = approach(home,panel);
    assert.ok(ray, 'No accessible front on ' + panel.name);
    const target = home.pick(ray);
    assert.equal(target?.kind,'cabinet',panel.name);
    home.toggleDoor(target);
    home.animate(.05);
    assert.ok(panel.userData.progress > 0 && panel.userData.progress < 1);
    home.toggleDoor(target);
    home.animate(2);
    assert.equal(panel.userData.progress,0);
    home.toggleDoor(target);
    home.animate(2);
    assert.equal(panel.rotation[panel.userData.axis],openAngle);
    assert.ok(panel.position.distanceTo(anchor.clone().add(travel)) < .00001);
    if (openAngle) assert.equal(home.pick(ray)?.ref.name,panel.name, 'Cannot close ' + panel.name);
    home.toggleDoor(target);
    home.animate(2);
    assert.ok(panel.position.equals(anchor) && !panel.rotation[panel.userData.axis]);
    for (const leaf of covers) home.toggleDoor({kind:'cabinet',ref:leaf});
    home.animate(2);
  }
});

test('Thermomix lifts, extends and retracts in order from a walkable spot, including reversals', async () => {
  const home = await loadModel();
  const front = home.root.getObjectByName('Thermomix_Front');
  const tray = home.root.getObjectByName('Thermomix_Taca');
  const robot = tray.getObjectByName('Robot_Thermomix');
  const runners = tray.getObjectByName('Prowadnice_Thermomix');
  const box = obj => new T.Box3().setFromObject(obj,true);
  const eye = new T.Vector3(29,1.58,-4.01);
  assert.ok(home.canStand(eye.x,eye.z));
  const aim = (x,h,z) => home.pick(new T.Raycaster(eye,new T.Vector3(x,h,z).sub(eye).normalize(),0,2.6));
  const fascia = () => aim(30.03,1.10,-3.288);
  const bowl = () => aim(29.76,1.07,-3.29);
  const closed = box(robot), rail = box(runners);
  assert.ok(closed.min.x > box(front).max.x && closed.max.x < 30.63);
  assert.ok(Math.abs(closed.min.y - box(tray.getObjectByName('Taca_Thermomix')).max.y) < .001);
  assert.equal(fascia()?.ref,front);
  home.toggleDoor(fascia());
  home.animate(.45);
  assert.ok(front.userData.progress > 0 && front.userData.progress < 1);
  assert.equal(tray.userData.progress,0);
  home.toggleDoor(fascia());
  home.animate(.6);
  assert.equal(front.userData.progress,0);
  home.toggleDoor(fascia());
  for (let i=0;i<140;i++) {
    home.animate(1/60);
    if (tray.userData.progress) assert.ok(box(front).min.y > closed.max.y);
  }
  assert.equal(tray.userData.progress,1);
  assert.ok(Math.abs(box(robot).min.x - closed.min.x + .58) < .0001);
  assert.ok(Math.abs(box(runners).min.x - rail.min.x + .29) < .0001);
  assert.equal(bowl()?.ref,tray);
  assert.equal(aim(29.75,.885,-3.54)?.ref,tray);
  home.toggleDoor(bowl());
  home.animate(.5);
  assert.equal(front.userData.progress,1);
  const mid = tray.userData.progress;
  assert.ok(mid > 0 && mid < 1);
  home.toggleDoor(fascia());
  home.animate(.2);
  assert.ok(tray.userData.progress > mid);
  home.toggleDoor(fascia());
  for (let i=0;i<140;i++) {
    home.animate(1/60);
    if (front.userData.progress < 1) assert.equal(tray.userData.progress,0);
  }
  assert.equal(front.userData.progress,0);
  assert.ok(box(robot).equals(closed) && box(runners).equals(rail));
  assert.equal(bowl()?.ref,front);
});

test('cabinet state survives a reload, independently of doors and furniture', async () => {
  let saved = JSON.stringify({doors:{Drzwi_03:true}});
  globalThis.localStorage = {getItem: () => saved, setItem: (_, value) => saved = value};
  try {
    const home = await loadModel();
    const names = ['Witryna_01','RTV_02','KuchniaGora_08','Wyspa_Szuflada','WitrynkaDziecieca_01','SzafaHol_06','SzafkaUmywalkowa_01'];
    for (const name of names) home.toggleDoor({kind:'cabinet',ref:home.root.getObjectByName(name)});
    home.toggleDoor({kind:'cabinet',ref:home.root.getObjectByName('Thermomix_Front')});
    names.push('Thermomix_Front','Thermomix_Taca');
    const restored = await loadModel();
    assert.equal(restored.root.getObjectByName('Drzwi_03').userData.progress,1);
    for (const panel of restored.cabinets)
      assert.equal(panel.userData.progress,Number(names.includes(panel.name)),panel.name);
    const frame = restored.root.getObjectByName('Panel_Witryna_01');
    const metal = frame.children.find(part => part.material.name === '*72');
    assert.ok(metal.geometry.index.count >= 48*4*6, 'preserve both curved edges of the arch');
  } finally { delete globalThis.localStorage; }
});

test('wardrobe drawer opens both covers and retracts before either leaf closes', async () => {
  const home = await loadModel();
  const toggle = ref => home.toggleDoor({kind:'cabinet',ref});
  const tray = home.root.getObjectByName('SzufladaHol');
  const left = home.root.getObjectByName('SzafaHol_03');
  const right = home.root.getObjectByName('SzafaHol_04');
  assert.equal(approach(home,tray),undefined);
  toggle(left);
  home.animate(2);
  toggle(tray);
  home.animate(.1);
  assert.ok(right.userData.progress > 0);
  assert.equal(tray.userData.progress,0);
  home.animate(2);
  home.animate(2);
  assert.equal(tray.userData.progress,1);
  toggle(right);
  home.animate(.1);
  assert.equal(right.userData.progress,1);
  assert.ok(tray.userData.progress < 1);
  home.animate(2);
  home.animate(2);
  assert.equal(right.userData.progress,0);
  assert.equal(tray.userData.progress,0);
  assert.equal(left.userData.progress,1);
});

test('desk drawer clears the backrest of the movable office chair', async () => {
  const home = await loadModel();
  const chair = home.root.getObjectByName('Fotel_biurowy');
  assert.equal(chair.userData.kind,'furniture');
  const drawer = home.root.getObjectByName('SzufladaBiurka_01');
  home.toggleDoor({kind:'cabinet',ref:drawer});
  home.animate(2);
  chair.traverse(mesh => {
    if (!mesh.isMesh) return;
    const box = new T.Box3().setFromObject(mesh,true);
    if (box.min.y > .45) assert.ok(!drawer.userData.bounds.intersectsBox(box),mesh.name);
  });
  home.toggleDoor({kind:'cabinet',ref:drawer});
  home.animate(2);
  const eye = new T.Vector3(43.27,1.58,-8.65);
  const direction = chair.position.clone().setY(.4).sub(eye).normalize();
  const seat = home.pick(new T.Raycaster(eye,direction,0,2.6));
  assert.equal(seat?.ref.name,chair.name);
  assert.ok(home.grab(seat));
  assert.ok(home.moveHeld(eye,43.25,-8,.14));
  home.release();
});
