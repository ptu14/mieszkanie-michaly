import { Color } from 'three';

// Approximate sRGB samples from the seven Mayo Mini product photos.
// Each veneer references an existing texture in the apartment GLB.
export const palettes = {
  sofa: [
    ['03', '#dfd7cc', 'Kremowy'], ['06', '#d2bea3', 'Piaskowy'],
    ['18', '#9c8260', 'Karmelowy'], ['54', '#984c30', 'Ceglasty'],
    ['61', '#dab5a9', 'Pudrowy róż'], ['73', '#789399', 'Morski'],
    ['83', '#a8a299', 'Szary']
  ],
  wood: [
    ['Dąb jasny', '#c4aa85', '*77'], ['Dąb złoty', '#a47e51', '*1'],
    ['Orzech', '#7f5f4b', 'VENO Fornir jesionowy orzech'], ['Wenge', '#49352c', 'VENO Fornir jesionowy orzech'],
    ['Kaszmir', '#dfd8cc', '*6'], ['Szałwia', '#8e9b86', '*6'],
    ['Glina', '#a56e55', '*6'], ['Grafit', '#464744', '*6']
  ],
  wall: [
    ['Porcelana', '#f7f5ef'], ['Len', '#e7e5da'], ['Piasek', '#d6c3a9'], ['Kakao', '#ad9183'],
    ['Mgła', '#b6c3c6'], ['Oliwka', '#98a18a'], ['Las', '#4b655b'], ['Terakota', '#bd795d']
  ]
};

function hallView(x, angle) {
  return [x,1.37,-4.39, x,1.37,-5.53, angle];
}

// Camera positions and viewing targets in Three.js metres, followed by
// the horizontal angle needed to see the entire finish at this distance.
export const surfaces = {
  mayo: {kind:'sofa', name:'Mayo Mini · prawy', base:'#dfd7cc', match:/^Mayo (Boucle|Szew)$/,
    view:[29.93,1.25,-7.62, 26.98,.57,-8.43, 62]},
  rtv: {kind:'wood', name:'Salon · zabudowa RTV', base:'#a47e51', match:/^(RTV Dab|\*1 \| \*127)$/,
    view:[28.33,1.39,-8.43, 30.87,1.22,-8.39, 67]},
  glass: {kind:'wood', name:'Salon · witryna', base:'#dfd8cc', match:/^(RTV Witryna|\*6 \| \[Color B05\])$/,
    view:[28.96,1.34,-7.36, 30.88,1.22,-6.84, 74]},
  coffee: {kind:'wood', name:'Salon · stolik kawowy', base:'#7f5f4b', match:/^VENO Fornir jesionowy orzech$/,
    view:[28.9,1.12,-7.55, 28,.23,-8, 58]},
  lower: {kind:'wood', name:'Kuchnia · dół, słupki i wyspa', base:'#a47e51', match:/^(\*1( \| (openskp_material_2|\*8|C01_Vanilla_Cream))?|openskp_material_2 \| \*1)$/,
    view:[27.24,1.41,-4.73, 28.95,1,-3.47, 88]},
  upper: {kind:'wood', name:'Kuchnia · górne szafki', base:'#dfd8cc', match:/^\*6( \| openskp_material_2)?$/,
    view:[28.46,1.53,-4.88, 28.39,1.76,-3.29, 98]},
  szafaHol: {kind:'wood', name:'Korytarz · cała szafa', base:'#947f5c', parts:['hol1','hol2','hol3'],
    view:hallView(32.649,104)},
  hol1: {kind:'wood', name:'Korytarz · lewy segment', base:'#947f5c', match:/^Fornir hol 1$/,
    view:hallView(31.739,72)},
  hol2: {kind:'wood', name:'Korytarz · środkowy segment', base:'#947f5c', match:/^Fornir hol 2$/,
    view:hallView(32.649,72)},
  hol3: {kind:'wood', name:'Korytarz · prawy segment', base:'#947f5c', match:/^Fornir hol 3$/,
    view:hallView(33.559,72)},
  wardrobes: {kind:'wood', name:'Szafy w pokojach', base:'#947f5c', match:/^\*(75|77)( \| \*(75|77))?$/,
    view:[40.55,1.27,-7.74, 39.28,1.16,-8.24, 88]},
  bath: {kind:'wood', name:'Łazienka · szafki', base:'#ae8a6c', match:/^\*24 \| openskp_material_2$/,
    view:[36.88,1.39,-5.85, 36.72,1.09,-4.55, 88]},
  salon: {kind:'wall', name:'Salon i kuchnia', base:'#e7e5da', match:/^Farba salon$/,
    view:[29.11,1.53,-6.96, 27.72,1.25,-9.6, 70]},
  hol: {kind:'wall', name:'Przedpokój', base:'#e7e5da', match:/^Farba hol$/,
    view:[34.82,1.54,-4.7, 35.76,1.28,-7.3, 77]},
  pokoj1: {kind:'wall', name:'Pierwszy pokój', base:'#e7e5da', match:/^Farba pokoj1$/,
    view:[32.27,1.41,-7.61, 34.52,1.26,-8.48, 80]},
  pokoj2: {kind:'wall', name:'Drugi pokój', base:'#e7e5da', match:/^Farba pokoj2$/,
    view:[36.56,1.47,-8.21, 37.93,1.26,-9.64, 83]},
  sypialnia: {kind:'wall', name:'Sypialnia i gabinet', base:'#e7e5da', match:/^Farba sypialnia$/,
    view:[40.22,1.24,-8.13, 41.17,1.30,-6.29, 86]}
};

export const finishKey = 'mieszkanie-materialy-v1';
export const surfaceIds = Object.keys(surfaces);
const average = {'*1':'#a47e51', '*6':'#dfd8cc', '*77':'#947f5c', 'VENO Fornir jesionowy orzech':'#7f5f4b'};
const valid = value => typeof value === 'string' && /^#[a-f0-9]{6}$/i.test(value);

export function createFinishes(root) {
  const materials = new Set(), maps = new Map(), groups = new Map();
  const values = {};
  root.traverse(node => { if (node.isMesh) materials.add(node.material); });
  for (const mat of materials) {
    if (mat.map) maps.set(mat.name, mat.map);
    const id = surfaceIds.find(key => surfaces[key].match?.test(mat.name));
    if (!id) continue;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push({mat, color:mat.color.clone(), map:mat.map, bump:mat.bumpMap});
  }

  function apply(id, value) {
    const {kind} = surfaces[id];
    const sample = palettes[kind].find(entry => entry[1] === value);
    for (const {mat,color,map,bump} of groups.get(id) ?? []) {
      mat.color.copy(color);
      if (value) mat.color.set(value);
      if (value && mat.name === 'Mayo Szew') mat.color.multiplyScalar(.77);
      if (kind !== 'wood') continue;
      // Preserve the model's UVs, including on open and moving cupboard fronts.
      const source = sample?.[2] ?? '*77';
      const next = value ? maps.get(source) : map;
      if (value && next) {
        const rgb = new Color(average[source]);
        mat.color.multiply(new Color(1/rgb.r, 1/rgb.g, 1/rgb.b));
      }
      if (mat.map !== next) {
        mat.map = next ?? null;
        if (mat.isMeshStandardMaterial) mat.bumpMap = value ? next ?? null : bump;
        mat.needsUpdate = true;
      }
    }
    if (value) values[id] = value;
    else delete values[id];
  }

  let saved;
  try { saved = JSON.parse(localStorage.getItem(finishKey)); } catch {}
  for (const id of groups.keys()) if (valid(saved?.[id])) apply(id, saved[id].toLowerCase());

  // Store only individual sections so a group choice can never override a
  // subsequent single-door-pair edit when restoring a saved layout.
  const targets = id => surfaces[id]?.parts ?? [id];
  const current = id => values[id] ?? surfaces[id].base;

  return {
    value(id) {
      const parts = targets(id);
      const color = current(parts[0]);
      return parts.every(key => current(key) === color) ? color : null;
    },
    changed: id => id ? targets(id).some(key => values[key]) : Boolean(Object.keys(values).length),
    texture: name => maps.get(name),
    set(id, value) {
      if (value !== null && !valid(value)) return;
      for (const key of targets(id)) {
        if (groups.has(key)) apply(key, value?.toLowerCase());
      }
      try {
        if (Object.keys(values).length) localStorage.setItem(finishKey, JSON.stringify(values));
        else localStorage.removeItem(finishKey);
      } catch {}
    },
    reset() {
      for (const id of Object.keys(values)) apply(id, null);
      try { localStorage.removeItem(finishKey); } catch {}
    }
  };
}
