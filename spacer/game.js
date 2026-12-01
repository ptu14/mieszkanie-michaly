import nav from './navigation.json';
const walkable=Uint8Array.from(atob(nav.data),c=>c.charCodeAt(0));
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import tvSrc from './tv_screen.jpg';

const $=id=>document.getElementById(id);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.AgXToneMapping;
renderer.toneMappingExposure=1.02;
document.body.prepend(renderer.domElement);

const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.035,65);
scene.background=new T.Color(0xdbe8ee);
scene.fog=new T.Fog(0xdbe8ee,24,62);
camera.rotation.order='YXZ';
camera.position.set(3.7,1.63,-3.18);
camera.rotation.y=-Math.atan2(-1.88,-1.15);

// Soft IBL indirect lighting & reflections across all rooms.
const pmrem=new T.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
scene.environmentIntensity=.44;

scene.add(new T.HemisphereLight(0xf2f6fc,0xd1b79a,.42));

// Angled afternoon sunlight streaming through west balcony & living room windows.
const sun=new T.DirectionalLight(0xffe9cc,3.1);
sun.position.set(-12,4.1,-3.2);
sun.target.position.set(4.5,.4,-3.2);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.near=2;
sun.shadow.camera.far=36;
sun.shadow.camera.left=-14;
sun.shadow.camera.right=14;
sun.shadow.camera.top=10;
sun.shadow.camera.bottom=-10;
sun.shadow.bias=-.00045;
sun.shadow.normalBias=.024;
sun.shadow.radius=2.5;
scene.add(sun,sun.target);

// Warm under-cabinet LED + 6 ceiling downlights + subtle interior room bounce.
const led=new T.PointLight(0xffcb8a,1.65,3.4,1.6);
led.position.set(2.22,1.40,-.42);
scene.add(led);

for(const z of [-.95,-1.93,-2.91,-3.89,-4.87,-5.85]){
 const spot=new T.SpotLight(0xffdfba,2.4,5.5,Math.PI*.38,.65,1.5);
 spot.position.set(2.65,2.46,z);
 spot.target.position.set(2.65,0,z);
 scene.add(spot,spot.target);
}
for(const [x,z,e] of [[2.1,-5.3,.55],[7.0,-5.0,.52],[10.4,-3.8,.52],[14.2,-4.8,.52]]){
 const fill=new T.PointLight(0xf7efe4,e,8.5,1.4);
 fill.position.set(x,2.35,z);
 scene.add(fill);
}

// Post-processing: MSAA render target + GTAO contact shadows + subtle bloom + AgX output.
const rt=new T.WebGLRenderTarget(innerWidth,innerHeight,{type:T.HalfFloatType,samples:4});
const composer=new EffectComposer(renderer,rt);
const renderPass=new RenderPass(scene,camera);
const gtaoPass=new GTAOPass(scene,camera,innerWidth,innerHeight);
gtaoPass.output=GTAOPass.OUTPUT.Default;
gtaoPass.blendIntensity=.82;
gtaoPass.updateGtaoMaterial({radius:.44,distanceExponent:1.6,thickness:.9,scale:1.2,samples:16,distanceFallOff:1});
const bloomPass=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.12,.45,.94);
const outputPass=new OutputPass();
composer.addPass(renderPass);
composer.addPass(gtaoPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

const resize=()=>{
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 renderer.setSize(w,h);
 composer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 composer.setSize(w,h);
 camera.aspect=w/h;
 camera.updateProjectionMatrix();
};
resize();onresize=resize;

const keys=new Set(),ray=new T.Raycaster(),look=new T.Vector3(),v=new T.Vector3();
let active=false,doors=[],solid=[],focus=null;
// Interactive TV in the living-room builtin: aim at it and press E.
const tvState={mesh:null,screen:null,light:null,focus:false,on:false,level:0};
const canvas=renderer.domElement;
function pause(){
 active=false;keys.clear();document.body.style.cursor='';
 $('menu').hidden=false;$('hud').hidden=true;$('play').textContent='Wróć do spaceru';
 if(document.pointerLockElement===canvas)document.exitPointerLock();
}
function lockFailed(error){
 if(document.pointerLockElement===canvas)return;
 pause();
 $('menu').querySelector('p').textContent='Przeglądarka nie przechwyciła myszy. Jeśli korzystasz z podglądu pliku, otwórz Spacer_108.html bezpośrednio w Chrome lub Firefox i kliknij przycisk ponownie.';
 if(error?.message)$('menu').querySelector('p').textContent+=' '+error.message;
 $('play').textContent='Spróbuj przechwycić mysz';
}
$('play').onclick=()=>{
 try{const request=canvas.requestPointerLock();request?.catch(lockFailed)}catch(error){lockFailed(error)}
};
document.addEventListener('pointerlockerror',lockFailed);
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement!==canvas){if(active)pause();return}
 active=true;document.body.style.cursor='none';$('menu').hidden=true;$('hud').hidden=false;
});
onblur=()=>{if(active)pause()};
onkeydown=e=>{if(!active)return;keys.add(e.code);if(e.code==='KeyE'&&!e.repeat&&tvState.focus)tvState.on=!tvState.on;if(e.code==='Escape')pause();if(['KeyE','KeyQ'].includes(e.code))e.preventDefault()};
onkeyup=e=>keys.delete(e.code);
onmousemove=e=>{if(active&&document.pointerLockElement===canvas){camera.rotation.y-=e.movementX*.002;camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.002,-1.45,1.45)}};
function hinge(o){while(o){if(doors.includes(o))return o;o=o.parent}return null}
function move(dx,dz){const length=Math.hypot(dx,dz);if(!length)return;
 const x=camera.position.x+dx,z=camera.position.z+dz;
 // The balcony slab and outdoors are beyond the playable apartment.
 const ix=Math.round((x-nav.x0)/nav.step),iz=Math.round((z-nav.z0)/nav.step);
 const index=iz*nav.width+ix;
 if(ix<0||iz<0||ix>=nav.width||iz>=nav.height||!(walkable[index>>3]&(128>>(index%8))))return;
 const dir=new T.Vector3(dx/length,0,dz/length);
 const nearby=solid.filter(o=>o.userData.dynamic);
 for(const y of [.24,.44,.74,1.1,1.62]){
  ray.set(v.set(camera.position.x,y,camera.position.z),dir);ray.far=length+.16;
  if(ray.intersectObjects(nearby,false).length)return;
 }camera.position.x=x;camera.position.z=z}
async function start(){
 const data=Uint8Array.from(atob($('asset').textContent.trim()),c=>c.charCodeAt(0));
 const {scene:model}=await new GLTFLoader().parseAsync(data.buffer,'');scene.add(model);model.updateMatrixWorld(true);
 doors=['HingeKitchen','HingeLiving'].map(n=>model.getObjectByName(n));if(doors.some(d=>!d))throw Error('Brak skrzydła w modelu');
 model.traverse(o=>{
  if(!o.isMesh)return;
  o.userData.dynamic=!!hinge(o);o.userData.box=new T.Box3().setFromObject(o);solid.push(o);
  const m=o.material,mn=m?.name||'';
  if(mn.includes('Szkło okienne')){
   m.transparent=true;m.opacity=.14;m.depthWrite=false;m.roughness=.22;m.metalness=.02;m.envMapIntensity=.22;
   o.castShadow=false;o.receiveShadow=false;return;
  }
  if(mn.includes('Kathedral')){
   m.transparent=true;m.opacity=.5;m.depthWrite=false;m.roughness=.38;m.envMapIntensity=.5;
   o.castShadow=false;o.receiveShadow=false;return;
  }
  o.castShadow=true;o.receiveShadow=true;
  if(!m)return;
  if(o.name.includes('soczewka')||mn.includes('Soczewka')){
   m.emissive=new T.Color(0xffe1bc);m.emissiveIntensity=1.6;
  }else if(mn.includes('jodelka')||mn.includes('dąb')){
   m.roughness=Math.min(m.roughness??.5,.48);m.envMapIntensity=.75;
  }else if(mn.includes('bouclé')||mn.includes('tkanina')){
   m.roughness=Math.max(m.roughness??.9,.92);m.envMapIntensity=.38;
  }else if(mn.includes('tynk')||mn.includes('Sciany')){
   m.roughness=.92;m.envMapIntensity=.42;
  }else{
   m.envMapIntensity=.7;
  }
 });
 model.traverse(o=>{if(o.isMesh&&o.material?.name==='Zabudowa | TV ekran')tvState.mesh=o});
 if(tvState.mesh){
  const b=new T.Box3().setFromObject(tvState.mesh),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  const tex=new T.TextureLoader().load(tvSrc);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const bezel=.01,screen=new T.Mesh(new T.PlaneGeometry(size.z-2*bezel,size.y-2*bezel),new T.MeshBasicMaterial({map:tex,color:0x000000,toneMapped:false}));
  // Builtin faces -X (west, toward the sofa); the plane's normal is rotated onto -X.
  screen.rotation.y=-Math.PI/2;screen.position.set(b.min.x-.002,c.y,c.z);screen.visible=false;
  scene.add(screen);solid.push(screen);tvState.screen=screen;
  tvState.light=new T.PointLight(0x9bb8ff,0,4.5,1.6);tvState.light.position.set(b.min.x-.7,c.y,c.z);scene.add(tvState.light);
 }
 $('play').disabled=false;$('play').textContent='Wejdź do mieszkania';let prev=0;
 renderer.setAnimationLoop(time=>{let dt=Math.min(.04,(time-prev)/1000);prev=time;
  if(active){
   camera.getWorldDirection(look);ray.set(camera.position,look);ray.far=2.8;
   const hit=ray.intersectObjects(solid,false)[0];focus=hit?hinge(hit.object):null;
   tvState.focus=!!hit&&!!tvState.mesh&&(hit.object===tvState.mesh||hit.object===tvState.screen);
   if(focus){const sign=focus===doors[0]?-1:1;
    // Hinges have Blender's converted Z axis; rotate around world up.
    focus.userData.angle=T.MathUtils.clamp((focus.userData.angle||0)+dt*65*(Number(keys.has('KeyE'))-Number(keys.has('KeyQ'))),0,90);
    if(!focus.userData.closed)focus.userData.closed=focus.quaternion.clone();
    focus.quaternion.copy(focus.userData.closed).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),sign*T.MathUtils.degToRad(focus.userData.angle)));
    focus.updateMatrixWorld(true);}
   $('hint').textContent=tvState.focus?'Telewizor · '+(tvState.on?'włączony':'wyłączony')+'   |   Naciśnij E, aby '+(tvState.on?'wyłączyć':'włączyć'):focus?'Drzwi balkonowe · '+Math.round(focus.userData.angle||0)+'°   |   Przytrzymaj E, aby otworzyć · Q, aby zamknąć':'WSAD · ruch     Mysz · widok     Esc · pauza';
   let a=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),b=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));const k=1.8*dt/Math.max(1,Math.hypot(a,b)),yaw=camera.rotation.y;
   move(k*(a*Math.cos(yaw)-b*Math.sin(yaw)),0);move(0,k*(-a*Math.sin(yaw)-b*Math.cos(yaw)))}
  if(tvState.screen){
   // Quick power-on ramp with a brief overshoot, slower fade when switching off.
   const target=tvState.on?1:0;tvState.level+=(target-tvState.level)*Math.min(1,dt*(tvState.on?9:6));
   if(Math.abs(target-tvState.level)<.003)tvState.level=target;
   const flash=tvState.on?Math.max(0,1-tvState.level)*.6:0,l=tvState.level;
   tvState.screen.visible=l>.004;tvState.screen.material.color.setScalar(Math.min(1.15,l*.92+flash));
   tvState.screen.scale.y=tvState.on?Math.min(1,.04+l*1.6):1;
   tvState.light.intensity=l*1.4;
  }
  composer.render()});
}
start().catch(e=>{$('play').textContent='Błąd wczytywania: '+e.message;console.error(e)});
