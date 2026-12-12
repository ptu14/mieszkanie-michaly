import { readFile } from 'node:fs/promises';
import { geometry } from '../model/geometry.js';
import { Apartment } from '../shared/apartment.js';

export async function loadModel() {
  const file = name => new URL('../../docs/model/' + name, import.meta.url);
  return new Apartment(await geometry(file('mieszkanie.glb')), JSON.parse(await readFile(file('navigation.json'))));
}
