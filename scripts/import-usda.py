"""Import the public-domain USDA SR Legacy CSV release. Never invent absent values.
Usage: python scripts/import-usda.py [--dry-run]
Download URL and hash are retained in the generated report. Cached ZIP is ignored.
"""
import csv,json,hashlib,zipfile,urllib.request,argparse,collections
from pathlib import Path
parser=argparse.ArgumentParser();parser.add_argument('--dry-run',action='store_true');args=parser.parse_args()
url='https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip'
cache=Path('.nutrition-import');cache.mkdir(exist_ok=True);archive=cache/'sr.zip'
if not archive.exists(): urllib.request.urlretrieve(url,archive)
root=cache/'sr'
if not root.exists():
 with zipfile.ZipFile(archive) as z:z.extractall(root)
p=next(root.iterdir())
def rows(name):return csv.DictReader(open(p/(name+'.csv'),encoding='utf-8-sig'))
categories={r['id']:r['description'] for r in rows('food_category')}
# Whole, useful ingredient groups; include broths and documented restaurant foods,
# but preserve USDA's US-market and 2018 release identity, never call these Pakistani labels.
keep={'1','2','4','5','6','9','11','12','16','20','25'}
selected={r['fdc_id']:r for r in rows('food') if r['food_category_id'] in keep}
core={'1008':'calories','1003':'protein','1005':'carbs','1004':'fat','1079':'fiber'}
extra={'1087':('calcium',1),'1089':('iron',1),'1090':('magnesium',1),'1091':('phosphorus',1),'1092':('potassium',1),'1093':('sodium',1),'1095':('zinc',1),'1098':('copper',1000),'1101':('manganese',1),'1103':('selenium',1),'1106':('vitaminA',1),'1162':('vitaminC',1),'1114':('vitaminD',1),'1109':('vitaminE',1),'1185':('vitaminK',1),'1165':('vitaminB1',1),'1166':('vitaminB2',1),'1167':('niacin',1),'1170':('vitaminB5',1),'1175':('vitaminB6',1),'1177':('folateTotal',1),'1190':('vitaminB9',1),'1178':('vitaminB12',1),'1180':('choline',1),'2000':('sugar',1),'1258':('saturatedFat',1),'1292':('monounsaturatedFat',1),'1293':('polyunsaturatedFat',1),'1257':('transFat',1),'1253':('cholesterol',1),'1062':('energyKj',1)}
values=collections.defaultdict(dict);details=collections.defaultdict(dict)
for r in rows('food_nutrient'):
 fid,nid=r['fdc_id'],r['nutrient_id']
 if fid not in selected or not r['amount']:continue
 v=float(r['amount'])
 if v<0:continue
 if nid in core:values[fid][core[nid]]=v
 if nid in extra:
  key,factor=extra[nid];details[fid][key]=round(v*factor,6)
units=collections.defaultdict(dict)
for r in rows('food_portion'):
 fid=r['fdc_id']
 if fid not in selected:continue
 try:
  weight=float(r['gram_weight'])/float(r['amount']);name=r['modifier'].strip()
  if weight>0 and name and name not in ['g','kg']:units[fid][name]=weight
 except (ValueError,ZeroDivisionError):pass
result=[];rejected=[]
for fid,r in selected.items():
 n=values[fid]
 if any(k not in n for k in ['calories','protein','carbs','fat']):rejected.append({'id':fid,'reason':'Missing essential macros'});continue
 missing=[k for k in core.values() if k not in n]
 result.append({'id':'usda-sr-'+fid,'name':r['description'],'category':categories[r['food_category_id']],'grams':100,'unit':'100 g edible portion',**{k:n.get(k,0) for k in core.values()},'details':details[fid],**({'missing':missing} if missing else {}),'units':units[fid], 'source':'USDA FoodData Central · SR Legacy 2018','note':'US reference, per 100 g edible portion. Raw/cooked state and household portions follow the source. Not a Pakistani restaurant formulation.','provenance':{'source':'USDA FoodData Central','url':'https://fdc.nal.usda.gov/food-details/'+fid+'/nutrients','externalId':fid,'market':'US','retrieved':'2026-11-28','published':r['publication_date'],'basis':'100 g edible portion','method':'composition','license':'CC0-1.0'}})
report={'source':url,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'release':'SR Legacy April 2018','retrieved':'2026-11-28','imported':len(result),'rejected':rejected,'categories':dict(collections.Counter(r['category'] for r in result)),'nutrientCoverage':dict(collections.Counter(k for r in result for k in r['details']))}
print(json.dumps(report,indent=2))
if not args.dry_run:
 Path('public/data/usda-sr.json').write_text(json.dumps(result,separators=(',',':')),encoding='utf-8')
 Path('public/data/usda-import-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
