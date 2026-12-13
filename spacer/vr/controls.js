import * as T from 'three';
import { start, turnStep } from '../shared/apartment.js';
import { finishBoard } from './finish-board.js';

const up = new T.Vector3(0, 1, 0);
const stick = value => Math.abs(value) < .16 ? 0 : value;
const heading = rotation => {
  const forward = new T.Vector3(0, 0, -1).applyQuaternion(rotation);
  return Math.atan2(-forward.x, -forward.z);
};

function pointer() {
  const group = new T.Group();
  const material = new T.MeshBasicMaterial({transparent: true, opacity: .8});
  const beam = new T.Mesh(new T.CylinderGeometry(.002, .002, 1, 6), material);
  beam.rotation.x = -Math.PI / 2;
  const tip = new T.Mesh(new T.SphereGeometry(.012, 10, 8), material);
  group.add(beam, tip);
  group.visible = false;
  return {group, draw(distance, color, overPanel = false) {
    group.visible = true;
    material.depthTest = !overPanel;
    beam.renderOrder = tip.renderOrder = overPanel ? 21 : 0;
    material.color.set(color);
    beam.position.z = -distance / 2;
    beam.scale.y = distance;
    tip.position.z = -distance;
  }};
}

export function createControls(home, rig, xr, toggleLight, finishes, toggleElectric) {
  let palette;
  const hands = new Map();
  const ray = new T.Raycaster();
  ray.far = 3.5;
  const head = new T.Vector3();
  const local = new T.Vector3();
  const point = new T.Vector3();
  const outline = new T.LineLoop(new T.BufferGeometry().setFromPoints([
    new T.Vector3(-.5, 0, -.5), new T.Vector3(.5, 0, -.5),
    new T.Vector3(.5, 0, .5), new T.Vector3(-.5, 0, .5)
  ]), new T.LineBasicMaterial());
  outline.visible = false;
  home.root.add(outline);
  let grab = null;
  let centered = false;
  let turned = false;
  let pressed = false;
  let palettePressed = false;
  let electricPressed = false;

  function release() {
    outline.visible = false;
    grab = null;
    home.release();
  }

  function aim(frame, source) {
    const hand = hands.get(source);
    if (!hand) return false;
    const pose = frame.getPose(source.targetRaySpace, xr.getReferenceSpace());
    hand.group.visible = false;
    if (!pose) return false;
    hand.group.position.copy(pose.transform.position);
    hand.group.quaternion.copy(pose.transform.orientation);
    hand.group.updateWorldMatrix(true, false);
    ray.setFromXRController(hand.group);
    return true;
  }

  function press({frame, inputSource: source, type}) {
    if (!centered || grab || !aim(frame, source)) return;
    if (palette?.active) {
      if (type === 'selectstart') palette.point(ray, true);
      return;
    }
    const target = home.pick(ray);
    if (type === 'selectstart') {
      home.toggleDoor(target);
    } else if (home.grab(target)) {
      // Anchor the exact point picked instead of snapping the centre to the ray.
      const offset = home.held.position.clone().sub(ray.ray.at(target.distance, point));
      grab = {source, offset, distance: target.distance, angle: home.held.rotation.y};
    }
  }

  function connect(session) {
    session.addEventListener('selectstart', press);
    session.addEventListener('squeezestart', press);
    session.addEventListener('squeezeend', event => {
      if (event.inputSource === grab?.source) release();
    });
    session.addEventListener('visibilitychange', () => {
      if (session.visibilityState !== 'visible') release();
    });
    session.addEventListener('end', () => {
      release();
      for (const hand of hands.values()) disposePointer(hand);
      hands.clear();
      palette?.dispose();
      palette = null;
      centered = turned = pressed = palettePressed = false;
    }, {once: true});
  }

  function disposePointer({group}) {
    group.removeFromParent();
    group.children[0].material.dispose();
    for (const mesh of group.children) mesh.geometry.dispose();
  }

  function update(frame, dt) {
    const session = frame.session;
    const pose = frame.getViewerPose(xr.getReferenceSpace());
    if (!pose || session.visibilityState !== 'visible') return;
    local.copy(pose.transform.position).setY(0);
    const yaw = heading(pose.transform.orientation);
    if (!centered) {
      // local-floor already supplies the wearer's true eye height.
      rig.rotation.y = start.yaw - yaw;
      const origin = home.spawn();
      head.set(origin.x, 0, origin.z);
      centered = true;
    } else {
      head.copy(local).applyQuaternion(rig.quaternion).add(rig.position);
    }

    for (const [source, hand] of hands) {
      if (Array.from(session.inputSources).includes(source)) continue;
      if (source === grab?.source) release();
      disposePointer(hand);
      hands.delete(source);
    }
    let lightingButton = false, paletteButton = false, electricButton = false;
    let leftX = 0, leftY = 0, rightX = 0, rightY = 0;
    for (const source of session.inputSources) {
      if (source.targetRayMode !== 'tracked-pointer') continue;
      if (!hands.has(source)) {
        const hand = pointer();
        rig.add(hand.group);
        hands.set(source, hand);
      }
      const axes = source.gamepad?.axes;
      if (!axes || axes.length < 4) continue;
      if (source.handedness === 'left') {
        leftX = stick(axes[2]);
        leftY = stick(axes[3]);
        electricButton = Boolean(source.gamepad.buttons?.[4]?.pressed);
      } else if (source.handedness === 'right') {
        lightingButton = Boolean(source.gamepad.buttons?.[4]?.pressed);
        paletteButton = Boolean(source.gamepad.buttons?.[5]?.pressed);
        rightX = axes[2];
        rightY = stick(axes[3]);
      }
    }
    if (lightingButton && !pressed) toggleLight();
    pressed = lightingButton;
    if (paletteButton && !palettePressed && !grab) {
      palette ??= finishBoard(rig, finishes);
      palette.toggle(pose.transform.position, yaw);
    }
    palettePressed = paletteButton;
    if (electricButton && !electricPressed) toggleElectric?.();
    electricPressed = electricButton;
    if (palette?.active) leftX = leftY = rightX = 0;
    if (Math.abs(rightX) < .35) turned = false;
    if (!turned && Math.abs(rightX) > .7) {
      const sign = -Math.sign(rightX);
      if (grab) grab.angle += sign * turnStep;
      else rig.rotation.y += sign * Math.PI / 6;
      turned = true;
    }
    if (leftX || leftY) home.walk(head, rig.rotation.y + yaw, leftX, -leftY, 1.25 * dt);
    // Rotate about the tracked head, even after the user has physically stepped aside.
    rig.position.copy(head).sub(local.applyAxisAngle(up, rig.rotation.y));
    rig.updateMatrixWorld(true);

    outline.visible = false;
    for (const [source, hand] of hands) {
      hand.group.visible = false;
      if (grab && grab.source !== source) continue;
      if (!aim(frame, source)) continue;
      if (palette?.active) {
        const distance = palette.point(ray);
        hand.draw(distance ?? .36, distance ? 0xffce91 : 0xffffff, Boolean(distance));
      } else if (grab) {
        grab.distance = T.MathUtils.clamp(grab.distance - rightY * dt, .35, ray.far);
        ray.ray.at(grab.distance, point).add(grab.offset);
        const valid = home.moveHeld(head, point.x, point.z, grab.angle);
        const color = valid ? 0x54f8bc : 0xff5233;
        const [width, depth] = home.held.userData.footprint;
        outline.visible = true;
        outline.scale.set(width, 1, depth);
        outline.rotation.y = grab.angle;
        outline.position.set(point.x, .035, point.z);
        outline.material.color.set(color);
        hand.draw(grab.distance, color);
      } else {
        const target = home.pick(ray);
        hand.draw(target?.distance ?? .36, target?.kind === 'cabinet' ? 0x74edce : target ? 0xffc15e : 0xffffff);
      }
    }
    return head;
  }

  return {connect, update};
}
