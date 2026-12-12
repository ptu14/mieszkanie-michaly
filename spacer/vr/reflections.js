import * as T from 'three';
import { mirrors, roomProbe } from '../shared/mirrors.js';

// Capture the room just once, before the XR session. Project the reflected
// ray from each eye onto the opposite wall to account for lateral movement.
export function addReflections(renderer, scene, cull) {
  const glass = mirrors(geometry => new T.Mesh(geometry, new T.ShaderMaterial({
    uniforms: {room:{value:null}, probe:{value:new T.Vector3()}, depth:{value:0}},
    vertexShader: `
      varying vec3 point;
      void main() {
        vec4 P = modelMatrix * vec4(position,1.);
        point = P.xyz;
        gl_Position = projectionMatrix * viewMatrix * P;
      }`,
    fragmentShader: `
      uniform samplerCube room;
      uniform vec3 probe;
      uniform float depth;
      varying vec3 point;
      void main() {
        vec3 ray = reflect(point-cameraPosition, vec3(0.,0.,1.));
        vec3 target = point + ray * depth / max(abs(ray.z),.001);
        gl_FragColor = vec4(textureCube(room,target-probe).rgb*vec3(.86,.89,.88),1.);
        #include <colorspace_fragment>
      }`
  })));
  for (const mirror of glass) {
    const uniforms = mirror.material.uniforms;
    const center = new T.Box3().setFromObject(mirror).getCenter(uniforms.probe.value);
    center.z += mirror.rotation.y ? -.045 : .045;
    cull(center);
    uniforms.room.value = roomProbe(renderer, scene, center);
    uniforms.depth.value = center.z < -9 ? 2.8 : 1.65;
    if (center.z > -5) {
      scene.traverse(mesh => {
        if (!mesh.isMesh || !/Nikiel|Steel - Satin|Chrome satynowy/.test(mesh.material.name)) return;
        Object.assign(mesh.material, {envMap:uniforms.room.value, combine:T.MixOperation, reflectivity:.62});
        mesh.material.needsUpdate = true;
      });
    }
  }
  scene.add(...glass);
}
