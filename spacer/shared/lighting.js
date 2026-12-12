import { salonGLSL, loadSalonLight } from './salon-light.js';
import { contactShadows } from './contact.js';
import * as T from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { grid } from '../model/grid.js';

function asset(base, name, id) {
  const packed = document.getElementById(id);
  const type = name.endsWith('.png') ? 'image/png' : 'application/octet-stream';
  return packed ? 'data:' + type + ';base64,' + packed.textContent : base + name;
}

async function volume(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error('Nie można pobrać oświetlenia mieszkania.');
  const raw = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [w,h,d] = grid.size;
  if (raw.byteLength !== w*h*d*4) throw Error('Błędny rozmiar danych oświetlenia.');
  const map = new T.Data3DTexture(new Uint8Array(raw),w,h,d);
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function loadLighting(base) {
  return Promise.all([
    volume(asset(base, 'light.bin', 'light')),
    new HDRLoader().loadAsync(asset(base, 'garden.hdr', 'garden')),
    loadSalonLight(asset(base, 'salon-light.png', 'salon'))
  ]);
}

// A mipmapped weave in world space also works for textiles with broken or
// missing UVs. Mipmaps filter the fine pattern as the viewer moves away.
function cloth() {
  const size=128, pixels = new Uint8Array(size*size);
  let seed = 25;
  for (let i=0; i<pixels.length; i++) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    const x=i%size, y=Math.floor(i/size);
    pixels[i] = 132 + (seed >>> 26) + (x%3===0 ? -30 : 0) + (y%2 ? 31 : 0);
  }
  const map = new T.DataTexture(pixels,size,size,T.RedFormat);
  map.generateMipmaps = true;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  return map;
}

// R = daylight, G = fixtures, B = local visibility, A = direct sun.
// Sample just outside the surface, using the normal facing the current eye.
const shade = `
  vec3 N = normalize(normal * mat3(viewMatrix));
  vec3 P = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec3 surface = P + N * .042;
  vec3 uvw = (vec3(surface.x, -surface.z, surface.y) - vec3(${grid.origin.join(',')})) *
             ${grid.scale.toFixed(1)} / vec3(${grid.size.join(',')});
  vec4 field = texture(roomLight, clamp(uvw, 0.0, 1.0));
  float sky = .72 + .28 * dot(N, vec3(-.44, .39, -.8));
  float lamp = .66 + .34*N.y;
  vec3 bakedLight = field.r * vec3(1.59,1.77,2.01) * sky
                  + lightSwitch * field.g * vec3(1.95,1.28,.72) * lamp;
  #ifdef LAMBERT
    bakedLight += field.a * vec3(.96,.78,.55) * max(0.,dot(N,vec3(-.42,.46,-.78)));
  #endif
  float visibility = mix(.22, 1.0, smoothstep(.08,1.0,field.b));
  outgoingLight = (outgoingLight - totalEmissiveRadiance + diffuseColor.rgb * bakedLight)
                  * visibility + totalEmissiveRadiance;
  #ifdef SALON_RECEIVER
    outgoingLight = shadeSalon(P,N,diffuseColor.rgb,outgoingLight,lightSwitch);
  #endif
  #ifdef FLOOR_LAMP
    float falloff = exp(-6.*abs(P.y-.91));
    outgoingLight += vec3(1.,.71,.42)*lightSwitch*smoothstep(.4,.43,P.y)*(.24+.68*falloff);
  #endif
  #ifdef DRUM_SHADE
    vec2 bulb = vec2(28.507,P.z < -6.16 ? -6.498 : -5.822);
    float d = length(vec3(P.x-bulb.x,P.y-1.548,P.z-bulb.y));
    outgoingLight += vec3(1.,.65,.34) * lightSwitch * (.036/(.012+d*d)-.21);
  #endif
  #ifdef WOVEN
    float thread = texture(weave, (P.xz + P.y * vec2(.52,.87)) * 3.25).r;
    float grazing = 1. - max(0.,dot(N,normalize(cameraPosition - P)));
    outgoingLight *= .56+.59*thread+.08*grazing*grazing;
  #endif
  #ifdef LAMBERT
    vec3 excess = max(outgoingLight - .75, 0.);
    outgoingLight = min(outgoingLight, .75) + excess / (1. + 4.*excess);
  #endif
`;

function fixture(name) {
  if (/^(MODO Opalowy|GU10 Poglądow|Mleczny dyfuzor|Optyka LED|LED 3000 K|Oprawa liniowa|Dyfuzor PS|Klosz opalowy|ANINE Białe)/i.test(name)) return 3;
  if (/^(MARGIN Beige|HASHIRA Len|PATRAIX Tekstura len)/.test(name)) return .52;
  return 0;
}

function finish(material, vr) {
  const {name, map, transparent, opacity, side, color, alphaTest} = material;
  if (map) map.anisotropy = vr ? 4 : 8;
  const metal = /stal |mosiądz|mosięż|chrome|aluminium|steel|chromowan|metallic|nikiel|niklowane/i.test(name);
  const wood = /fornir|dąb|drewn|^\*78 \| \*17|^\*1( |$)/i.test(name);
  const glass = /Glass_Basic_01|szkło okienne/.test(name) && transparent;
  const veneer = /^(VENO Fornir|Dąb naturalny|\*1( |$)|\*6( |$)|\*78 \| \*17)/.test(name);
  const textile = /^(CARNOS Melody 14$|SHAPE Kremowa|MARGIN Beige|HASHIRA Len)/.test(name);
  const pull = name === 'Uchwyt szczotkowany';
  const display = name === 'Szkło witryny';
  const physical = veneer || textile || pull || display;
  const result = vr && !physical ? new T.MeshLambertMaterial({
    name, color, map, transparent, opacity, side, alphaTest, forceSinglePass: true
  }) : material;
  if (transparent) result.depthWrite = false;
  if (glass) {
    result.opacity = .12;
    result.color.setHex(0xc9dce6);
  }
  if (name === 'Szwy kremowe') result.color.setHex(0xa19788);
  if (display) {
    result.color.setHex(0x9cb7bf);
    result.opacity = .092;
    result.transparent = true;
    result.depthWrite = false;
    result.forceSinglePass = true;
  }
  if (result.isMeshStandardMaterial) {
    material.roughness = metal ? .29 : glass ? .08 : wood ? .46 : .76;
    material.metalness = metal ? .7 : 0;
    if (physical) {
      material.roughness = pull ? .24 : display ? .095 : textile ? .89 : .44;
      material.metalness = pull ? .86 : 0;
      material.userData.lounge = true;
      if (map && (textile || veneer)) {
        material.bumpMap = map;
        material.bumpScale = textile ? .00075 : .00037;
      }
    }
  }
  return result;
}

export function lightScene(scene, home, [texture, garden, salon], vr) {
  contactShadows(scene, home);
  const materials = new Map(), emitters = new Map();
  const weave = cloth();
  const lightSwitch = {value: 1};
  garden.mapping = T.EquirectangularReflectionMapping;
  scene.background = garden;
  scene.backgroundIntensity = 3.2;
  scene.backgroundRotation.set(0, .35, 0);
  scene.add(new T.HemisphereLight(0xfffcfa, 0xe9d6c3, vr ? 1.14 : .55));
  const sun = new T.DirectionalLight(0xffedd4, vr ? .38 : 2.45);
  sun.position.set(26, 10, -21);
  sun.target.position.set(34, 1, -6);
  if (!vr) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera, {left:-11,right:11,top:6,bottom:-6,near:.5,far:40});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = .008;
    sun.shadow.bias = -.00007;
  }
  scene.add(sun, sun.target);
  home.root.traverse(mesh => {
    if (!mesh.isMesh) return;
    const source = mesh.material;
    if (!materials.has(source)) {
      const mat = finish(source, vr);
      // Each define is restricted to its own surfaces to avoid charging
      // every fragment on both eyes for atlas and fabric lookups.
      const power = fixture(mat.name);
      mat.defines = {...mat.defines};
      if (/^(\*78( |$)|\*71( |$)|openskp_material_2 \| \*78|SHAPE |Kremowe obszycie)/.test(mat.name))
        mat.defines.SALON_RECEIVER = 1;
      if (mat.name.startsWith('HM 1226659001')) mat.defines.FLOOR_LAMP = 1;
      if (mat.name === 'MARGIN Beige Canvas') mat.defines.DRUM_SHADE = 1;
      if (/^(Pościel|Pikowana|Pled lniany|Len naturalny|Poduszka karmelowa|Prześcieradło|CARNOS Melody|SHAPE Kremowa|MARGIN Beige|HASHIRA Len|PATRAIX Tekstura|HM 1226659001)/.test(mat.name)) {
        mat.defines = {...mat.defines, WOVEN:1};
      }
      if (power) {
        mat.emissive.set(0xffcf91);
        mat.emissiveIntensity = power;
        emitters.set(mat, power);
      }
      mat.onBeforeCompile = shader => {
        shader.uniforms.salonLight = {value:salon};
        shader.uniforms.roomLight = {value: texture};
        shader.uniforms.lightSwitch = lightSwitch;
        shader.uniforms.weave = {value:weave};
        shader.fragmentShader = salonGLSL + 'uniform sampler2D weave; uniform highp sampler3D roomLight; uniform float lightSwitch;\n' +
          shader.fragmentShader.replace('#include <opaque_fragment>', shade + '\n#include <opaque_fragment>');
      };
      materials.set(source, mat);
    }
    mesh.material = materials.get(source);
    mesh.castShadow = !vr && !source.transparent;
    mesh.receiveShadow = !vr;
  });
  return () => {
    lightSwitch.value = 1 - lightSwitch.value;
    for (const [mat,power] of emitters) mat.emissiveIntensity = power * lightSwitch.value;
  };
}
