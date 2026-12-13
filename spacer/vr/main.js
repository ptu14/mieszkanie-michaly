import { television } from '../shared/mirrors.js';
import { addReflections } from './reflections.js';
import { loadLighting, lightScene } from '../shared/lighting.js';
import { visibility } from './visibility.js';
import * as T from 'three';
import { loadApartment, resetLayout, start } from '../shared/apartment.js';
import { createControls } from './controls.js';
import { createFinishes } from '../shared/finishes.js';
import { finishPanel, focusFinish } from '../shared/finish-panel.js';
import { electrical } from '../shared/electrical.js';

const play = document.querySelector('#play');
const status = document.querySelector('#error');
document.querySelector('#reset').onclick = resetLayout;

async function init() {
  const supported = await navigator.xr?.isSessionSupported('immersive-vr').catch(() => false);
  if (!supported) {
    status.textContent = window.isSecureContext
      ? 'Otwórz tę stronę w przeglądarce gogli Meta Quest 3, aby wejść do VR.'
      : 'Tryb VR wymaga HTTPS lub połączenia przez USB z localhost.';
    play.hidden = true;
    document.querySelector('.sharp').hidden = true;
  }
  const renderer = new T.WebGLRenderer({
    canvas: document.querySelector('canvas'), antialias: true, powerPreference: 'high-performance'
  });
  const scene = new T.Scene();
  const rig = new T.Group();
  const camera = new T.PerspectiveCamera(70, 1, .05, 26);
  rig.add(camera);
  scene.add(rig);
  const [home, lighting] = await Promise.all([loadApartment('../model/'), loadLighting('../model/')]);
  const toggleLight = lightScene(scene, home, lighting, true);
  const finishes = createFinishes(home.root);
  const cull = visibility(home.root);
  scene.add(home.root);
  const wiring = electrical();
  scene.add(wiring.group);
  const electricMenu = document.querySelector('#show-electric');
  const toggleElectric = () => electricMenu.setAttribute('aria-pressed', wiring.toggle());
  electricMenu.onclick = () => { toggleElectric(); preview(); };
  television(renderer, scene, home, cull);
  addReflections(renderer, scene, cull);

  const xr = renderer.xr;
  xr.enabled = true;
  xr.setReferenceSpaceType('local-floor');
  const controls = createControls(home, rig, xr, toggleLight, finishes, toggleElectric);
  const palette = finishPanel(finishes, {
    close: preview,
    preview(view, panel) {
      if (xr.isPresenting) return;
      rig.position.set(0,0,0);
      rig.rotation.y = 0;
      rig.updateMatrixWorld(true);
      focusFinish(camera, view, panel);
      cull(camera.position);
      renderer.setSize(innerWidth, innerHeight, false);
      renderer.render(scene, camera);
    }
  });
  function preview() {
    if (xr.isPresenting) return;
    if (palette.active()) return palette.previewTarget();
    camera.clearViewOffset();
    camera.fov = 70;
    const origin = home.spawn();
    cull(origin);
    rig.position.set(origin.x, 0, origin.z);
    rig.rotation.y = start.yaw;
    camera.position.set(0, 1.58, 0);
    camera.rotation.set(start.pitch, 0, 0);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.render(scene, camera);
  }
  preview();
  window.addEventListener('resize', preview);
  if (!supported) return;

  let previous = 0;
  renderer.setAnimationLoop((time, frame) => {
    if (!frame) return;
    const dt = T.MathUtils.clamp((time - previous) / 1000, 0, .05);
    previous = time;
    home.animate(dt);
    cull(controls.update(frame, dt));
    renderer.render(scene, camera);
  });

  function ready() {
    play.disabled = false;
    play.textContent = 'Wejdź do VR';
  }
  xr.addEventListener('sessionend', () => {
    previous = 0;
    preview();
    ready();
  });
  play.onclick = async () => {
    play.disabled = true;
    status.textContent = '';
    const sharp = document.querySelector('#sharp').checked;
    xr.setFramebufferScaleFactor(sharp ? 1 : .8);
    xr.setFoveation(sharp ? .35 : .65);
    let session;
    try {
      session = await navigator.xr.requestSession('immersive-vr', {requiredFeatures: ['local-floor']});
      controls.connect(session);
      await xr.setSession(session);
    } catch (error) {
      await session?.end().catch(() => {});
      status.textContent = 'Nie udało się uruchomić VR. Sprawdź uprawnienia gogli i spróbuj ponownie.';
      console.error(error);
      ready();
    }
  };
  ready();
}

init().catch(error => {
  status.textContent = 'Nie udało się wczytać mieszkania. ' + error.message;
  play.hidden = true;
});
