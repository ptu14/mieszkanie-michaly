import { readFile } from 'node:fs/promises';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// Node-side geometry for lighting and tests. No image decoder or GPU needed.
export async function geometry(file) {
  const bytes = await readFile(file);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register(parser => ({
    name: 'skipImages',
    beforeRoot() { parser.loadTextureImage = async () => null; }
  }));
  const {scene} = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  scene.updateMatrixWorld(true);
  return scene;
}
