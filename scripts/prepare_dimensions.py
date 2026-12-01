import pymupdf as f,json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=f.open('/Users/mateusz/.t3/userdata/attachments/d0134805-3d3f-44f5-b93e-7c58e813df98-6aefe435-6fbb-472d-bf14-d14c7b90b796-pdf.pdf')[0]
exec((root/'scripts/extract_plan.py').read_text().split('paths=[]')[0])
labels=[];seen=set()
for b in p.get_text('dict')['blocks']:
 for l in b.get('lines',[]):
  for s in l['spans']:
   t=''.join(chr(ord(c)+30) for c in s['text']).strip()
   if s['font']!='RomanS' or not re.fullmatch(r'\d+(?:\.\d+)?',t):continue
   x,y=s['origin'];key=(t,round(x,1),round(y,1))
   if key in seen or not inside((x,y)):continue
   seen.add(key);labels.append({'text':t.replace('.',','),'p':[x,y],'dir':l['dir'],'size':s['size']})
(root/'output/dimensions.json').write_text(json.dumps(labels))
print(len(labels))
