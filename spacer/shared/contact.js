import * as T from 'three';

// Project soft contact onto supporting surfaces. Keep these out of the
// apartment hierarchy so they never affect picking, bounds or collision tests.
function footprint(w, d, feet = [], falloff = .18, strength = .28) {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  const width = w + 4*falloff, depth = d + 4*falloff;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = ((i+.5)/size-.5)*width, z = (.5-(j+.5)/size)*depth;
    const dx = Math.max(0, Math.abs(x)-w/2), dz = Math.max(0, Math.abs(z)-d/2);
    let alpha = strength*Math.exp(-(dx*dx+dz*dz)/(falloff*falloff));
    for (const [u,v] of feet) {
      const r2 = (x-u)**2 + (z-v)**2;
      alpha += .32*Math.exp(-r2/.0018) + .11*Math.exp(-r2/.009);
    }
    pixels[4*(i+size*j)+3] = 255*Math.min(alpha, .89);
  }
  const map = new T.DataTexture(pixels, size, size);
  map.generateMipmaps = true;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  return new T.Mesh(
    new T.PlaneGeometry(width, depth).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map, transparent:true, depthWrite:false, toneMapped:false})
  );
}

export function contactShadows(scene, home) {
  const shadows = new T.Group();
  scene.add(shadows);
  const chair = footprint(.20,.20,[[.22,-.17],[.18,.21],[-.18,-.21],[-.22,.17]],.21,.18);
  const moving = [];
  const tray = home.root.getObjectByName('Thermomix_Taca');
  if (tray) {
    moving.push(
      {item:tray, patch:footprint(.51,.49,[],.037,.42), x:.281, y:.851},
      {item:tray, patch:footprint(.205,.194,[],.063,.45), x:.278, y:.887}
    );
    for (const {patch} of moving) shadows.add(patch);
  }
  for (const item of home.furniture) {
    let patch;
    switch (item.name) {
      case 'Stol_jadalniany':
        patch = footprint(.48,.97,[[.42,.67],[.42,-.67],[-.42,.67],[-.42,-.67]],.35,.17);
        break;
      case 'Stolik_kawowy': patch = footprint(.46,.46,[],.12,.42); break;
      case 'Roslina': patch = footprint(.12,.12,[],.12,.42); break;
      case 'Fotel_biurowy':
        patch = footprint(.26,.26,[[0,.26],[.25,.08],[.16,-.21],[-.16,-.21],[-.25,.08]],.18,.21);
        break;
      default:
        if (!item.name.startsWith('Krzeslo_')) continue;
        patch = chair.clone();
        if (item.name === 'Krzeslo_03' || item.name === 'Krzeslo_04') patch.scale.x = -1;
    }
    shadows.add(patch);
    moving.push({item, patch});
  }
  scene.onBeforeRender = () => {
    shadows.visible = !scene.overrideMaterial;
    for (const {patch,item,x=0,y=.022} of moving) {
      patch.visible = item.visible;
      patch.position.set(item.position.x+x,y,item.position.z);
      patch.rotation.y = item.rotation.y;
      patch.updateMatrixWorld();
    }
  };
}
