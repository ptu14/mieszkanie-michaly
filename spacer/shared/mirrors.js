import * as T from 'three';
import surfaces from '../model/designer-mirrors.json';

// The front glass follows the four irregular outlines in the Blender scene.
export function mirrors(create) {
  return surfaces.map(({outline,y,facing}) => {
    const normalZ = -facing;
    const [centerX,centerY] = outline[0];
    const contour = outline.map(([x,height]) => new T.Vector2((x-centerX)*normalZ,height-centerY));
    const mirror = create(new T.ShapeGeometry(new T.Shape(contour)));
    mirror.position.set(centerX,centerY,-y + normalZ*.002);
    if (normalZ < 0) mirror.rotation.y = Math.PI;
    return mirror;
  });
}

// A dim reflection of the real living room in the switched-off TV. Reuse
// that capture for small polished fittings on the mobile renderer.
export function roomProbe(renderer, scene, position, size = 256) {
  const target = new T.WebGLCubeRenderTarget(size, {
    generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter
  });
  const camera = new T.CubeCamera(.025, 12, target);
  camera.position.copy(position);
  camera.update(renderer, scene);
  return target.texture;
}

export function television(renderer, scene, home, cull) {
  const at = new T.Vector3(30.84,1.2545,-8.618);
  cull?.(at);
  const room = roomProbe(renderer, scene, at, 128);
  home.root.traverse(mesh => {
    if (!mesh.isMesh) return;
    const mat = mesh.material;
    if (mat.userData.lounge) {
      mat.envMap = room;
      mat.envMapIntensity = mat.transparent ? 2 : .52;
      mat.needsUpdate = true;
    } else if (mat.name === 'Philips 8001 ekran') {
      mesh.material = new T.MeshLambertMaterial({
        name:mat.name, color:0x121417, side:T.DoubleSide, envMap:room, combine:T.MixOperation, reflectivity:.085
      });
    } else if (mat.isMeshLambertMaterial && /Stal satynowa|chromowana|mosiądz|FRANKE Grey Line|metallic|Glass_Basic_01 \|/i.test(mat.name)) {
      Object.assign(mat,{envMap:room, combine:T.MixOperation, reflectivity:mat.transparent ? .42 : .56});
      mat.needsUpdate = true;
    }
  });
}
