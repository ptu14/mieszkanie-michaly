// Opaque floor-to-ceiling sections of A1.108, excluding all door openings.
// [fixed world axis, coordinate, lower and upper limits on the other axis]
export const partitions = [
  ['x', 31.24, -9.66, -5.53],
  ['x', 31.16, -4.36, -3.00],
  ['x', 34.05, -6.27, -5.55],
  ['x', 34.54, -9.66, -7.37],
  ['x', 35.46, -6.01, -4.32],
  ['x', 38.67, -5.87, -4.15],
  ['x', 38.67, -9.66, -7.14],
  ['z', -4.24, 31.32, 31.83],
  ['z', -4.24, 32.76, 33.60],
  ['z', -6.17, 31.33, 33.98],
  ['z', -6.00, 35.48, 36.44],
  ['z', -6.00, 37.40, 38.51],
  ['z', -7.30, 34.12, 35.55],
  ['z', -7.30, 36.50, 38.60]
];

// Conservative interior rectangles. Only batches fully inside them can
// disappear behind a closed door.
export const rooms = [
  {door:'Drzwi_05', bounds:[31.2,33.61,-4.18,-2.97]},
  {door:'Drzwi_01', bounds:[31.24,34.05,-9.69,-6.18]},
  {door:'Drzwi_02', bounds:[34.55,38.66,-9.69,-7.31]},
  {door:'Drzwi_03', bounds:[38.68,43.86,-9.69,-6.06]},
  {door:'Drzwi_04', bounds:[35.46,38.65,-5.99,-4.27]}
];
