import pymupdf as f,json
from shapely.geometry import Polygon,LineString
from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=f.open('/Users/mateusz/.t3/userdata/attachments/d0134805-3d3f-44f5-b93e-7c58e813df98-6aefe435-6fbb-472d-bf14-d14c7b90b796-pdf.pdf')[0]
# Apartment perimeter, outside exterior wall and balcony; excludes adjoining units.
poly=[(81,273),(119,263),(119,145),(817,145),(817,277),(651,277),(651,293),(597,293),(597,369),(474,369),(474,412),(152,416),(152,402),(81,402)]
def inside(pt):
 x,y=pt; c=False
 for a,b in zip(poly,poly[1:]+poly[:1]):
  if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
 return c
boundary=Polygon(poly)
paths=[]
for d in p.get_drawings():
 col=d.get('color')
 if col is None:
  col=d.get('fill')
  if col is None or sum(col)/3>.9:continue
 if max(col)-min(col)>.1:continue
 for it in d['items']:
  typ=it[0]; pts=[]
  if typ=='l':pts=[list(it[1]),list(it[2])]
  elif typ=='re':
   r=it[1];pts=[[r.x0,r.y0],[r.x1,r.y0],[r.x1,r.y1],[r.x0,r.y1],[r.x0,r.y0]]
  elif typ=='qu':
   q=it[1];pts=[list(q.ul),list(q.ur),list(q.lr),list(q.ll),list(q.ul)]
  elif typ=='c':
   a,b,c,e=it[1:];pts=[[(1-t)**3*a[k]+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*e[k] for k in (0,1)] for t in [i/16 for i in range(17)]]
  if pts:
   clipped=LineString(pts).intersection(boundary)
   parts=list(clipped.geoms) if hasattr(clipped,'geoms') else [clipped]
   for part in parts:
    if part.geom_type=='LineString' and part.length>0.001:paths.append({'p':list(part.coords),'w':d.get('width') or .333344,'gray':sum(col)/3})
(root/'output/plan_vectors.json').write_text(json.dumps(paths))
p.get_pixmap(matrix=f.Matrix(4,4)).save(str(root/'output/plan_reference.png'))
print('paths',len(paths))
