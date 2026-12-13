// A world-space irradiance grid shared by the desktop and stereo renderers.
// Bake only static occluders. Moving objects sample the field at their new pose.
import { Vector3 } from 'three';
import { gzipSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';
import { geometry } from './geometry.js';
import { grid } from './grid.js';

const {origin: [ox, oy], size: [W,H,D], scale} = grid;
const layer = W*H, count = layer*D;
const solid = new Uint8Array(count);
const scene = await geometry(process.argv[2]);
const shell = scene.getObjectByName('Mieszkanie');
if (!shell) throw Error('Brak geometrii stałej');
const p = new Vector3(), q = new Vector3(), r = new Vector3();
shell.traverse(mesh => {
  if (!mesh.isMesh || mesh.material.transparent ||
      /dyfuzor|opraw|opalow|MODO|GU10|ANINE|LED |MARGIN|HASHIRA|PATRAIX|Oprawa liniowa|Światło lodówki/i.test(mesh.material.name)) return;
  const {index, attributes} = mesh.geometry;
  function vertex(v,i) {
    v.fromBufferAttribute(attributes.position, index.getX(i)).applyMatrix4(mesh.matrixWorld);
    v.set(v.x-ox, -v.z-oy, v.y).multiplyScalar(scale);
  }
  for (let i=0; i<index.count; i+=3) {
    vertex(p,i); vertex(q,i+1); vertex(r,i+2);
    if (Math.max(p.z,q.z,r.z)<.8 || Math.min(p.z,q.z,r.z)>50.6) continue;
    // Sample thin walls and cabinet panels, including long, narrow triangles.
    const n = Math.ceil(1.45*Math.max(p.distanceTo(q),p.distanceTo(r),q.distanceTo(r)));
    if (!n) continue;
    q.sub(p).divideScalar(n);
    r.sub(p).divideScalar(n);
    for (let a=0; a<=n; a++) {
      let x=p.x+a*q.x, y=p.y+a*q.y, z=p.z+a*q.z;
      for (let b=0;b<=n-a;b++,x+=r.x,y+=r.y,z+=r.z) {
        if (x>=0 && x<W && y>=0 && y<H && z>=0 && z<D)
          solid[(x|0)+W*(y|0)+layer*(z|0)] = 1;
      }
    }
  }
});

const daylight = new Float32Array(count), lamps = new Float32Array(count);
const ambient = new Float32Array(count), sun = new Float32Array(count);
function blocked(x,y,z,dx,dy,dz) {
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)));
  dx/=n; dy/=n; dz/=n;
  for (let i=1;i<n;i++) {
    x+=dx; y+=dy; z+=dz;
    if (solid[(x|0)+W*(y|0)+layer*(z|0)]) return true;
  }
  return false;
}

// Finite-radius emitters, sampled on the room side of the glass/diffusers.
function light(x,y,z,power,range,cone=0,field=lamps) {
  const u=(x-ox)*scale, v=(y-oy)*scale, w=z*scale, radius=range*scale;
  for (let k=0;k<D;k++) for(let j=Math.max(0,Math.floor(v-radius));j<Math.min(H,v+radius);j++) {
    const dy = v-j-.5, dz = w-k-.5;
    for(let i=Math.max(0,Math.floor(u-radius));i<Math.min(W,u+radius);i++) {
      const idx=i+W*j+layer*k;
      if (solid[idx]) continue;
      const dx=u-i-.5, d2=dx*dx+dy*dy+dz*dz;
      if (d2>=radius*radius) continue;
      const aim = cone ? .09+.91*Math.pow(Math.max(0,dz)/Math.sqrt(d2+.1),cone) : 1;
      const strength=power*aim*(1-d2/(radius*radius))**2 / (.38+d2/(scale*scale));
      if (strength>.003 && !blocked(i+.5,j+.5,k+.5,dx,dy,dz)) field[idx]+=strength;
    }
  }
}
for (const x of [29.47,33.47,37.47,41.47]) {
  for (const offset of [-.61,0,.61]) for (const h of [.72,1.94])
    light(x+offset,9.45,h,.67,6,0,daylight);
}
for (const y of [4.87,8.32]) for (const offset of [-.57,0,.57]) for (const h of [.78,1.95])
  light(y<6 ? 26.84 : 26.32,y+offset,h,.58,5.7,0,daylight);
for (const x of [27.55,28.37,30]) for (const y of [7.57,8.43]) light(x,y,2.44,.45,3.8,4);
for (const x of [31.74,32.65,33.56]) light(x,4.89,2.45,.78,3.5,3);
for (const [x,y] of [[34.76,4.89],[34.76,6.65],[36.2,6.65],[37.64,6.65]]) light(x,y,2.34,1.04,3.8,1);
for (const [x,y] of [[43.2,7.68],[43.2,8.5],[39.83,9.07],[39.83,8.26],[39.83,7.45],
  [36.41,5.63],[37.1,5.63],[38.08,5.63],[37.1,5.13],[38.08,5.13],[37.1,4.63],
  [27.55,4],[28.37,4],[29.18,4],[32.35,3.57]]) light(x,y,2.4,.62,3.45,3);
for (const y of [5.82,6.5]) light(28.51,y,1.39,.7,2.6,2);
for (const z of [1.31,1.78]) light(27.73,9.53,z,.35,1.55);
for (const x of [36.74,37.47]) light(x,4.44,1.82,.38,1.8);
for (let x=26.88;x<30;x+=.2) light(x,3.31,1.34,.17,1.45,2);
for (const y of [3.14,3.29,3.44]) light(30.15,y,1.32,.095,.62,2);
for (let x=28;x<29.2;x+=.25) light(x,5.09,1.32,.22,1.65,2);
for (let y=6.08;y<9.5;y+=.2) {
  if (y<7.7) for (const h of [.58,1.18]) light(30.87,y,h,.21,.76,1);
  else light(30.89,y,1.78,.32,.82,1);
}
light(41.24,8.29,1.29,.94,3.8);
for (const x of [40.43,42.02]) light(x,6.97,1.09,.21,1.55);
for (const x of [32.86,36.78]) light(x,8.42,2.405,2.1,4,1);

// Short-range visibility and the projected sun through the window wall.
const rays=[];
for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) for(let c=-1;c<=1;c++)
  if(a||b||c) rays.push(a+b*W+c*layer);
for(let z=0;z<D;z++) for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
  const i=x+y*W+z*layer;
  if(solid[i]) continue;
  let occ=0;
  for(let n=0;n<rays.length;n++) {
    const step=rays[n];
    for(let j=1;j<=7;j++) if(solid[i+step*j]) {occ+=(8-j)/7; break;}
  }
  ambient[i]=Math.max(.09,1-occ/19);
  const dy=(9.73-oy)*scale-y-.5, dx=-dy*.54, dz=dy*.59;
  const wx=ox+(x+.5+dx)/scale;
  if(dy>0 && z+dz<47 && wx>28.57 && wx<42.4 &&
     Math.abs(wx-29.47-4*Math.round((wx-29.47)/4))<.84 &&
     !blocked(x+.5,y+.5,z+.5,dx,dy,dz)) sun[i]=1;
}

// Fill the surface layer so trilinear filtering doesn't leave black seams.
// Blur point samples into soft penumbrae, maintaining a separate light switch.
function smooth(field, iterations) {
  let src=field, dest=new Float32Array(count);
  for(let n=0;n<iterations;n++) {
    for(let z=0;z<D;z++) for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
      const i=x+y*W+z*layer;
      const avg=(src[x?i-1:i]+src[x<W-1?i+1:i]+src[y?i-W:i]+src[y<H-1?i+W:i]+
                 src[z?i-layer:i]+src[z<D-1?i+layer:i])/6;
      dest[i]=solid[i] && n<2 ? Math.max(src[i],avg*1.45) : src[i]*.32+avg*.68;
    }
    [src,dest]=[dest,src];
  }
  return src;
}
const channels=[smooth(daylight,10),smooth(lamps,5),smooth(ambient,2),smooth(sun,2)];
const bytes = new Uint8Array(count*4);
for (let i=0;i<count;i++) for(let c=0;c<4;c++)
  bytes[4*i+c]=Math.round(255*Math.min(1,channels[c][i]/(c<2 ? 3 : 1)));
await writeFile(process.argv[3], gzipSync(bytes, {level: 6}));
