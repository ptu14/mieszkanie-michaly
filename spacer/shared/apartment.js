import * as T from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';

export const showThermomix = new URLSearchParams(globalThis.location?.search).get('pokaz') === 'thermomix';
export const start = showThermomix
  ? {x: 29, z: -4.01, yaw: -2.19, pitch: -.36}
  : {x: 30.17, z: -7.95, yaw: 2.65, pitch: -.23};
export const turnStep = Math.PI / 12;
const storageKey = 'mieszkanie-interaktywne-v1';

export function resetLayout() {
  try { localStorage.removeItem(storageKey); } catch {}
  location.reload();
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Nie można pobrać ${url} (HTTP ${response.status}).`);
  return response;
}

export async function loadApartment(base) {
  // The optional single-file desktop export carries the very same assets.
  const embedded = document.querySelector('#asset');
  const [bytes, nav] = await Promise.all([
    download(embedded ? 'data:model/gltf-binary;base64,' + embedded.textContent : base + 'mieszkanie.glb')
      .then(response => response.arrayBuffer()),
    embedded ? JSON.parse(document.querySelector('#navigation').textContent)
      : download(base + 'navigation.json').then(response => response.json())
  ]);
  const {scene} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes, '');
  return new Apartment(scene, nav);
}

const body = new T.Sphere(new T.Vector3(), .16);
const hitPoint = new T.Vector3();
const previous = new T.Vector3();
const nearest = new T.Vector3();
function footprint(item, x, z, angle) {
  const [width, depth] = item.userData.footprint;
  const box = new OBB();
  box.center.set(x, 0, z);
  box.halfSize.set(width / 2, 1, depth / 2);
  box.rotation.setFromMatrix4(new T.Matrix4().makeRotationY(angle));
  return box;
}

export class Apartment {
  doors = [];
  cabinets = [];
  #openings = [];
  furniture = [];
  held = null;
  #meshes = [];
  #candidates = [];
  #interiors = new Map();
  #covers = new Map();
  #trays = new Map();
  #runners = new Map();
  #moving = new Map();
  #fixed = [];
  #walls = [];
  #ray = new T.Raycaster();
  #boxes = new Map();
  #nav;
  #cells;

  constructor(root, nav) {
    this.root = root;
    this.#nav = nav;
    this.#cells = Uint8Array.from(atob(nav.data), ch => ch.charCodeAt(0));
    this.#ray.firstHitOnly = true;
    root.updateMatrixWorld(true);
    root.traverse(node => {
      const data = node.userData;
      if (data.kind === 'door' || data.kind === 'cabinet') {
        data.openAngle = T.MathUtils.degToRad(data.angle ?? 0);
        data.axis ??= 'y';
        data.anchor = node.position.clone();
        data.travel = new T.Vector3(data.slide?.[0] ?? 0, data.rise ?? 0, data.slide?.[1] ?? 0);
        data.target = data.progress = 0;
        // The hinge, rather than the centre of the door, is the origin.
        // Imported leaves may have rotated local axes. Use their actual vertices
        // so neither the collision volume nor the closing target reaches past them.
        data.recess = new T.Box3().setFromObject(node, true);
        data.closed = new OBB().fromBox3(data.recess);
        data.closed.center.sub(node.position);
        data.bounds = new T.Box3();
        this.#openings.push(node);
        if (data.kind === 'door') this.doors.push(node);
        else this.cabinets.push(node);
      } else if (data.kind === 'furniture') {
        this.furniture.push(node);
      } else return;
      node.traverse(child => {
        if (child.userData.travelRatio != null) {
          this.#runners.set(node, {child, start:child.position.clone()});
        }
        if (!child.isMesh) return;
        this.#moving.set(child, node);
        if (data.kind === 'cabinet' && !data.linked && !data.rise &&
            /^(Dno szuflady|Korpus satynowy|Okucia niklowane|Wnętrze lodówki|Uszczelka lodówki|Szuflada lodówki|Stal lodówki)$/.test(child.material.name)) {
          if (!this.#interiors.has(node)) this.#interiors.set(node, []);
          this.#interiors.get(node).push(child);
        }
      });
    });
    for (const tray of this.cabinets) {
      if (!tray.userData.behind) continue;
      const covers = tray.userData.behind.split(' ').map(name => root.getObjectByName(name));
      this.#covers.set(tray, covers);
      for (const leaf of covers) this.#trays.set(leaf, tray);
      if (tray.userData.linked) {
        // Skip the high-detail appliance behind its opaque front on Quest.
        const hidden = this.#interiors.get(covers[0]) ?? [];
        tray.traverse(child => { if (child.isMesh) hidden.push(child); });
        this.#interiors.set(covers[0], hidden);
      }
    }
    this.#meshes = [...this.#moving.keys()];
    root.traverse(mesh => {
      if (!mesh.isMesh) return;
      const geometry = mesh.geometry;
      if (geometry.index?.count > 300 && !geometry.boundsTree) {
        geometry.boundsTree = new MeshBVH(geometry);
      }
      mesh.raycast = acceleratedRaycast;
      if (!this.#moving.has(mesh) && !mesh.material.transparent) this.#fixed.push(mesh);
    });
    this.#walls = this.#fixed.concat(this.#meshes.filter(mesh => this.#moving.get(mesh).userData.kind !== 'furniture'));
    if (!this.doors.length || !this.furniture.length) {
      throw new Error('Model nie zawiera interaktywnych drzwi i mebli.');
    }
    this.#restore();
    root.updateMatrixWorld(true);
  }

  #restore() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
    for (const node of this.#openings) {
      const group = node.userData.kind === 'door' ? saved?.doors : saved?.cabinets;
      node.userData.target = group?.[node.name] === true ? 1 : 0;
      const covers = this.#covers.get(node);
      if (covers) {
        const clear = covers.every(leaf => group?.[leaf.name] === true);
        if (!clear || node.userData.linked) node.userData.target = Number(clear);
      }
      this.#setOpening(node, node.userData.target);
    }
    for (const item of this.furniture) {
      // The previous walkthrough called the potted plant "Krzesto".
      const state = saved?.furniture?.[item.name] ??
        (item.name === 'Roslina' ? saved?.furniture?.Krzesto : null);
      if (Array.isArray(state?.position) && state.position.length === 3 &&
          state.position.every(Number.isFinite) && Number.isFinite(state.rotation) &&
          this.#clear(state.position[0], state.position[2])) {
        item.position.fromArray(state.position).setY(0);
        item.rotation.y = state.rotation;
      }
      this.#boxes.set(item, footprint(item, item.position.x, item.position.z, item.rotation.y));
    }
  }

  #save() {
    const state = {doors: {}, cabinets: {}, furniture: {}};
    for (const item of this.cabinets) state.cabinets[item.name] = Boolean(item.userData.target);
    for (const door of this.doors) state.doors[door.name] = Boolean(door.userData.target);
    for (const item of this.furniture) {
      state.furniture[item.name] = {position: item.position.toArray(), rotation: item.rotation.y};
    }
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  }

  #clear(x, z) {
    const {x: left, y, step, width, height} = this.#nav;
    const i = Math.round((x - left) / step);
    const j = Math.round((-z - y) / step);
    return i >= 0 && i < width && j >= 0 && j < height && this.#cells[j * width + i] === 1;
  }

  spawn() {
    // A previous session may have left furniture at the starting point.
    if (this.canStand(start.x, start.z)) return start;
    for (let radius = .1; radius <= 2; radius += .1) {
      for (let i = 0; i < 32; i++) {
        const x = start.x + radius * Math.cos(i * Math.PI / 16);
        const z = start.z + radius * Math.sin(i * Math.PI / 16);
        if (this.canStand(x, z)) return {x, z, yaw: start.yaw};
      }
    }
    return start;
  }

  canStand(x, z, from) {
    if (!this.#clear(x, z)) return false;
    body.center.set(x, 0, z);
    for (const [item, box] of this.#boxes) {
      if (item === this.held) continue;
      body.center.y = T.MathUtils.clamp(box.center.y,0,1.7);
      if (!box.intersectsSphere(body)) continue;
      // If a panel swung into the viewer, allow a step back out of it.
      if (from && item.userData.kind === 'cabinet') {
        previous.set(from.x,body.center.y,from.z);
        const distance = box.clampPoint(previous,nearest).distanceToSquared(previous);
        if (box.clampPoint(body.center,nearest).distanceToSquared(body.center) >= distance) continue;
      }
      return false;
    }
    return true;
  }

  // Move a world-space point, sliding along walls. Short steps prevent tunnelling.
  walk(point, yaw, side, forward, distance) {
    const length = Math.max(1, Math.hypot(side, forward));
    const steps = Math.max(1, Math.ceil(distance / .04));
    const speed = distance / length / steps;
    const dx = (side * Math.cos(yaw) - forward * Math.sin(yaw)) * speed;
    const dz = -(forward * Math.cos(yaw) + side * Math.sin(yaw)) * speed;
    for (let i = 0; i < steps; i++) {
      if (this.canStand(point.x + dx, point.z,point)) point.x += dx;
      if (this.canStand(point.x, point.z + dz,point)) point.z += dz;
    }
  }

  pick(ray) {
    if (this.held) return null;
    ray.firstHitOnly = true;
    this.#candidates.length = 0;
    for (const [mesh,node] of this.#moving) {
      if (!mesh.visible || !node.visible) continue;
      if (!node.userData.bounds || ray.ray.intersectsBox(node.userData.bounds)) this.#candidates.push(mesh);
    }
    const hit = ray.intersectObjects(this.#candidates, false)[0];
    let ref = this.#moving.get(hit?.object);
    let distance = hit?.distance ?? ray.far;
    // At full opening the narrow edge can be hard to aim at. A click
    // through the original doorway also closes that cabinet.
    for (const cabinet of this.cabinets) {
      const {target, travel, recess} = cabinet.userData;
      if (!cabinet.visible || !target || travel.x || travel.z || !ray.ray.intersectBox(recess,hitPoint)) continue;
      if (ref && this.#trays.get(cabinet) === ref) continue;
      const d = ray.ray.origin.distanceTo(hitPoint);
      if (d >= ray.near && d < distance) {
        ref = cabinet;
        distance = d;
      }
    }
    if (!ref) return null;
    this.#ray.ray.copy(ray.ray);
    this.#ray.far = distance - .005;
    if (this.#ray.intersectObjects(this.#fixed, false).length) return null;
    return {ref, kind: ref.userData.kind, distance};
  }

  toggleDoor(target) {
    if (this.held || (target?.kind !== 'door' && target?.kind !== 'cabinet')) return;
    // A linked pull-out has one control on the fascia, appliance and tray.
    const ref = target.ref.userData.linked ? this.#covers.get(target.ref)[0] : target.ref;
    const data = ref.userData;
    data.target = 1 - data.target;
    // Both leaves must clear the full width of a wardrobe drawer. Closing
    // either one retracts the tray before the leaf starts to rotate.
    const tray = this.#trays.get(ref);
    if (tray && (!data.target || tray.userData.linked)) tray.userData.target = data.target;
    if (data.target) {
      for (const cover of this.#covers.get(ref) ?? []) cover.userData.target = 1;
    }
    this.#save();
  }

  #setOpening(node, phase) {
    const data = node.userData;
    data.phase = phase;
    const progress = data.duration ? T.MathUtils.smoothstep(phase, 0, 1) : phase;
    data.progress = progress;
    node.rotation[data.axis] = progress * data.openAngle;
    node.position.copy(data.anchor).addScaledVector(data.travel, progress);
    const runner = this.#runners.get(node);
    if (runner) {
      // The centre channels ride inside the moving tray's coordinate system.
      runner.child.position.copy(runner.start).addScaledVector(data.travel, (runner.child.userData.travelRatio-1)*progress);
    }
    node.updateMatrixWorld(true);
    data.bounds.copy(data.recess).translate(nearest.copy(data.anchor).negate()).applyMatrix4(node.matrix);
    // Opaque fronts fully enclose the hardware and drawer boxes at rest.
    for (const mesh of this.#interiors.get(node) ?? []) mesh.visible = progress > 0;
    // Closed millwork is already in the static navigation grid. The upper
    // cupboards above head height don't obstruct the floor when open.
    const box = data.closed.clone();
    box.center.applyMatrix4(node.matrix);
    if (data.kind === 'cabinet' && (!progress || data.bounds.min.y > 1.85)) {
      this.#boxes.delete(node);
      return;
    }
    box.rotation.setFromMatrix4(node.matrix);
    this.#boxes.set(node, box);
  }

  animate(dt) {
    let changed = false;
    for (const node of this.#openings) {
      const {target,phase,duration} = node.userData;
      if (phase === target) continue;
      if (target && this.#covers.get(node)?.some(cover => cover.userData.progress < 1)) continue;
      if (!target && this.#trays.get(node)?.userData.progress) continue;
      const next = duration ? T.MathUtils.clamp(phase + (target ? dt : -dt)/duration, 0, 1)
        : T.MathUtils.damp(phase, target, 9, dt);
      this.#setOpening(node, Math.abs(next - target) < .0001 ? target : next);
      changed = true;
    }
    return changed;
  }

  grab(target) {
    if (this.held || target?.kind !== 'furniture') return false;
    this.held = target.ref;
    return true;
  }

  // Both input modes propose a floor pose. Keep the last valid pose on a miss.
  moveHeld(viewer, x, z, angle = this.held.rotation.y) {
    const box = footprint(this.held, x, z, angle);
    body.center.set(viewer.x, 0, viewer.z);
    if (box.intersectsSphere(body)) return false;
    for (const [item, other] of this.#boxes) {
      if (item !== this.held && box.intersectsOBB(other)) return false;
    }
    const {x: w, z: d} = box.halfSize;
    const nx = Math.ceil(2 * w / this.#nav.step), nz = Math.ceil(2 * d / this.#nav.step);
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let i = 0; i <= nx; i++) {
      for (let j = 0; j <= nz; j++) {
        const u = w * (2 * i / nx - 1), v = d * (2 * j / nz - 1);
        if (!this.#clear(x + u*c + v*s, z - u*s + v*c)) return false;
      }
    }
    // A valid floor on the far side of a wall is still out of reach.
    const {origin, direction} = this.#ray.ray;
    origin.set(viewer.x, 1.15, viewer.z);
    direction.set(x - viewer.x, 0, z - viewer.z);
    this.#ray.far = direction.length();
    direction.normalize();
    if (this.#ray.intersectObjects(this.#walls, false).length) return false;
    this.held.position.set(x, 0, z);
    this.held.rotation.y = angle;
    this.held.updateMatrixWorld(true);
    this.#boxes.set(this.held, box);
    return true;
  }

  release() {
    if (!this.held) return;
    this.held = null;
    this.#save();
  }
}
