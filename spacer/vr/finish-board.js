import * as T from 'three';
import { palettes, surfaces, surfaceIds } from '../shared/finishes.js';

// A world-locked palette, below eye level, leaving the view ahead clear.
// The texture is redrawn only on an explicit change, never per eye or frame.
export function finishBoard(rig, finishes) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const board = new T.Mesh(new T.PlaneGeometry(.90, .486), new T.MeshBasicMaterial({
    map, transparent:true, depthTest:false, depthWrite:false, toneMapped:false
  }));
  board.visible = false;
  board.renderOrder = 20;
  rig.add(board);
  let id = 'mayo';
  const buttons = [];
  function button(x,y,w,h,label,click,bg='#39463d',fg='#fffaf0') {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,14);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = '600 30px sans-serif';
    ctx.fillText(label,x+w/2,y+h/2,w-18);
    buttons.push({x,y,w,h,click});
  }
  function draw() {
    buttons.length = 0;
    ctx.clearRect(0,0,1000,540);
    ctx.fillStyle = '#202722';
    ctx.beginPath();
    ctx.roundRect(0,0,1000,540,32);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const {kind,name} = surfaces[id];
    for (const [i,key] of ['sofa','wood','wall'].entries()) {
      button(26+i*285,24,270,72,['Kanapa','Okleiny','Ściany'][i], () => {
        id = surfaceIds.find(k => surfaces[k].kind === key);
      }, kind === key ? '#ffce91' : '#39463d', kind === key ? '#202722' : '#fffaf0');
    }
    button(900,24,74,72,'×',hide);
    const group = surfaceIds.filter(k => surfaces[k].kind === kind);
    if (group.length > 1) {
      const advance = n => { id = group[(group.indexOf(id)+n+group.length)%group.length]; };
      button(26,116,92,68,'‹', () => advance(-1));
      button(882,116,92,68,'›', () => advance(1));
    }
    ctx.fillStyle = '#fffaf0';
    ctx.font = '500 34px sans-serif';
    ctx.fillText(kind === 'sofa' ? 'Mayo Mini · Now or Never' : name,500,151,720);
    for (const [i,[label,color]] of palettes[kind].entries()) {
      const x = 26+(i%4)*240, y = 206+Math.floor(i/4)*112;
      const selected = finishes.value(id) === color;
      const dark = new T.Color(color).getHSL({}).l < .29;
      button(x,y,228,96,(selected ? '✓ ' : '') + label, () => finishes.set(id,color), color, dark ? '#fff' : '#151d18');
    }
    button(26,443,454,72,'Przywróć oryginał', () => finishes.set(id,null));
    button(494,443,480,72,'Gotowe',hide,'#ffce91','#202722');
    map.needsUpdate = true;
  }
  function hide() { board.visible = false; }
  function toggle(position, yaw) {
    if (board.visible) return hide();
    board.rotation.set(-.35,yaw,0,'YXZ');
    board.position.set(0,-.38,-1.03).applyAxisAngle(new T.Vector3(0,1,0),yaw).add(position);
    board.visible = true;
    draw();
  }
  function point(ray, select = false) {
    const hit = ray.intersectObject(board,false)[0];
    if (!hit) return;
    if (select) {
      const x = hit.uv.x*1000, y = (1-hit.uv.y)*540;
      const button = buttons.find(b => b.x<=x && b.x+b.w>=x && b.y<=y && b.y+b.h>=y);
      button?.click();
      if (button && board.visible) draw();
    }
    return hit.distance;
  }
  function dispose() {
    board.removeFromParent();
    board.geometry.dispose();
    board.material.dispose();
    map.dispose();
  }
  return {toggle,dispose,point,get active() { return board.visible; }};
}
