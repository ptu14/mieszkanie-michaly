import { Box3, BufferGeometry, Mesh, Sphere, Vector3 } from 'three';
import { partitions, rooms } from '../model/partitions.js';

// A batch is hidden only if the *whole* footprint projects inside the same
// solid wall. Keep extra clearance for stereo and movement between updates.
function hidden(box, x, z) {
  for (const [axis, plane, low, high] of partitions) {
    const other = axis === 'x' ? 'z' : 'x';
    const u = axis === 'x' ? x : z, v = axis === 'x' ? z : x;
    if (u < plane ? box.min[axis] <= plane : box.max[axis] >= plane) continue;
    if (Math.abs(u - plane) < .12) continue;
    // At steep viewing angles, moving the eye sideways can reveal more of
    // the object. Project from both extremes of the head's bounding square.
    let occluded = true;
    for (const du of [-.11, .11]) {
      for (const depth of [box.min[axis], box.max[axis]]) {
        const t = (plane - u - du) / (depth - u - du);
        if ((v - .11)*(1-t) + box.min[other]*t < low ||
            (v + .11)*(1-t) + box.max[other]*t > high) {
          occluded = false;
          break;
        }
      }
      if (!occluded) break;
    }
    if (occluded) return true;
  }
  return false;
}

function roomAt(x,z) {
  return rooms.findIndex(({bounds:[left,right,back,front]}) =>
    x >= left && x <= right && z >= back && z <= front);
}

// gltfpack joins lights, curtains and bedding by material across the whole
// apartment. Split the indices of those large batches, sharing vertex data.
// The original mesh remains the BVH picking target for the apartment.
function split(mesh, box) {
  const {index,attributes} = mesh.geometry;
  if (!index || index.count < 15000 || box.max.x - box.min.x < 5) return [mesh];
  const p = new Vector3();
  const buckets = new Map();
  for (let i=0; i<index.count; i+=3) {
    p.fromBufferAttribute(attributes.position,index.getX(i)).applyMatrix4(mesh.matrixWorld);
    const room = roomAt(p.x,p.z);
    if (!buckets.has(room)) buckets.set(room, []);
    buckets.get(room).push(index.getX(i),index.getX(i+1),index.getX(i+2));
  }
  if (buckets.size === 1) return [mesh];
  mesh.visible = false;
  return Array.from(buckets.values(), indices => {
    const geometry = new BufferGeometry();
    for (const [name,data] of Object.entries(attributes)) geometry.setAttribute(name,data);
    geometry.setIndex(indices);
    const local = geometry.boundingBox = new Box3();
    for (const i of indices) local.expandByPoint(p.fromBufferAttribute(attributes.position,i));
    geometry.boundingSphere = local.getBoundingSphere(new Sphere());
    const part = new Mesh(geometry,mesh.material);
    part.applyMatrix4(mesh.matrix);
    mesh.parent.add(part);
    part.updateMatrixWorld();
    return part;
  });
}

export function visibility(root) {
  const batches = [], fixed = [];
  const doors = rooms.map(room => room.door && root.getObjectByName(room.door));
  // Use the entire sweep, so rotating a door does not require culling
  // again on every animation frame when the viewer is stationary.
  root.traverse(mesh => {
    if (mesh.userData.kind !== 'cabinet') return;
    const {recess,anchor,travel,openAngle,axis} = mesh.userData;
    const box = recess.clone();
    if (openAngle) {
      const other = axis === 'z' ? 'y' : 'z';
      const radius = Math.hypot(
        Math.max(anchor.x-box.min.x,box.max.x-anchor.x),
        Math.max(anchor[other]-box.min[other],box.max[other]-anchor[other])
      );
      box.min.x = anchor.x-radius;
      box.max.x = anchor.x+radius;
      box.min[other] = anchor[other]-radius;
      box.max[other] = anchor[other]+radius;
    } else box.union(recess.clone().translate(travel));
    const room = roomAt(recess.min.x,recess.min.z);
    batches.push({mesh,box,room:room === roomAt(recess.max.x,recess.max.z) ? room : -1});
  });
  root.getObjectByName('Mieszkanie')?.traverse(mesh => { if (mesh.isMesh) fixed.push(mesh); });
  for (const source of fixed) {
    for (const mesh of split(source, new Box3().setFromObject(source))) {
      const box = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
      const room = roomAt(box.min.x, box.min.z);
      batches.push({mesh, box, room:room === roomAt(box.max.x,box.max.z) ? room : -1});
    }
  }
  let x = Infinity, z = Infinity, mask = 0;
  return head => {
    if (!head) return;
    let closed = 0;
    for (let i=0; i<rooms.length; i++) {
      if (doors[i] !== null && doors[i]?.rotation.y !== 0) continue;
      const [left,right,back,front] = rooms[i].bounds;
      if (head.x < left-.15 || head.x > right+.15 || head.z < back-.15 || head.z > front+.15)
        closed |= 1 << i;
    }
    if (closed === mask && Math.hypot(x-head.x,z-head.z) < .05) return;
    x = head.x;
    z = head.z;
    mask = closed;
    for (const {mesh,box,room} of batches) {
      mesh.visible = !(room >= 0 && (closed & 1 << room)) && !hidden(box,x,z);
    }
  };
}
