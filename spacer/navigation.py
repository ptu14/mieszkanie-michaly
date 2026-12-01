import json
from pathlib import Path
from shapely.geometry import Polygon, box, Point
from shapely.ops import unary_union
from collections import deque
data=json.loads(Path('output/wall_footprint.json').read_text())
scale=37.0386007408
def world(x,y):return ((x-135)/scale,(y-409)/scale)
def rect(x,y,X,Y):return box(*world(x,y),*world(X,Y))
shell=max((Polygon([world(*v) for v in loop]) for loop in data['loops']),key=lambda p:p.area)
walls=unary_union([rect(*r) for r in data['rectangles']])
# Six internal doorways, in the same coordinates as the Blender Boolean cutters.
cuts=[(425,251.672,431,284.266),(484.582,244,517.175,250),(596,254.266,602,286.859),(743,187.596,749,220.189),(346.057,357,378.652,364),(517.175,292,549.769,298)]
walls=walls.difference(unary_union([rect(*r) for r in cuts]))
furniture=[box(.58,-.65,4.50,-.04),box(3.83,-1.60,4.50,-.04),box(1.59,-2.543,2.99,-1.84),box(1.84,-4.343,2.74,-2.543),box(.01,-5.50,.96,-4.10),box(.01,-6.60,1.58,-5.50),box(.536,-3.86,.68,-3.06),box(.61,-6.75,1.51,-6.61),box(5.22,-6.75,5.82,-6.61),box(9.09,-6.75,9.69,-6.61),box(12.74,-6.75,13.84,-6.61),box(4.648,-6.753,5.048,-2.593),box(1.325,-5.34,2.275,-4.76)]
for x in [1.67,2.91]:
 for z in [-3.003,-3.883]:furniture.append(box(x-.25,z-.24,x+.25,z+.24))
space=shell.difference(unary_union([walls,*furniture])).buffer(-.16)
step=.04;x0=-1;z0=-7;width=485;height=183
import numpy as np,shapely,base64
mask=shapely.contains_xy(space,x0+np.arange(width)[None,:]*step,z0+np.arange(height)[:,None]*step)
def cell(x,z):return round((z-z0)/step),round((x-x0)/step)
start=cell(3.7,-3.18);q=deque([start]);seen={start}
while q:
 y,x=q.popleft()
 for k in [(y+1,x),(y-1,x),(y,x+1),(y,x-1)]:
  if 0<=k[0]<height and 0<=k[1]<width and mask[k] and k not in seen:seen.add(k);q.append(k)
for p in [(250,220),(360,210),(515,215),(670,215),(766,215),(519,319),(360,380),(460,276)]:assert cell(*world(*p)) in seen,p
Path('spacer/navigation.json').write_text(json.dumps(dict(width=width,height=height,x0=x0,z0=z0,step=step,data=base64.b64encode(np.packbits(mask.ravel()).tobytes()).decode())))
print('Eight room centres reachable')
