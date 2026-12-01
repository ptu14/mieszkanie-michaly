import json
from pathlib import Path
from shapely.geometry import box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles
# Pairs of thick PDF contour faces, in source page points. Openings bridged.
r=[
(127.715,152.223,797.372,158.891),
(127.715,152.223,134.381,266.487),
(127.715,259.821,156.605,266.487),
(149.939,259.821,156.605,414.085),
(149.939,407.419,418.097,414.085),
(411.431,359.084,418.097,414.085),
(411.431,359.084,600.511,365.750),
(593.845,293.155,600.511,365.750),
(593.845,293.710,665.515,300.377),
(643.477,266.487,650.143,293.710),
(643.477,266.487,797.372,273.155),
(790.705,152.223,797.372,273.155),
(321.983,158.891,324.946,313.712),
(324.946,287.416,429.024,290.379),
(426.060,245.376,429.024,313.712),
(426.060,245.376,600.142,248.339),
(444.210,158.891,447.173,248.339),
(597.178,158.891,600.142,296.858),
(744.591,158.891,747.555,266.487),
(477.914,293.155,593.845,296.858),
(477.914,293.155,481.618,359.084),
(321.983,358.529,411.431,362.232),
(318.279,354.825,321.983,407.419),
# Service shafts shown with thick outlines in the source.
(301.611,351.121,305.315,407.419),
(301.611,351.121,321.983,354.825),
(481.618,333.713,496.063,337.417),
(492.359,333.713,496.063,359.084),
]
p=unary_union([box(*v) for v in r]);assert p.is_valid
polys=list(p.geoms) if hasattr(p,'geoms') else [p]
verts=[];faces=[];index={}
def ix(pt):
 k=tuple(round(v,6) for v in pt)
 if k not in index:index[k]=len(verts);verts.append(k)
 return index[k]
loops=[]
for poly in polys:
 for ring in [poly.exterior,*poly.interiors]:loops.append(list(ring.coords))
 for t in constrained_delaunay_triangles(poly).geoms:
  a=list(t.exterior.coords)[:3]
  # PDF y is inverted when mapped to Blender, so clockwise PDF triangles face up.
  cross=(a[1][0]-a[0][0])*(a[2][1]-a[0][1])-(a[1][1]-a[0][1])*(a[2][0]-a[0][0])
  if cross>0:a.reverse()
  faces.append([ix(v) for v in a])
Path('output/wall_footprint.json').write_text(json.dumps({'verts':verts,'faces':faces,'loops':loops,'rectangles':r}))
print('Connected footprints:',len(polys),'closed contours:',len(loops),'area PDF pts squared:',p.area)
