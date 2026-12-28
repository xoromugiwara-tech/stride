"""Local import of a user-supplied Anuvaad INDB file. No third-party libraries or network."""
import argparse,csv,json,re,math,zipfile,pathlib,xml.etree.ElementTree as ET
def records(p,sheet):
 if p.suffix.lower()=='.csv':
  with p.open(encoding='utf-8-sig',newline='') as f:yield from csv.reader(f)
  return
 with zipfile.ZipFile(p) as z:
  if sum(i.file_size for i in z.infolist())>100_000_000:raise ValueError('Workbook too large')
  def xml(path):return ET.fromstring(z.read(path))
  strings=[]
  if 'xl/sharedStrings.xml' in z.namelist():
   strings=[''.join(t.text or '' for t in si.findall('.//{*}t')) for si in xml('xl/sharedStrings.xml')]
  for row in xml('xl/worksheets/sheet%d.xml'%sheet).findall('.//{*}row'):
   values=[]
   for cell in row.findall('{*}c'):
    idx=0
    for letter in re.match('[A-Z]+',cell.get('r')).group():idx=idx*26+ord(letter)-64
    if idx>16384:raise ValueError('Invalid column')
    v=cell.findtext('{*}v','')
    if cell.get('t')=='s':v=strings[int(v)]
    if cell.get('t')=='inlineStr':v=''.join(t.text or '' for t in cell.findall('.//{*}t'))
    values+=['']*(idx-len(values));values[idx-1]=v
   yield values
def convert(rows,cols):
 def num(row,k):
  if k<1 or k>len(row):return None
  try:x=float(row[k-1])
  except (ValueError,TypeError):return None
  return x if math.isfinite(x) and 0<=x<=100000 else None
 out=[]
 for row in rows:
  name=row[cols[0]-1].strip() if len(row)>=cols[0] else ''
  v=[num(row,k) for k in cols[1:]]
  if name and None not in v[:4] and v[0]>0:
   out.append(dict(name=name[:150]+' · INDB',unit='g',size=100,v=v))
 return out
if __name__=='__main__':
 ap=argparse.ArgumentParser(description='Inspect headers first. Supply 1-based column numbers for NAME and PER 100 G ONLY: kcal, protein g, carbs g, fat g, fibre g, calcium mg, iron mg, potassium mg, sodium mg, vitamin C mg, magnesium mg, B12 micrograms. Use 0 for missing optional fields.')
 ap.add_argument('file',type=pathlib.Path);ap.add_argument('--sheet',type=int,default=1);ap.add_argument('--columns',nargs=13,type=int)
 args=ap.parse_args();rows=records(args.file,args.sheet)
 if not args.columns:
  for _,r in zip(range(4),rows):print(' | '.join(str(i+1)+' '+v for i,v in enumerate(r)))
 else:
  if min(args.columns[:5])<1 or min(args.columns)<0:ap.error('First five columns required')
  items=convert(rows,args.columns)
  if not items:ap.error('No suitable records. Check sheet and units.')
  dest=pathlib.Path(__file__).parent/'dist'/'diary.js'
  marker='// Local Indian Nutrient Databank snapshot'
  code=dest.read_text(encoding='utf8').split(marker)[0].rstrip()
  dest.write_text(code+'\n'+marker+'\nglobalThis.indianFoods='+json.dumps(items,ensure_ascii=True).replace('<','\\u003c')+';\n',encoding='utf8')
  print('Imported',len(items),'local foods. Run node pack.cjs to refresh your preview.')

