"""Build transparent recipe estimates from imported USDA ingredient records.
These are authored example recipes, not analytical Pakistani composition data.
Water and final cooked weights are deliberately not inferred.
"""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
foods=json.loads((root/'public/data/usda-sr.json').read_text(encoding='utf-8'))
lookup={f['id'].replace('usda-sr-',''):f for f in foods}
I={'rice':'169756','onion':'170000','tomato':'170457','oil':'172336','yogurt':'171284','chickpeas':'173757','peas':'170419','spinach':'168462','potato':'170026','okra':'169260','eggplant':'169228','cauliflower':'169986','chicken':'171077','lentils':'172420','mung':'174256','flour':'168893','ghee':'173412','cumin':'170923','turmeric':'172231','ginger':'169231','garlic':'169230'}
recipes=[
('Chicken biryani','chicken-biryani',['بریانی','murghi biryani'],4,dict(chicken=500,rice=300,onion=150,tomato=150,yogurt=100,oil=40,ginger=10,garlic=10,cumin=3,turmeric=2)),
('Chicken pulao','chicken-pulao',['murghi pulao'],4,dict(chicken=500,rice=300,onion=150,oil=30,cumin=3,ginger=10,garlic=10)),
('Matar pulao','matar-pulao',['pea rice'],4,dict(rice=300,peas=200,onion=100,oil=25,cumin=3)),
('Chana pulao','chana-pulao',['channay chawal'],4,dict(rice=300,chickpeas=300,onion=100,oil=25,cumin=3)),
('Moong dal khichdi','moong-khichdi',['khichri'],4,dict(rice=200,mung=150,oil=15,cumin=2,turmeric=2)),
('Masoor dal','masoor-dal',['مسور دال','daal'],4,dict(lentils=250,onion=100,tomato=150,oil=20,garlic=10,turmeric=2)),
('Moong dal','moong-dal',['مونگ دال'],4,dict(mung=250,onion=100,tomato=150,oil=20,garlic=10,turmeric=2)),
('Chana masala','chana-masala',['chole','channay'],4,dict(chickpeas=600,onion=150,tomato=200,oil=25,cumin=3,ginger=10,garlic=10)),
('Aloo palak','aloo-palak',['آلو پالک'],4,dict(potato=400,spinach=400,onion=100,tomato=150,oil=25,garlic=10)),
('Aloo gobi','aloo-gobi',['آلو گوبھی'],4,dict(potato=400,cauliflower=400,onion=100,tomato=150,oil=25,turmeric=2)),
('Bhindi masala','bhindi-masala',['بھنڈی'],4,dict(okra=600,onion=150,tomato=150,oil=30,cumin=3)),
('Baingan bharta','baingan-bharta',['بینگن'],4,dict(eggplant=600,onion=150,tomato=200,oil=30,garlic=10)),
('Chicken karahi','chicken-karahi',['کڑاہی'],4,dict(chicken=600,tomato=400,oil=40,ginger=20,garlic=15,cumin=3)),
('Chicken keema','chicken-keema',['murghi qeema'],4,dict(chicken=600,onion=150,tomato=200,oil=30,ginger=10,garlic=10)),
('Chicken palak','chicken-palak',['saag chicken'],4,dict(chicken=500,spinach=400,onion=150,tomato=200,oil=30,garlic=10)),
('Plain chapati','plain-chapati',['roti','روٹی'],4,dict(flour=200)),
('Plain paratha','plain-paratha',['پراٹھا'],4,dict(flour=200,ghee=40)),
('Aloo paratha','aloo-paratha',['آلو پراٹھا'],4,dict(flour=200,potato=300,ghee=40,cumin=2)),
]
result=[]
for name,slug,aliases,servings,weights in recipes:
 ingredients=[(lookup[I[k]],grams) for k,grams in weights.items()]
 core={k:round(sum(f[k]*g/100 for f,g in ingredients)/servings,3) for k in ['calories','protein','carbs','fat','fiber']}
 # Only minerals and stable macro details. Cooking losses are not modeled.
 details={}
 for key in ['calcium','iron','magnesium','phosphorus','potassium','sodium','zinc','copper','manganese','selenium','saturatedFat','sugar']:
  if all(key in f.get('details',{}) for f,g in ingredients):details[key]=round(sum(f['details'][key]*g/100 for f,g in ingredients)/servings,5)
 missing=[k for k in core if any(k in f.get('missing',[]) for f,g in ingredients)]
 recipe=[{'foodId':f['id'],'name':f['name'],'grams':g} for f,g in ingredients]
 result.append(dict(id='recipe-reference-'+slug,name=name+' · example recipe',category='Pakistani recipe estimates',aliases=aliases,unit=f'portion (1/{servings} recipe)',grams=1,servingOnly=True,**core,details=details,missing=missing,source='Calculated recipe · USDA SR Legacy ingredients',recipeIngredients=recipe,note='Example recipe, not a measured regional dish. No added salt included. Water and cooked weight are unspecified; log fractions of the recipe only. Assumes all ingredients and cooking liquid are consumed. Heat-sensitive vitamins are omitted. Adjust your own recipe for oil, salt, yield and preparation. Ingredients for the whole batch: '+ '; '.join(f"{g} g {f['name']} [FDC {f['id'].replace('usda-sr-','')}]" for f,g in ingredients),provenance=dict(source='CalNutriFit recipe calculation from USDA SR Legacy',url='https://fdc.nal.usda.gov/',externalId=slug,market='Pakistani-style example; US ingredient references',retrieved='2026-11-28',basis=f'1/{servings} recipe; no gram conversion',method='recipe',license='CC0 ingredient data; authored example recipe')))
(root/'public/data/regional-recipes.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(f'Built {len(result)} traceable recipe estimates; no invented cooked weights or broth extraction values.')
