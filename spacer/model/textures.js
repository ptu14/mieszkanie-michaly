// Both inputs come from gltfpack on the same scene. Retain the larger WebP
// for architectural finishes and upholstery, using the small one for props.
// The compressed Meshopt streams stay byte-identical. Restore only
// the thin arches, sofa seams, TV trim and close-up appliance details.
import { readFile, writeFile } from 'node:fs/promises';
import { deepStrictEqual, strictEqual } from 'node:assert';

async function read(path) {
  const file = await readFile(path);
  const end = 20 + file.readUInt32LE(12);
  return {json:JSON.parse(file.subarray(20,end)), data:file.subarray(end+8)};
}

const high = await read(process.argv[2]);
const low = await read(process.argv[3]);
const {json} = high;
deepStrictEqual(json.images,low.json.images);
deepStrictEqual(json.textures,low.json.textures);
const retain = new Set();
const large = /^(\*(1|6|14|24|28|51|52|71|74|75|77|78|122|123|124|126|127)( |$)|VENO|Dąb naturalny|CARNOS|PUIK|BICHENO|ODETTE|FINN Wełna|SHAPE Kremowa|ZARA Dąb|Screenshot|Capture d’écran)/;
for (const material of json.materials) {
  const slot = material.pbrMetallicRoughness?.baseColorTexture;
  if (slot && large.test(material.name)) retain.add(json.textures[slot.index].extensions.EXT_texture_webp.source);
}

// Rebuild the BIN chunk from the actual buffer ranges, including the
// compressed views. Buffer 1 is virtual and retains its unpacked offsets.
const chunks = [];
let length = 0;
function append(bytes) {
  const offset = length;
  const pad = (4-bytes.length%4)%4;
  chunks.push(bytes,Buffer.alloc(pad));
  length += bytes.length + pad;
  return offset;
}
for (const [i,view] of json.bufferViews.entries()) {
  const stream = view.extensions?.EXT_meshopt_compression ?? view;
  strictEqual(stream.buffer,0);
  const image = json.images.findIndex(img => img.bufferView === i);
  const compact = image >= 0 && !retain.has(image);
  const src = compact ? low.json.bufferViews[i] : stream;
  const bytes = (compact ? low : high).data.subarray(src.byteOffset,src.byteOffset+src.byteLength);
  strictEqual(bytes.length,src.byteLength);
  stream.byteOffset = append(bytes);
  stream.byteLength = bytes.length;
}

// Blender emits tightly packed accessors, sometimes in shared views. Copy
// just the requested ranges, preserving the packed materials and textures.
const raw = await read(process.argv[5]);
function original(index) {
  const acc = raw.json.accessors[index];
  const view = raw.json.bufferViews[acc.bufferView];
  const stride = {SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[acc.type] *
    {5121:1,5123:2,5125:4,5126:4}[acc.componentType];
  strictEqual(view.byteStride ?? stride,stride);
  const start = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const bytes = raw.data.subarray(start,start+acc.count*stride);
  strictEqual(bytes.length,acc.count*stride);
  const bufferView = json.bufferViews.push({
    buffer:0,byteOffset:append(bytes),byteLength:bytes.length,target:view.target
  })-1;
  return json.accessors.push({...acc,bufferView,byteOffset:0})-1;
}
for (const node of json.nodes) {
  if (!/^(Luki_witryny|Panel_Witryna_\d+|Philips_8001|Mayo_Mini|Robot_Thermomix)$/.test(node.name)) continue;
  const source = raw.json.nodes.find(n => n.name === node.name);
  const parts = raw.json.meshes[source.mesh].primitives;
  for (const part of json.meshes[node.mesh].primitives) {
    const name = json.materials[part.material].name;
    const from = parts.find(p => raw.json.materials[p.material].name === name);
    part.indices = original(from.indices);
    for (const key of Object.keys(part.attributes)) part.attributes[key] = original(from.attributes[key]);
  }
}
json.buffers[0].byteLength = length;
const utf8 = Buffer.from(JSON.stringify(json));
const header = Buffer.alloc(20), bin = Buffer.alloc(8);
const pad = Buffer.alloc((4-utf8.length%4)%4,32);
header.write('glTF');
header.writeUInt32LE(2,4);
header.writeUInt32LE(28+utf8.length+pad.length+length,8);
header.writeUInt32LE(utf8.length+pad.length,12);
header.write('JSON',16);
bin.writeUInt32LE(length,0);
bin.write('BIN',4);
await writeFile(process.argv[4], Buffer.concat([header,utf8,pad,bin,...chunks]));
