import nav from './navigation.json';
const walkable=Uint8Array.from(atob(nav.data),c=>c.charCodeAt(0));
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id), renderer=new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));document.body.prepend(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.035,65);
scene.background=new T.Color(0xdce9ed);camera.rotation.order='YXZ';
camera.position.set(3.7,1.63,-3.18);camera.rotation.y= -Math.atan2(-1.88,-1.15);
scene.add(new T.HemisphereLight(0xfffaf2,0xcbbaa6,1.75));
const sun=new T.DirectionalLight(0xfff0d7,1.65);sun.position.set(-4,8,-2);scene.add(sun);
const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};resize();onresize=resize;
const keys=new Set(),ray=new T.Raycaster(),look=new T.Vector3(),v=new T.Vector3();
let active=false,doors=[],solid=[],focus=null;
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
onblur=()=>{if(active)pause()};onkeydown=e=>{if(!active)return;keys.add(e.code);if(e.code==='Escape')pause();if(['KeyE','KeyQ'].includes(e.code))e.preventDefault()};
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
 model.traverse(o=>{if(!o.isMesh)return;o.userData.dynamic=!!hinge(o);o.userData.box=new T.Box3().setFromObject(o);solid.push(o);
 if(o.material?.name.includes('Szkło okienne')){o.material.transparent=true;o.material.opacity=.13;o.material.depthWrite=false}
 });
 $('play').disabled=false;$('play').textContent='Wejdź do mieszkania';let prev=0;
 renderer.setAnimationLoop(time=>{let dt=Math.min(.04,(time-prev)/1000);prev=time;
 if(active){
 camera.getWorldDirection(look);ray.set(camera.position,look);ray.far=2.8;
 const hit=ray.intersectObjects(solid,false)[0];focus=hit?hinge(hit.object):null;
 if(focus){const sign=focus===doors[0]?-1:1;
 // Hinges have Blender's converted Z axis; rotate around world up.
 focus.userData.angle=T.MathUtils.clamp((focus.userData.angle||0)+dt*65*(Number(keys.has('KeyE'))-Number(keys.has('KeyQ'))),0,90);
 if(!focus.userData.closed)focus.userData.closed=focus.quaternion.clone();
 focus.quaternion.copy(focus.userData.closed).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),sign*T.MathUtils.degToRad(focus.userData.angle)));
 focus.updateMatrixWorld(true);}
 $('hint').textContent=focus?'Drzwi balkonowe · '+Math.round(focus.userData.angle||0)+'°   |   Przytrzymaj E, aby otworzyć · Q, aby zamknąć':'WSAD · ruch     Mysz · widok     Esc · pauza';
 let a=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),b=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));const k=1.8*dt/Math.max(1,Math.hypot(a,b)),yaw=camera.rotation.y;
 move(k*(a*Math.cos(yaw)-b*Math.sin(yaw)),0);move(0,k*(-a*Math.sin(yaw)-b*Math.cos(yaw)))}
 renderer.render(scene,camera)});
}
start().catch(e=>{$('play').textContent='Błąd wczytywania: '+e.message;console.error(e)});
