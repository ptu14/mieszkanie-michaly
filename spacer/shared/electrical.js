import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { points, circuits, ceiling } from '../model/electrical.js';

const FLOOR = .03;
const TOP = ceiling - .03;
const panelColor = '#f4f1ea';
const world = (x, y, h) => new T.Vector3(x, h, -y);
const colorOf = point => point.kind === 'panel' && point.circuit === 'TM2' ? panelColor : circuits[point.circuit].color;

// Tree of straight runs from the source, always joining the closest
// unconnected point next. The drawing has no routes, so this is a guess.
function tree(source, nodes) {
  const done = [source], left = [...nodes], runs = [];
  while (left.length) {
    let best = null;
    for (const [i, node] of left.entries()) {
      for (const from of done) {
        const distance = Math.hypot(node[0] - from[0], node[1] - from[1]);
        if (!best || distance < best.distance) best = {i, from, distance};
      }
    }
    const [node] = left.splice(best.i, 1);
    runs.push([best.from, node]);
    done.push(node);
  }
  return runs;
}

// Cable runs as [circuit, from, to] in plan coordinates [x, y, h].
// Lighting and the air conditioner feed from the ceiling, other circuits
// through the floor. Every wall point has a vertical drop in the wall above
// or below it. Treat these strips as places not to drill.
export function routes() {
  const out = [];
  const byId = Object.fromEntries(points.map(point => [point.id, point]));
  const board = byId.R01.at, telecom = byId.R02.at;
  const add = (circuit, a, b) => out.push([circuit, a, b]);
  const flat = ([x, y], h) => [x, y, h];
  add('TM2', [board[0], board[1], FLOOR], [board[0], board[1], TOP]);
  add('TT', [telecom[0], telecom[1], FLOOR], telecom);

  const lights = points.filter(point => point.kind === 'light');
  for (const [a, b] of tree(board, lights.map(point => point.at))) add('1E', flat(a, TOP), flat(b, TOP));
  for (const point of points.filter(p => p.kind === 'switch' || p.kind === 'wall-light')) {
    add('1E', point.at, flat(point.at, TOP));
    if (point.kind !== 'switch') continue;
    // A double switch such as "km" drives the lights "k" and "m".
    const fixtures = points.filter(p => p.kind === 'light' || p.kind === 'wall-light');
    const exact = fixtures.some(p => p.group === point.group);
    for (const letter of exact ? [point.group] : [...point.group]) {
      const targets = fixtures.filter(p => p.group === letter);
      if (!targets.length) continue;
      const near = targets.reduce((a, b) => Math.hypot(a.at[0] - point.at[0], a.at[1] - point.at[1]) <= Math.hypot(b.at[0] - point.at[0], b.at[1] - point.at[1]) ? a : b);
      add('1E', flat(point.at, TOP), flat(near.at, TOP));
    }
  }
  for (const circuit of Object.keys(circuits)) {
    if (circuit === '1E') continue;
    const fed = points.filter(point => point.circuit === circuit && point.kind !== 'panel');
    if (!fed.length) continue;
    const ceilingFed = circuits[circuit].ceiling;
    const level = ceilingFed ? TOP : FLOOR;
    const source = circuit === 'TT' ? telecom : board;
    for (const point of fed) add(circuit, point.at, flat(point.at, level));
    for (const [a, b] of tree(source, fed.map(point => point.at))) add(circuit, flat(a, level), flat(b, level));
  }
  return out.filter(([, a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > .005);
}

function plate(width, height, depth = .012) {
  return new T.BoxGeometry(width, height, depth);
}

function paint(geometry, color) {
  const c = new T.Color(color);
  const count = geometry.attributes.position.count;
  geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(count * 3).map((_, i) => c.toArray()[i % 3]), 3));
  return geometry.index ? geometry.toNonIndexed() : geometry;
}

// Marker parts in a local frame: x along the wall, y up, z out of the wall.
function marker(point) {
  const color = colorOf(point), dark = '#202722', parts = [];
  const add = (geometry, tint, x = 0, y = 0, z = 0) => parts.push(paint(geometry, tint).translate(x, y, z));
  if (point.kind === 'socket' || point.kind === 'data') {
    const count = point.count ?? 1, step = .085;
    add(plate(step * count + .02, .1), color);
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * step;
      if (point.kind === 'data') add(plate(.034, .026, .004), dark, x, 0, .008);
      else add(new T.CylinderGeometry(.027, .027, .004, 20).rotateX(Math.PI / 2), dark, x, 0, .008);
    }
  } else if (point.kind === 'switch') {
    add(plate(.09, .09), color);
    add(plate(.05, .016, .004), dark, 0, 0, .008);
  } else if (point.kind === 'panel') {
    const big = point.short === 'TM2';
    add(plate(big ? .32 : .28, big ? .42 : .3, .03), color);
    add(plate(big ? .26 : .22, .012, .004), dark, 0, big ? .08 : .04, .017);
    add(plate(big ? .26 : .22, .012, .004), dark, 0, big ? -.06 : -.04, .017);
  } else if (point.kind === 'wall-light') {
    add(new T.CylinderGeometry(.065, .065, .03, 24).rotateX(Math.PI / 2), color);
    add(new T.CylinderGeometry(.03, .03, .004, 16).rotateX(Math.PI / 2), '#fffaf0', 0, 0, .017);
  } else if (point.kind === 'intercom') {
    add(plate(.1, .2), color);
    add(plate(.06, .05, .004), dark, 0, .04, .008);
  } else {
    add(plate(.1, .1), color);
    add(new T.CylinderGeometry(.02, .02, .004, 16).rotateX(Math.PI / 2), dark, 0, 0, .008);
  }
  return parts;
}

function ceilingMarker(point) {
  const color = colorOf(point);
  const ring = paint(new T.RingGeometry(.055, .095, 32).rotateX(Math.PI / 2), color);
  const disc = paint(new T.CircleGeometry(.03, 20).rotateX(Math.PI / 2), color);
  const cross = [Math.PI / 4, -Math.PI / 4].map(angle =>
    paint(new T.BoxGeometry(.26, .006, .012).rotateY(angle), color));
  return [ring, disc, ...cross];
}

// Wall frame for a point: the marker faces the room along its normal.
function frame(point) {
  const [nx, ny] = point.normal;
  const out = new T.Vector3(nx, 0, -ny);
  const position = world(...point.at).addScaledVector(out, .012);
  const matrix = new T.Matrix4().lookAt(new T.Vector3(), out, new T.Vector3(0, 1, 0));
  // lookAt points -z at the target. Turn the frame so +z leaves the wall.
  matrix.multiply(new T.Matrix4().makeRotationY(Math.PI));
  return matrix.setPosition(position);
}

function labelText(point) {
  if (point.kind === 'panel') return point.short;
  const name = point.short ?? (point.group ? point.group : point.count ? point.count + '×' : '');
  return point.circuit === 'TT' || point.circuit === 'PE' || point.circuit === 'JWK' ? name : `${point.circuit} ${name}`.trim();
}

function labels() {
  const cell = [256, 64], columns = 8, rows = Math.ceil(points.length / columns);
  const canvas = document.createElement('canvas');
  canvas.width = cell[0] * columns;
  canvas.height = T.MathUtils.ceilPowerOfTwo(cell[1] * rows);
  const context = canvas.getContext('2d');
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const quads = [];
  for (const [i, point] of points.entries()) {
    const x = (i % columns) * cell[0], y = Math.floor(i / columns) * cell[1];
    const text = labelText(point);
    context.font = '600 40px system-ui, sans-serif';
    const width = Math.min(cell[0] - 8, context.measureText(text).width + 34);
    context.fillStyle = '#151b17e6';
    context.beginPath();
    context.roundRect(x + (cell[0] - width) / 2, y + 6, width, cell[1] - 12, 14);
    context.fill();
    context.fillStyle = colorOf(point);
    context.fillText(text, x + cell[0] / 2, y + cell[1] / 2 + 1);
    const size = [width / cell[1] * .045, .045];
    const quad = new T.PlaneGeometry(...size);
    const uv = quad.attributes.uv;
    const u0 = (x + (cell[0] - width) / 2) / canvas.width, u1 = (x + (cell[0] + width) / 2) / canvas.width;
    const v1 = 1 - y / canvas.height, v0 = 1 - (y + cell[1]) / canvas.height;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) ? u1 : u0, uv.getY(j) ? v1 : v0);
    if (point.normal) {
      const lift = point.kind === 'panel' ? (point.short === 'TM2' ? .26 : .2) : .09;
      quad.translate(0, lift, .014).applyMatrix4(frame(point));
    } else {
      quad.rotateX(Math.PI / 2).translate(0, 0, .14).translate(...world(...point.at, TOP - .01).toArray());
    }
    quads.push(quad);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return {geometry: mergeGeometries(quads), texture};
}

// Visible parts draw solid. Hidden parts show through as a faint x-ray.
function layered(geometry, options, ghost, order, sided = false) {
  const group = new T.Group();
  const solid = new T.MeshBasicMaterial({...options, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false});
  const xray = new T.MeshBasicMaterial({...options, transparent: true, opacity: ghost * (options.opacity ?? 1),
    depthTest: false, depthWrite: false, toneMapped: false});
  // Fade the x-ray with distance so other rooms do not crowd the view.
  // A wall point seen from behind its wall belongs to the next room.
  const fade = (material, distance) => material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying float vFade;${sided ? '\nattribute vec3 facing;\nattribute vec3 anchor;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvFade = ${distance ? 'clamp(1.0 - (-mvPosition.z - 3.0) / 4.0, .12, 1.0)' : '1.0'};` +
        (sided ? '\nif (dot(cameraPosition - anchor, facing) < 0.0) vFade *= .2;' : ''));
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFade;')
      .replace('#include <opaque_fragment>', 'diffuseColor.a *= vFade;\n#include <opaque_fragment>');
  };
  fade(xray, true);
  if (sided) fade(solid, false);
  // The closures share their source text, so give each variant its own program.
  xray.customProgramCacheKey = () => 'electrical-xray-' + sided;
  solid.customProgramCacheKey = () => 'electrical-solid-' + sided;
  for (const [material, offset] of [[xray, 0], [solid, 1]]) {
    const mesh = new T.Mesh(geometry, material);
    mesh.renderOrder = order + offset;
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    group.add(mesh);
  }
  return group;
}

function strip(a, b, width) {
  const start = world(...a), end = world(...b);
  const length = start.distanceTo(end);
  const geometry = new T.BoxGeometry(width, width, length);
  const matrix = new T.Matrix4().lookAt(start, end, Math.abs(end.y - start.y) > length * .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0));
  return geometry.applyMatrix4(matrix.setPosition(start.clone().add(end).multiplyScalar(.5)));
}

export function electrical() {
  const group = new T.Group();
  group.name = 'Elektryka';
  group.visible = false;
  const markers = [];
  for (const point of points) {
    const parts = point.normal ? marker(point).map(part => part.applyMatrix4(frame(point))) :
      ceilingMarker(point).map(part => part.translate(...world(...point.at, TOP).toArray()));
    const facing = point.normal ? [point.normal[0], 0, -point.normal[1]] : [0, 0, 0];
    const anchor = (point.normal ? world(...point.at) : world(...point.at, TOP)).toArray();
    const fill = (part, value) => new T.BufferAttribute(new Float32Array(part.attributes.position.count * 3).map((_, i) => value[i % 3]), 3);
    markers.push(...parts.map(part => {
      part.deleteAttribute('uv');
      part.deleteAttribute('normal');
      part.setAttribute('facing', fill(part, facing));
      part.setAttribute('anchor', fill(part, anchor));
      return part;
    }));
  }
  group.add(layered(mergeGeometries(markers), {vertexColors: true}, .55, 12, true));
  const cables = routes().map(([circuit, a, b]) => {
    const vertical = Math.hypot(a[0] - b[0], a[1] - b[1]) < .01;
    const color = circuit === 'TM2' ? panelColor : circuits[circuit].color;
    const geometry = paint(strip(a, b, vertical ? .018 : .012), color);
    geometry.deleteAttribute('uv');
    geometry.deleteAttribute('normal');
    return geometry;
  });
  group.add(layered(mergeGeometries(cables), {vertexColors: true, opacity: .8}, .45, 10));
  const text = labels();
  group.add(layered(text.geometry, {map: text.texture}, .7, 14));

  const spheres = points.map(point => {
    const center = point.normal ? world(...point.at) : world(...point.at, TOP);
    return {point, sphere: new T.Sphere(center, point.kind === 'panel' ? .25 : .12)};
  });
  const hit = new T.Vector3();
  return {
    group,
    get visible() { return group.visible; },
    toggle(state = !group.visible) { group.visible = state; return state; },
    // The nearest point under the ray, seen through walls and furniture.
    pick(ray, far = 7) {
      let best = null;
      for (const {point, sphere} of spheres) {
        if (!ray.intersectSphere(sphere, hit)) continue;
        const distance = hit.distanceTo(ray.origin);
        if (distance < far && (!best || distance < best.distance)) best = {point, distance};
      }
      return best?.point ?? null;
    }
  };
}

export function describe(point) {
  const circuit = circuits[point.circuit]?.name;
  const height = point.normal ? ` · ${Math.round(point.at[2] * 100)} cm` : ' · sufit';
  return `${point.id} · ${point.label}${circuit ? ' · ' + point.circuit : ''}${height}${point.note ? ' · ' + point.note : ''}`;
}
