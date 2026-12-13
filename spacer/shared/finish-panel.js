import { MathUtils } from 'three';
import { palettes, surfaces, surfaceIds } from './finishes.js';

// Frame the sample in the part of the window not covered by the panel.
export function focusFinish(camera, view, panel) {
  const box = panel.getBoundingClientRect();
  const mobile = matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
  const left = mobile ? 0 : box.right;
  const height = mobile ? box.top : innerHeight;
  const width = innerWidth - left;
  const [x,y,z,tx,ty,tz,angle] = view;
  camera.position.set(x,y,z);
  camera.lookAt(tx,ty,tz);
  const vertical = 2*Math.atan(Math.tan(MathUtils.degToRad(angle/2))*height/width);
  camera.fov = MathUtils.clamp(MathUtils.radToDeg(vertical), 43, 102);
  camera.setViewOffset(width,height,-left,0,innerWidth,innerHeight);
}

export function finishPanel(finishes, {open, close, preview}) {
  const get = id => document.getElementById(id);
  const panel = get('palette'), menu = document.querySelector('section');
  const tabs = panel.querySelectorAll('[data-kind]');
  const choices = get('swatches'), select = get('surface');
  const paint = get('paint'), hex = get('hex');
  const last = {sofa:'mayo', wood:'rtv', wall:'salon'};
  let id = 'mayo', previous;
  const active = () => !panel.hidden;
  function show() {
    previous = document.activeElement;
    open?.();
    menu.hidden = true;
    panel.hidden = false;
    category(surfaces[id].kind);
    get('close-palette').focus({preventScroll:true});
  }
  function hide() {
    panel.hidden = true;
    menu.hidden = false;
    if (previous?.isConnected) previous.focus({preventScroll:true});
    close();
  }
  function previewTarget() {
    if (active()) preview(surfaces[id].view, panel);
  }
  function update() {
    const {kind} = surfaces[id], color = finishes.value(id);
    const option = palettes[kind].find(entry => entry[1] === color);
    paint.value = color ?? surfaces[id].base;
    hex.value = color?.toUpperCase() ?? '';
    hex.placeholder = color ? '' : 'Różne';
    for (const button of choices.children) button.setAttribute('aria-pressed', button.dataset.color === color);
    get('finish-name').textContent = option
      ? kind === 'sofa' ? 'Now or Never ' + option[0] + ' · ' + option[2] : option[0]
      : color === null ? 'Różne wykończenia' : finishes.changed(id) ? 'Własny kolor' : 'Oryginalna okleina';
    get('original').disabled = !finishes.changed(id);
    get('reset-finishes').disabled = !finishes.changed();
    previewTarget();
  }
  function choose(color) {
    finishes.set(id, color);
    update();
  }
  function category(kind) {
    id = last[kind];
    for (const tab of tabs) tab.setAttribute('aria-pressed', tab.dataset.kind === kind);
    get('sofa-name').hidden = kind !== 'sofa';
    select.hidden = kind === 'sofa';
    select.replaceChildren(...surfaceIds.filter(key => surfaces[key].kind === kind)
      .map(key => new Option(surfaces[key].name,key)));
    select.value = id;
    choices.dataset.finish = kind;
    choices.replaceChildren();
    for (const [label,color,detail] of palettes[kind]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.color = color;
      button.title = kind === 'sofa' ? 'Now or Never ' + label + ' · ' + detail : label;
      button.setAttribute('aria-label', button.title);
      const sample = document.createElement('span');
      sample.style.backgroundColor = color;
      // Use the actual grain of the model on the sample cards.
      const image = kind === 'wood' && detail !== '*6' && finishes.texture(detail)?.image;
      if (image) {
        const texture = document.createElement('canvas');
        texture.width = texture.height = 140;
        texture.getContext('2d').drawImage(image,0,0,140,140);
        sample.style.backgroundImage = 'url(' + texture.toDataURL() + ')';
      }
      button.append(sample,label);
      button.onclick = () => choose(color);
      choices.append(button);
    }
    update();
  }
  for (const tab of tabs) tab.onclick = () => category(tab.dataset.kind);
  select.onchange = () => {
    id = select.value;
    last[surfaces[id].kind] = id;
    update();
  };
  get('original').onclick = () => choose(null);
  get('reset-finishes').onclick = () => { finishes.reset(); update(); };
  paint.oninput = () => choose(paint.value);
  hex.onchange = () => {
    const color = hex.value.trim().replace(/^#/, '');
    if (/^[0-9a-f]{6}$/i.test(color)) choose('#'+color);
    else hex.value = finishes.value(id)?.toUpperCase() ?? '';
  };
  hex.onkeydown = e => { if (e.key === 'Enter') hex.blur(); };
  get('finish-done').onclick = get('close-palette').onclick = hide;
  get('samples').disabled = false;
  get('samples').onclick = show;
  if (get('samples-walk')) get('samples-walk').onclick = show;
  window.addEventListener('keydown', e => {
    if (active() && e.key === 'Escape') hide();
  });
  const observer = new ResizeObserver(previewTarget);
  observer.observe(panel);
  const requested = new URLSearchParams(location.search).get('materialy');
  if (requested !== null) {
    if (surfaceIds.includes(requested)) {
      id = requested;
      last[surfaces[id].kind] = id;
    }
    show();
  }
  return {show, active, previewTarget};
}
