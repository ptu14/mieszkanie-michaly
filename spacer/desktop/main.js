import { loadLighting, lightScene } from '../shared/lighting.js';
import * as T from 'three';
import { loadApartment, start as spawn, turnStep, resetLayout, showThermomix } from '../shared/apartment.js';
import { applianceDemo } from './appliance-demo.js';
import { createFinishes } from '../shared/finishes.js';
import { finishPanel, focusFinish } from '../shared/finish-panel.js';
import { electrical, describe } from '../shared/electrical.js';
import { circuits } from '../model/electrical.js';

import { mirrors, television } from '../shared/mirrors.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const canvas = document.querySelector('canvas');
const menu = document.querySelector('section');
const play = document.querySelector('#play');
let home, palette, demo;
const camera = new T.PerspectiveCamera(69, 1, .06, 26);
camera.rotation.order = 'YXZ';
camera.position.set(spawn.x, 1.58, spawn.z);
camera.rotation.set(spawn.pitch, spawn.yaw, 0);
const scene = new T.Scene();
let toggleLight;
const keys = new Set();
let active = false;
let composer;
let renderer;
const hint = document.querySelector('#status');
const action = document.querySelector('#action');
const crosshair = document.querySelector('#crosshair');
const tools = document.querySelector('#tools');
const interactButton = document.querySelector('#interact');
const grabButton = document.querySelector('#grab');
const rotateButton = document.querySelector('#rotate');
const electricButton = document.querySelector('#electric');
const electricMenu = document.querySelector('#show-electric');
const legend = document.querySelector('#legend');
const wiring = electrical();
legend.querySelector('ul').innerHTML = [['TM2', {name: 'Tablica mieszkaniowa i jej pion', color: '#f4f1ea'}], ...Object.entries(circuits)]
  .map(([id, {name, color}]) => `<li><i style="background:${color}"></i><b>${id}</b> ${name}</li>`).join('');
scene.add(wiring.group);
const raycaster = new T.Raycaster();
raycaster.far = 2.6;
const selectionBox = new T.Box3Helper(new T.Box3(), 0xf0b45b);
selectionBox.visible = false;
scene.add(selectionBox);
let target = null;
let angle = 0;
let reach = 1.15;
let pendingLock = false;
let dragId = null;
let dragged = false;
let previousX = 0, previousY = 0;

function pause() {
  if (palette?.active() || demo?.active()) return;
  pendingLock = false;
  active = false;
  keys.clear();
  if (dragId !== null && canvas.hasPointerCapture(dragId)) canvas.releasePointerCapture(dragId);
  dragId = null;
  if (home?.held) placeFurniture();
  menu.hidden = false;
  hint.hidden = true;
  action.hidden = true;
  crosshair.hidden = true;
  tools.hidden = true;
  selectionBox.visible = false;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
}
function enter(locked) {
  pendingLock = false;
  active = true;
  menu.hidden = true;
  hint.hidden = locked;
  action.hidden = false;
  crosshair.hidden = false;
  tools.hidden = false;
  canvas.focus({preventScroll:true});
  play.textContent = 'Wróć do spaceru';
}
function lockFailed() {
  if (pendingLock && document.pointerLockElement !== canvas) enter(false);
}
function requestLook() {
  if (play.disabled || active || pendingLock || palette?.active() || demo?.active()) return;
  canvas.focus({preventScroll:true});
  pendingLock = true;
  try {
    canvas.requestPointerLock()?.catch(lockFailed);
  } catch {
    lockFailed();
  }
}
play.onclick = requestLook;
canvas.addEventListener('click', () => {
  if (active && !dragged) activateTarget();
  else if (!active) requestLook();
  dragged = false;
});
document.addEventListener('pointerlockerror',lockFailed);
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas) enter(true);
  else if (active) pause();
});
window.addEventListener('blur', pause);
window.addEventListener('keydown', e => {
  if (!active) return;
  if (e.code === 'KeyK' && !e.repeat) return palette.show();
  if (e.code === 'KeyL' && !e.repeat) toggleLight();
  if (e.code === 'KeyX' && !e.repeat) toggleElectric();
  if (e.code === 'Escape') return pause();
  if (e.repeat) return;
  if (e.code === 'KeyE') activateTarget();
  if (e.code === 'KeyG') toggleGrab();
  if (e.code === 'KeyR') rotateHeld();
  if (['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
    e.preventDefault(); keys.add(e.code);
  }
});
window.addEventListener('keyup', e => keys.delete(e.code));
function look(dx,dy) {
  camera.rotation.y -= dx * .002;
  camera.rotation.x = T.MathUtils.clamp(camera.rotation.x - dy * .002, -1.48, 1.48);
}
document.addEventListener('mousemove', e => {
  if (active && document.pointerLockElement === canvas) look(e.movementX,e.movementY);
});
canvas.addEventListener('pointerdown', e => {
  if (!active || document.pointerLockElement || !e.isPrimary || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  dragId = e.pointerId;
  dragged = false;
  previousX = e.clientX;
  previousY = e.clientY;
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== dragId) return;
  if (Math.abs(e.clientX-previousX)+Math.abs(e.clientY-previousY) > 2) dragged = true;
  look(e.clientX - previousX,e.clientY - previousY);
  previousX = e.clientX;
  previousY = e.clientY;
});
canvas.addEventListener('lostpointercapture', () => { dragId = null; });
function move(dt) {
  const down = (...codes) => codes.some(code => keys.has(code)) ? 1 : 0;
  const forward = down('KeyW','ArrowUp') - down('KeyS','ArrowDown');
  const side = down('KeyD','ArrowRight') - down('KeyA','ArrowLeft');
  if (!forward && !side) return;
  home.walk(camera.position, camera.rotation.y, side, forward, 1.65 * dt);
}
function updatePrompt() {
  const held = home.held;
  if (held) {
    action.textContent = `${held.userData.label} · G postaw · R obróć · Kółko zmień odległość`;
    grabButton.textContent = 'G · Postaw';
    grabButton.disabled = false;
    rotateButton.disabled = false;
    interactButton.disabled = true;
    return;
  }
  grabButton.textContent = 'G · Przenieś';
  rotateButton.disabled = true;
  const opens = target?.kind === 'door' || target?.kind === 'cabinet';
  interactButton.disabled = !opens;
  const data = target?.ref.userData;
  const verb = data?.linked ? (data.target ? 'Schowaj' : 'Wysuń') : (data?.target ? 'Zamknij' : 'Otwórz');
  interactButton.textContent = 'E · ' + verb;
  grabButton.disabled = target?.kind !== 'furniture';
  const point = !target && wiring.visible ? wiring.pick(raycaster.ray) : null;
  if (point) action.textContent = describe(point);
  else if (!target) action.textContent = 'Wyceluj w drzwi, szafkę lub mebel';
  else if (opens) {
    action.textContent = `${data.label || 'Drzwi'} · ${verb} · E / klik`;
  } else action.textContent = `${target.ref.userData.label} · G przenieś`;
}
function updateTarget() {
  if (home.held) { updatePrompt(); return; }
  camera.updateMatrixWorld();
  raycaster.setFromCamera(new T.Vector2(0,0),camera);
  target = home.pick(raycaster);
  selectionBox.visible = Boolean(target);
  if (target?.ref.userData.bounds) selectionBox.box.copy(target.ref.userData.bounds);
  else if (target) selectionBox.box.setFromObject(target.ref);
  updatePrompt();
}
function activateTarget() {
  if (!active) return;
  updateTarget();
  home.toggleDoor(target);
  updatePrompt();
}
function toggleGrab() {
  if (!active) return;
  if (home.held) return placeFurniture();
  if (!home.grab(target)) return;
  angle = home.held.rotation.y;
  reach = 1.15;
  target = null;
  selectionBox.visible = false;
  updatePrompt();
}
function placeFurniture() {
  home.release();
  selectionBox.material.color.set(0xf0b45b);
  renderer.shadowMap.needsUpdate = true;
  updateTarget();
}
function rotateHeld() {
  if (!home.held) return;
  angle += turnStep;
  moveHeld();
}
function moveHeld() {
  if (!home.held) return;
  const direction = camera.getWorldDirection(new T.Vector3()).setY(0).normalize();
  const x = camera.position.x + direction.x * reach;
  const z = camera.position.z + direction.z * reach;
  const valid = home.moveHeld(camera.position, x, z, angle);
  selectionBox.visible = true;
  selectionBox.material.color.set(valid ? 0x8be3bd : 0xff815c);
  selectionBox.box.setFromObject(home.held);
}
canvas.addEventListener('wheel', event => {
  if (!active || !home.held) return;
  event.preventDefault();
  reach = T.MathUtils.clamp(reach - event.deltaY * .002, .5, 3);
}, {passive: false});
interactButton.onclick = activateTarget;
grabButton.onclick = toggleGrab;
rotateButton.onclick = rotateHeld;
document.querySelector('#reset').onclick = resetLayout;
function toggleElectric() {
  const shown = wiring.toggle();
  electricButton.setAttribute('aria-pressed', shown);
  electricMenu.setAttribute('aria-pressed', shown);
  legend.hidden = !shown;
  if (active) updateTarget();
}
electricButton.onclick = toggleElectric;
electricMenu.onclick = toggleElectric;
function addMirrors() {
  scene.add(...mirrors(geometry => {
    const mirror = new Reflector(geometry, {
      color:0xf9f8f6,textureWidth:640,textureHeight:640,clipBias:.001,multisample:0
    });
    const reflect = mirror.onBeforeRender;
    mirror.onBeforeRender = function(renderer,scene,view,...args) {
      // Only the main color pass needs a fresh reflection.
      if (view === camera && !scene.overrideMaterial) reflect.call(this,renderer,scene,view,...args);
    };
    return mirror;
  }));
}
async function start() {
  renderer = new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const pmrem = new T.PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  scene.environment = pmrem.fromScene(studio,.045).texture;
  scene.environmentIntensity = .25;
  pmrem.dispose(); studio.dispose();
  const target = new T.WebGLRenderTarget(innerWidth,innerHeight,{
    type:T.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples)
  });
  composer = new EffectComposer(renderer,target);
  composer.addPass(new RenderPass(scene,camera));
  const occlusion = new GTAOPass(scene,camera);
  // Imported SketchUp faces are double-sided in the color pass. The depth
  // pass must see the same faces or it shades objects behind closed walls.
  occlusion.normalMaterial.side = T.DoubleSide;
  occlusion.blendIntensity = .45;
  occlusion.updateGtaoMaterial({radius:.22,samples:12,thickness:.15,scale:1.2,distanceFallOff:1});
  // Keep the x-ray markers out of the ambient occlusion depth.
  const shade = occlusion.render.bind(occlusion);
  occlusion.render = (...args) => {
    const shown = wiring.group.visible;
    wiring.group.visible = false;
    shade(...args);
    wiring.group.visible = shown;
  };
  composer.addPass(occlusion);
  composer.addPass(new OutputPass());
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    composer.setSize(innerWidth,innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    palette?.previewTarget();
    demo?.resize();
  }
  window.addEventListener('resize',resize); resize();
  const [apartment, lighting] = await Promise.all([loadApartment('./model/'), loadLighting('./model/')]);
  home = apartment;
  const origin = home.spawn();
  camera.position.set(origin.x, 1.58, origin.z);
  toggleLight = lightScene(scene, home, lighting, false);
  const finishes = createFinishes(home.root);
  scene.add(home.root);
  renderer.shadowMap.autoUpdate = false;
  television(renderer, scene, home);
  addMirrors();
  const view = camera.clone();
  let resume;
  palette = finishPanel(finishes, {
    open() {
      resume = active;
      pause();
      view.copy(camera);
    },
    preview: (target, panel) => focusFinish(camera, target, panel),
    close() {
      camera.copy(view);
      camera.aspect = innerWidth/innerHeight;
      camera.updateProjectionMatrix();
      if (resume) requestLook();
    }
  });
  demo = applianceDemo(home, camera, menu);
  if (showThermomix && !palette.active()) {
    document.querySelector('#quest')?.setAttribute('href','./vr/?pokaz=thermomix');
    demo.show();
  }
  renderer.shadowMap.needsUpdate = true;
  let previous = performance.now();
  let lastTargetUpdate = 0;
  renderer.setAnimationLoop(time => {
    const elapsed = T.MathUtils.clamp((time-previous)/1000,0,.12);
    if (active) {
      move(elapsed);
      moveHeld();
      if (time-lastTargetUpdate > 100) {
        updateTarget();
        lastTargetUpdate = time;
      }
    }
    if (home.animate(elapsed) || home.held) {
      renderer.shadowMap.needsUpdate = true;
      demo.update();
    }
    previous = time;
    composer.render();
  });
  play.disabled = false; play.textContent = 'Wejdź do mieszkania';
}
if (/OculusBrowser/i.test(navigator.userAgent) && document.querySelector('#quest') && !location.search.includes('desktop')) {
  location.replace('./vr/' + location.search);
} else start().catch(e => { play.textContent = 'Błąd wczytywania modelu'; document.querySelector('#error').textContent = e.message; });
