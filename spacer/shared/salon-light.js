import { TextureLoader, LinearFilter, NoColorSpace } from 'three';

export async function loadSalonLight(url) {
  const atlas = await new TextureLoader().loadAsync(url);
  atlas.colorSpace = NoColorSpace;
  // Already filtered in Cycles. Coarse mip levels would merge adjacent charts.
  atlas.generateMipmaps = false;
  atlas.minFilter = atlas.magFilter = LinearFilter;
  return atlas;
}

// The flat architectural receivers share a world-space projection with
// model/salon-bake.py. Leave furniture, returns, glass and trim on the
// dynamic grid. Fade back to it where the floor opens into the corridor.
export const salonGLSL = `
uniform sampler2D salonLight;
vec3 shadeSalon(vec3 point, vec3 N, vec3 albedo, vec3 lit, float lamps) {
  vec3 p = vec3(point.x, -point.z, point.y);
  if (p.x < 26.135 || p.x > 31.204 || p.y < 2.968 || p.y > 9.684) return lit;
  vec2 chart;
  float blend = .86;
  vec2 floorUV = p.xy - vec2(26.139,2.968);
  if (N.y > .89 && p.z >= -.003 && p.z <= .020) {
    chart = vec2(10.,10.) + floorUV * 74.;
  } else if (N.y < -.99 && abs(p.z - 2.56) < .003) {
    chart = vec2(10.,530.) + floorUV * 74.;
  } else if (N.z > .99 && abs(p.y - 9.68) < .003) {
    chart = vec2(10.,1050.) + vec2(floorUV.x,p.z) * 72.;
  } else if (N.x > .99 && abs(p.x - (p.y > 6.954 ? 26.139 : 26.739)) < .003) {
    chart = vec2(10.,1260.) + vec2(floorUV.y,p.z) * 72.;
  } else {
    return lit;
  }
  blend *= 1. - smoothstep(30.42,31.2,p.x) * (1.-smoothstep(5.5,5.95,p.y));
  vec2 uv = chart / vec2(1024.,1536.);
  vec3 daylight = texture2D(salonLight,uv).rgb;
  vec3 bulbs = texture2D(salonLight,uv+vec2(.5,0.)).rgb;
  vec3 E = 4.*(1.48*daylight*daylight + lamps*bulbs*bulbs);
  return mix(lit, albedo*E, blend);
}
`;
