// Approximate generic composition. Values per listed amount, not brand-specific label data.
const diary=(()=>{
 const labels=['Energy','Protein','Carbs','Fat','Fibre','Calcium','Iron','Potassium','Sodium','VitaminC','Magnesium','VitaminB12']
 const title=s=>s.replace('Vitamin','Vitamin ')
 const units=['kcal','g','g','g','g','mg','mg','mg','mg','mg','mg','μg']
 const groups=['Breakfast','Lunch','Dinner','Snacks']
 // Optional local INDB import is appended by import-indb.py.
 const raw=[
 ['oats','Rolled oats · dry',379,13.2,67.7,6.5,10.1,52,4.3,362,6,0,138,0],
 ['milk','Whole milk',61,3.2,4.8,3.3,0,113,.03,132,43,0,10,.45],
 ['rice','White rice · dry',365,7.1,80,.7,1.3,28,.8,115,5,0,25,0],
 ['curd','Plain curd / yogurt',61,3.5,4.7,3.3,0,121,.05,155,46,.5,12,.37],
 ['banana','Banana · medium',105,1.3,27,.4,3.1,6,.3,422,1,10,32,0],
 ['eggs','Egg · large',72,6.3,.4,4.8,0,28,.9,69,71,0,6,.45],
 ['toor','Toor dal · dry',343,22,63,1.5,15,130,5.2,1392,17,0,183,0],
 ['moong','Moong dal · dry',347,24,63,1.2,16,132,6.7,1246,15,4.8,189,0],
 ['atta','Atta / whole wheat flour',340,13,72,2.5,10.7,34,3.6,363,2,0,137,0],
 ['chickpeas','Chickpeas · dry',378,20,63,6,12,57,4.3,718,24,4,79,0],
 ['peanuts','Raw peanuts',567,25.8,16,49,8.5,92,4.6,705,18,0,168,0],
 ['paneer','Paneer',265,18,1.2,21,0,208,null,null,null,null,null,null],
 ['tomato','Tomato',18,.9,3.9,.2,1.2,10,.27,237,5,14,11,0],
 ['soya','Soya chunks · dry',345,52,33,.5,13,null,null,null,null,null,null,null],
 ['cooked','White rice · cooked',130,2.7,28,.3,.4,10,.2,35,1,0,12,0],
 ['roti','Chapati / roti · 30 g atta, plain',102,3.9,21.6,.75,3.2,10,1.1,109,.6,0,41,0],
 ['chana','Chana / chickpeas · boiled',164,8.9,27.4,2.6,7.6,49,2.9,291,7,1.3,48,0],
 ['dal','Lentils / dal · boiled',116,9,20,.4,7.9,19,3.3,369,2,1.5,36,0],
 ['chicken','Chicken breast · roasted',165,31,0,3.6,0,15,1,256,74,0,29,.34],
 ['apple','Apple with skin',52,.3,14,.2,2.4,6,.12,107,1,4.6,5,0],
 ['orange','Orange',47,.9,12,.1,2.4,40,.1,181,0,53,10,0],
 ['mango','Mango',60,.8,15,.4,1.6,11,.16,168,1,36,10,0],
 ['almond','Almonds',579,21,22,50,12.5,269,3.7,733,1,0,270,0],
 ['spinach','Spinach / palak · raw',23,2.9,3.6,.4,2.2,99,2.7,558,79,28,79,0],
 ['carrot','Carrot · raw',41,.9,9.6,.2,2.8,33,.3,320,69,5.9,12,0],
 ['potato','Potato · boiled',87,1.9,20,.1,1.8,5,.3,379,4,13,22,0],
 ['oil','Cooking oil',884,0,0,100,0,0,0,0,0,0,0,0],
 ['salt','Table salt',0,0,0,0,0,0,0,0,39300,0,0,0],
 ['sugar','Sugar',387,0,100,0,0,1,.05,2,1,0,0,0]]
 const base=raw.map(([key,name,...v])=>({key,name,v,size:['roti','banana','eggs'].includes(key)?1:100,unit:key==='milk'?'ml':['roti','banana','eggs'].includes(key)?'piece':'g'}))
 const scaled=(f,q)=>f.v.map(x=>x==null?null:x*q/f.size)
 const sum=rows=>labels.map((_,i)=>rows.reduce((s,v)=>s+(v[i]??0),0))
 const dishes=()=>recipes.map(([name,,ing],i)=>{
  const parts=Object.entries(ing).map(([k,q])=>scaled(base.find(f=>f.key===k),q))
  return {name,key:'r'+i,size:1,unit:'serving',v:sum(parts).map((x,j)=>parts.some(p=>p[j]==null)?null:x)}
 })
 // Reproducible household recipes. Amounts are grams except milk (ml), eggs and bananas (pieces).
 const household=[
 ['Andhra tomato rice',{cooked:180,tomato:110,oil:5,salt:.6}],
 ['Palak dal khichdi',{rice:45,moong:30,spinach:65,oil:4,salt:.6}],
 ['Pappu annam',{cooked:150,toor:40,tomato:45,oil:3,salt:.5}],
 ['Perugu annam',{cooked:160,curd:125,carrot:20,oil:3,salt:.5}],
 ['Daddojanam with peanuts',{cooked:145,curd:135,peanuts:12,oil:3,salt:.5}],
 ['Pesarapappu charu',{moong:38,tomato:90,oil:3,salt:.6}],
 ['Aloo tomato kura',{potato:130,tomato:80,oil:6,salt:.6}],
 ['Carrot vepudu',{carrot:125,peanuts:10,oil:5,salt:.5}],
 ['Potato fry / aloo vepudu',{potato:145,oil:8,salt:.7}],
 ['Palakura fry',{spinach:160,peanuts:12,oil:5,salt:.5}],
 ['Carrot kosambari',{carrot:90,moong:20,peanuts:8,salt:.3}],
 ['Sundal / senagala guggillu',{chana:140,oil:4,salt:.4}],
 ['Moong dal dosa',{moong:55,rice:15,oil:4,salt:.4}],
 ['Wheat dosa / godhuma dosa',{atta:45,rice:10,oil:4,salt:.4}],
 ['Masala oats upma',{oats:50,tomato:55,carrot:50,oil:4,salt:.5}],
 ['Oats uttapam',{oats:45,curd:55,carrot:35,tomato:35,oil:4,salt:.5}],
 ['Wheat poori',{atta:30,oil:6,salt:.2}],
 ['Phulka with oil',{atta:32,oil:2}],
 ['Atta halwa',{atta:30,oil:9,sugar:15,almond:5}],
 ['Moong sundal',{moong:50,oil:4,salt:.5}],
 ['Paneer bhurji',{paneer:90,tomato:70,oil:5,salt:.5}],
 ['Soya chunks curry',{soya:40,tomato:100,oil:5,salt:.6}],
 ['Andhra egg curry / kodi guddu pulusu',{eggs:2,tomato:100,oil:5,salt:.7}],
 ['Kodi kura / chicken curry',{chicken:105,tomato:90,oil:7,salt:.8}],
 ['Carrot raita',{carrot:50,curd:140,salt:.3}],
 ['Tomato raita',{tomato:65,curd:130,salt:.3}],
 ['Aloo raita',{potato:75,curd:125,salt:.4}],
 ['Mango lassi',{mango:100,curd:160,sugar:8}],
 ['Carrot kheer',{carrot:85,milk:150,sugar:10,almond:6}],
 ['Banana curd bowl',{banana:1,curd:125,peanuts:12}],
 ['Peanut chikki with sugar',{peanuts:22,sugar:12}],
 ['Oats payasam',{oats:32,milk:160,sugar:10,almond:5}],

 ['Aloo paratha',{atta:50,potato:65,oil:5,salt:.5}],
 ['Paneer paratha',{atta:50,paneer:50,oil:5,salt:.5}],
 ['Palak paneer',{spinach:140,paneer:80,tomato:60,oil:5,salt:1}],
 ['Dal tadka',{dal:160,tomato:40,oil:5,salt:1}],
 ['Chana masala',{chana:140,tomato:70,oil:6,salt:1}],
 ['Tomato pappu',{toor:45,tomato:90,oil:4,salt:.7}],
 ['Palakura pappu',{toor:45,spinach:70,oil:5,salt:.8}],
 ['Pesarattu',{moong:60,rice:10,oil:5,salt:.5}],
 ['Dahi chawal',{cooked:150,curd:100,oil:3,salt:.5}],
 ['Egg fried rice',{cooked:180,eggs:1,carrot:40,oil:6,salt:1}],
 ['Chicken pulao',{cooked:170,chicken:90,tomato:50,oil:8,salt:1}],
 ['Masala omelette',{eggs:2,tomato:40,oil:5,salt:.5}],
 ['Peanut chutney',{peanuts:25,tomato:15,salt:.4}],
 ['Badam milk',{milk:200,almond:12,sugar:8}],
 ['Sweet lassi',{curd:180,sugar:10}],
 ['Chaas',{curd:100,salt:.5}],
 ['Rice kheer',{milk:150,rice:25,sugar:12,almond:5}],
 ['Mango shake',{mango:100,milk:180,sugar:5}],
 ['Banana shake',{banana:1,milk:180}],
 ['Fruit chaat',{apple:80,orange:80,banana:.5}],
 ['Chicken roti wrap',{roti:1,chicken:80,curd:25,tomato:30}],
 ['Sprinkle salad',{carrot:60,tomato:60,peanuts:15}]
 ].map(([name,ing])=>{
  const parts=Object.entries(ing).map(([k,q])=>scaled(base.find(f=>f.key===k),q))
  return {name,unit:'serving',size:1,v:sum(parts).map((v,i)=>parts.some(x=>x[i]==null)?null:v),basis:Object.entries(ing).map(([k,q])=>k+' '+q+' '+base.find(f=>f.key===k).unit).join(' · ')}
 })
 let date,group,selected,index,limit=40,reportIndex=0
 const state=()=>db.diary??={entries:[],custom:[],water:{},targets:{}}
 const valid=d=>{
  const num=x=>Number.isFinite(x)&&x>0&&x<=100000
  const food=f=>f&&(f.basis===undefined||typeof f.basis==='string'&&f.basis.length<350)&&typeof f.name==='string'&&f.name.trim().length&&f.name.length<=180&&['g','ml','piece','serving'].includes(f.unit)&&num(f.size)&&Array.isArray(f.v)&&f.v.length===labels.length&&f.v.every((x,i)=>i>=4&&x===null||x===0||num(x))
  const map=(o,test)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,v])=>test(k)&&num(v))
  return d===undefined||!!d&&Array.isArray(d.entries)&&d.entries.every(e=>food(e.food)&&validDate(e.day)&&groups.includes(e.group)&&num(e.q))&&Array.isArray(d.custom)&&d.custom.every(food)&&map(d.water,k=>validDate(k))&&map(d.targets,k=>labels.includes(k)||k==='Water')
 }
 const rows=(day,catalog=dishes())=>state().entries.map((e,i)=>({...e,action:'edit:'+i})).filter(e=>e.day===day).concat(db.meals.map((m,i)=>({day:m.day,food:catalog[m.idx],q:1,action:'linked:'+i,group:groups.includes(m.group)?m.group:'Kitchen'})).filter(e=>e.day===day&&e.food))
 const fmt=n=>n==null?'—':Number(n.toFixed(2))
 const values=list=>list.map(e=>scaled(e.food,e.q))
 const tap=(a,t,c='secondary',aria)=>B('diary:'+a,t,c,aria)
 let lastDrink=null
 const tile=()=>{
  let list=rows(dateKey()),v=sum(values(list))
  const water=db.diary?.water?.[dateKey()]||0
  return tap('today','<span><b>Food diary</b><small>'+(list.length?list.length+' logged today':'Add your first meal')+'</small></span><i>↗</i>','fdTile')+
   '<div class="fuelMetrics">'+[[Math.round(v[0]),'kcal'],[fmt(v[1]),'g protein'],[fmt(v[2]),'g carbs']].map(([n,u])=>'<span><strong>'+n+'</strong> '+u+'</span>').join('')+'</div>'+
   '<section class="drinkDock">'+sculpture('Bottle')+'<div><small>Water today</small><b aria-live="polite">'+water+' ml</b></div>'+
   (lastDrink?.day===dateKey()&&lastDrink.after===water?tap('undoSip','Undo','text'):tap('editSip','Edit','text'))+tap('sip','+250 ml','sip')+'</section>'
 }
 const back=()=>tap('home','‹ Diary','text')
 const commit=(edit=null)=>{lastEdit=edit;save();if(tab!=='Active')render();home()}
 const foodList=()=>[...state().custom,...base,...household,...mobile.catalog(),...(globalThis.indianFoods||[]),...dishes()]
 function home(view='day'){
  diaryView=view
  let data=state(),list=rows(date),vs=values(list),v=sum(vs),water=data.water[date]||0
  const amount=i=>vs.length&&vs.every(a=>a[i]==null)?'Unknown':fmt(v[i])+' '+units[i]+(vs.some(a=>a[i]==null)?' *':'')
  const target=(name,x)=>data.targets[name]&&(name!=='Energy'||db.pulse?.adult)?'<small>of '+data.targets[name]+'</small><progress max="'+data.targets[name]+'" value="'+x+'"></progress>':''
  const nav='<div class="fdNav">'+tap('prev','‹','square','Previous day')+'<input aria-label="Diary date" min="2000-01-01" max="2099-12-31" id="fdDate" type="date" value="'+date+'">'+tap('next','›','square','Next day')+'</div><div class="fdTabs">'+['Diary','Nutrients','7 days','Targets'].map((s,i)=>tap(['home','details','week','targets'][i],s,'chip '+(['day','details','week','targets'][i]===view?'sel':''))).join('')+'</div>'
  let html=''
  if(view==='day'){
   html=undoNotice(data)+'<div class="fdHero"><div><small>'+ (date===dateKey()?'TODAY':'SELECTED DAY')+' · '+list.length+' LOGGED</small><strong>'+fmt(v[0])+' <em>kcal</em></strong>'+target('Energy',v[0])+'</div><div class="fdMacros">'+[1,2,3].map(i=>'<div>'+labels[i]+'<b>'+fmt(v[i])+' g</b>'+target(labels[i],v[i])+'</div>').join('')+'</div></div>'
   html+='<div class="fdWater"><div><b>Water · '+water+' ml</b>'+target('Water',water)+'</div>'+tap('water','Edit')+tap('drink','+250 ml','primary')+'</div>'
   for(let g of [...groups,'Kitchen']){
    let items=list.filter(e=>e.group===g)
    if(g==='Kitchen'&&!items.length)continue
    html+='<section class="fdGroup"><div class="between"><b>'+g+'</b>'+(g==='Kitchen'?'<small>From planner</small>':tap('add:'+groups.indexOf(g),'+ Add','secondary','Add food to '+g))+'</div>'+items.map(e=>tap(e.action,'<span>'+esc(e.food.name)+'<small>'+fmt(e.q)+' '+e.food.unit+(e.action.startsWith('linked')?' · Kitchen':'')+'</small></span><b>'+fmt(scaled(e.food,e.q)[0])+' kcal</b>','fdLine')).join('')+'</section>'
   }
   if(list.length)html+=tap('mix','Save a meal as a recipe')
   html+='<small>Tap a food to edit it. Kitchen logs count once. Estimates exclude extras such as cooking oil and salt unless logged.</small>'
  }else if(view==='details'){
   html='<small>* Partial total. Some foods lack this value. Tap a nutrient to see its sources.</small>'+labels.map((s,i)=>tap('source:'+i,'<span>'+title(s)+target(s,v[i])+'</span><b>'+amount(i)+' ›</b>','fdLine')).join('')
  }else if(view==='week'){
   let cat=dishes(),days=Array.from({length:7},(_,i)=>moveDay(date,i-6)),series=days.map(d=>values(rows(d,cat))),logged=series.filter(a=>a.some(x=>x[reportIndex]!=null)),nums=series.map(a=>sum(a)[reportIndex]),max=Math.max(1,...nums)
   html='<label>Week ending '+date+'<select id="fdTrend">'+labels.map((s,i)=>'<option value="'+i+'" '+(i===reportIndex?'selected':'')+'>'+title(s)+'</option>').join('')+'</select></label><h3>'+(logged.length?fmt(nums.reduce((a,b)=>a+b,0)/logged.length)+' '+units[reportIndex]+' average':'No values logged')+'</h3><small>'+logged.length+' of 7 days with values. Blank days excluded. * Partial values.</small>'+days.map((d,i)=>tap('jump:'+i,'<span>'+d.slice(5)+'<progress value="'+nums[i]+'" max="'+max+'"></progress></span><b>'+(series[i].some(x=>x[reportIndex]!=null)?fmt(nums[i])+(series[i].some(v=>v[reportIndex]==null)?' *':''):'—')+'</b>','fdLine')).join('')
  }else{
   html=(db.pulse?.adult?'':'<small>Youth mode · No calorie goal. Eat regularly and discuss individual needs with a trusted adult and qualified dietitian. Age group is in Daily check-in.</small>')+'<small>Optional daily reference values. Leave blank to hide a target. Use values agreed with a qualified professional.</small><div class="fdFields">'+[...labels,'Water'].map((s,i)=>i===0&&!db.pulse?.adult?'':input('tg'+i,title(s)+' ('+(units[i]||'ml')+')',data.targets[s]??'')).join('')+'</div>'+tap('set','Save targets','primary')
  }
  openBox('Food diary',nav+html+'<small id="fdError" role="alert"></small>')
 }
 function input(id,label,value=''){return '<label>'+label+'<input type="number" inputmode="decimal" min="0" step="any" max="100000" id="'+id+'" value="'+value+'"></label>'}
 const read=id=>$(id).value.trim()===''?($(id).validity?.badInput?NaN:null):Number($(id).value)
 const error=s=>{$('fdError').textContent=s;$('fdError').scrollIntoView?.({block:'nearest'})}
 const ending='<small id="fdError" role="alert"></small>'
 function recentFoods(){
  const entries=state().entries,seen=new Set(),links=[]
  for(let i=entries.length-1;i>=0&&links.length<4;i--){
   const e=entries[i],name=e.food.name.toLowerCase().trim()
   if(seen.has(name))continue
   seen.add(name)
   links.push(tap('recent:'+i,'<span>'+esc(e.food.name)+'</span><small>'+fmt(e.q)+' '+esc(e.food.unit)+'</small>','recentItem'))
  }
  return links.length?'<section class="fdRecents"><h3>Recently logged</h3><div>'+links.join('')+'</div></section>':''
 }
 function search(){
  let q=$('fdSearch').value.trim().toLowerCase()
  const alias=Object.hasOwn(aliases,q)?aliases[q][0]:null
  const matches=foodList().map((f,i)=>({f,i})).filter(({f})=>f.name.toLowerCase().includes(q)||alias&&alias===f.key)
  $('fdHits').innerHTML=(q?'':recentFoods())+(matches.slice(0,limit).map(({f,i})=>tap('pick:'+i,'<span>'+esc(f.name)+'<small>'+f.size+' '+f.unit+'</small></span><b>'+fmt(f.v[0])+' kcal</b>','fdLine')).join('')+(matches.length>limit?tap('more','Show more foods'):'')||'<p>No matches. Add the nutrition label as a custom food.</p>')
 }
 const choose=g=>'<label>Meal<select id="fdGroup">'+groups.map(s=>'<option '+(s===g?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
 function presetUnit(f){return ['oil','salt','sugar'].includes(f.key)?1:f.size}
 function portionButtons(f){
  const factors=[.5,1,1.5,2].filter(n=>n*presetUnit(f)<=100000&&n*presetUnit(f)>=.01)
  return '<div class="portionButtons">'+factors.map(n=>tap('multiply:'+(n*2),Number((n*presetUnit(f)).toFixed(6))+' '+esc(f.unit),'chip')).join('')+'</div>'
 }
 function portion(f,q){
  selected=f
  openBox('Log food',back()+'<h3>'+esc(f.name)+'</h3>'+(f.basis?'<small>Estimated serving · '+esc(f.basis)+'</small>':'')+choose(group)+input('fdQ','Amount ('+f.unit+')',q)+portionButtons(f)+'<div id="fdPreview"></div>'+tap('save',index===null?'Add to diary':'Save changes','primary')+(index===null?'':tap('delete','Remove entry'))+ending)
  preview()
 }
 function preview(){
  let q=read('fdQ'),v=scaled(selected,q)
  $('fdPreview').innerHTML=q>0&&q<=100000?'<b>'+fmt(v[0])+' kcal</b><small>'+[1,2,3].map(i=>fmt(v[i])+' g '+labels[i].toLowerCase()).join(' · ')+'</small>'+'<details><summary>Fibre and micronutrients</summary>'+labels.slice(4).map((s,j)=>'<div class="fdLine"><span>'+title(s)+'</span><b>'+(v[j+4]==null?'Unknown':fmt(v[j+4])+' '+units[j+4])+'</b></div>').join('')+'</details>':''
 }
 // Text entry uses explicit aliases and amounts. Never infer a product from a partial match.
 const aliases={
  annam:['cooked',158,150],perugu:['curd',245,150],paalu:['milk',240,150],arati:['banana',1],guddu:['eggs',1],senagalu:['chana',164,150],palli:['peanuts',146,90],
  egg:['eggs',1],eggs:['eggs',1],'boiled eggs':['eggs',1],'boiled egg':['eggs',1],banana:['banana',1],bananas:['banana',1],roti:['roti',1],rotis:['roti',1],chapati:['roti',1],chapatis:['roti',1],rice:['cooked',158,150],'cooked rice':['cooked',158,150],chawal:['cooked',158,150],oats:['oats',80,60],milk:['milk',240,150],curd:['curd',245,150],dahi:['curd',245,150],dal:['dal',198,150],pappu:['dal',198,150],paneer:['paneer',140,100],chana:['chana',164,150],chicken:['chicken',140,100],oil:['oil',218,135,4.5],sugar:['sugar',200,125,4],salt:['salt',288,180,6],peanuts:['peanuts',146,90],almonds:['almond',143,90],apple:['apple',125,90],spinach:['spinach',30,22],tomato:['tomato',180,120]
 }
 let pending=[],online=[]
 function parse(text){
  const entries=[]
  for(const phrase of text.toLowerCase().replace(/half a /g,'half ').replace(/^i (had|ate|drank) /,'').replace(/\b(one|two|three|four|half|a|an)\b/g,w=>({one:1,two:2,three:3,four:4,half:.5,a:1,an:1}[w])).split(/\s*(?:,|\+|\band\b)\s*/)){
   const m=phrase.trim().match(/^(\d+\/\d+|\d*\.?\d+)\s*(?:(kg|grams?|g|ml|cups?|glasses|glass|katoris?|tsp|tbsp|pieces?)\s+(?:of\s+)?)?(.+)$/)
   if(!m)throw Error('Include a number for each food.')
   let [_,num,u,name]=m,amount=num.includes('/')?num.split('/').reduce((a,b)=>a/b):+num
   const entry=Object.hasOwn(aliases,name)?aliases[name]:[],f=base.find(x=>x.key===entry[0])||[...state().custom,...household,...dishes()].find(x=>x.name.toLowerCase()===name)
   if(!f)throw Error('No exact match for “'+name+'”. Search or add this food separately.')
   const measure=u?.startsWith('cup')?entry[1]:u?.startsWith('katori')?entry[2]:u?.startsWith('glass')&&f.unit==='ml'?200:u==='tsp'?entry[3]:u==='tbsp'?entry[3]*3:u==='ml'&&f.unit==='ml'?1:f.unit==='g'&&['kg','g','grams','gram'].includes(u)?u==='kg'?1000:1:(!u||u.startsWith('piece'))&&['piece','serving'].includes(f.unit)?1:0
   const q=amount*measure
   if(!(q>0&&q<=100000)||f.unit==='piece'&&u&&!u.startsWith('piece'))throw Error('Check the amount for '+name+'. Use '+f.unit+'.')
   entries.push({food:f,q})
  }
  return entries
 }
 const clean=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100000?x:null
 function off(data){
  const p=data.product,n=p?.nutriments
  if(!p||!n||!p.product_name||!String(p.nutrition_data_per||'').match(/^100(g|ml)$/))return []
  const v=['energy-kcal','proteins','carbohydrates','fat','fiber','calcium','iron','potassium','sodium','vitamin-c','magnesium','vitamin-b12'].map((k,i)=>{const a=clean(n[k+'_100g']);return a===null?null:clean(a*(i===11?1e6:i>=5?1000:1))})
  if(v.slice(0,4).includes(null))return []
  return [{name:String(p.product_name).slice(0,115)+' · Open Food Facts',size:100,unit:p.nutrition_data_per==='100ml'?'ml':'g',v}]
 }
 function usda(data){
  return (data.foods||[]).flatMap(f=>{
   if(!['SR Legacy','Foundation'].includes(f.dataType))return []
   const v=[1008,1003,1005,1004,1079,1087,1089,1092,1093,1162,1090,1178].map((id,i)=>{
    const n=f.foodNutrients?.find(x=>x.nutrientId===id||id===1008&&[2047,2048].includes(x.nutrientId))
    if(n?.unitName?.toLowerCase().replace(/µ|μ/,'u')!==units[i].replace('μ','u'))return null
    return clean(n.value)
   })
   return v.slice(0,4).includes(null)?[]:[{name:String(f.description).slice(0,120)+' · USDA '+Number(f.fdcId),size:100,unit:'g',v}]
  })
 }
 async function lookup(bar){
  const field=$(bar?'fdBar':'fdWorld'),value=field.value.trim(),out=$('fdOnline')
  if(bar?!/^(?:\d{8}|\d{12,14})$/.test(value):value.length<2){out.textContent=bar?'Use an 8, 12, 13 or 14 digit barcode.':'Type a food name.';return}
  out.textContent='Looking up food…'
  const url=bar?'https://world.openfoodfacts.org/api/v2/product/'+value+'.json?fields=product_name,nutrition_data_per,nutriments':'https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&dataType=Foundation,SR%20Legacy&pageSize=20&query='+encodeURIComponent(value)
  try{
   let data
   if(deskMode())data=await desktopCall('nutrition',{bar,value})
   else{const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
   if(!res.ok)throw Error()
   data=await res.json()}
   if(out!==$('fdOnline')||value!==field.value.trim())return
   online=bar?off(data):usda(data)
   out.innerHTML=online.map((f,i)=>tap('online:'+i,'<span>'+esc(f.name)+'<small>Per 100 '+f.unit+'</small></span><b>'+fmt(f.v[0])+' kcal</b>','fdLine')).join('')||'No usable label found. Enter the package values instead.'
  }catch{out.textContent='Lookup unavailable. Try again later or enter a custom food.'}
 }
 async function scan(){
  const out=$('fdOnline')
  if(!globalThis.BarcodeDetector){out.textContent='Photo scanning is unavailable here. Type the barcode.';return}
  const input=document.createElement('input')
  input.type='file';input.accept='image/*';input.capture='environment'
  input.onchange=async()=>{
   let img
   try{
    if(!input.files[0])return
    img=await createImageBitmap(input.files[0])
    const codes=await new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']}).detect(img)
    if(!codes.length)throw Error()
    if(out===$('fdOnline')){$('fdBar').value=codes[0].rawValue;out.textContent='Check the digits, then tap Look up barcode.'}
   }catch{out.textContent='No readable barcode. Enter it below.'}finally{img?.close()}
  }
  input.click()
 }
 function extra(a,n){
  switch(a){
   case 'fast':return openBox('Quick log',back()+choose(group)+'<label>Foods and amounts<textarea rows="3" id="fdWords" style="width:100%" placeholder="2 eggs, 1 cup rice and 150 g curd"></textarea></label><small>Try 2 rotis, 1 katori dal, 1 glass milk or 1 tsp oil. Household measures are estimates. Rice and dal mean cooked. Review quantities before saving.</small>'+tap('review','Review amounts','primary')+'<div id="fdBatch"></div>'+ending)
   case 'review':{
    $('fdBatch').innerHTML='';$('fdError').textContent=''
    try{pending=parse($('fdWords').value.trim()).map(e=>({...e,day:date,group:$('fdGroup').value}))
     $('fdBatch').innerHTML=pending.map(e=>'<div class="fdLine"><span>'+esc(e.food.name)+'</span><b>'+fmt(e.q)+' '+e.food.unit+'</b></div>').join('')+tap('batch','Log '+pending.length+' items','primary')
    }catch(e){error(e.message)}return
   }
   case 'batch':if(pending.length){state().entries.push(...pending);pending=[];commit()}return
   case 'remote':return openBox('Food lookup',back()+'<small>Only the search term or barcode goes to the selected service. Photos stay on this device. Check the package before logging.</small><label>USDA FoodData Central<input id="fdWorld" placeholder="e.g. kidney beans cooked" maxlength="70"></label>'+tap('world','Search USDA')+tap('photo','Scan a barcode photo')+'<label>Open Food Facts<input id="fdBar" inputmode="numeric" maxlength="14" placeholder="Barcode digits"></label>'+tap('barcode','Look up barcode')+'<small>Open Food Facts contributors · ODbL. Community labels may be incomplete.</small><div id="fdOnline" role="status"></div>'+tap('new','Enter a label manually'))
   case 'photo':return scan()
   case 'barcode':case 'world':return lookup(a==='barcode')
   case 'online':index=null;return portion(online[n],100)
  }
 }
 document.addEventListener('input',e=>{if(['fdWords','fdGroup'].includes(e.target.id)&&$('fdBatch')){pending=[];$('fdBatch').innerHTML=''}})


 // Copy only food portions. A repeat never deducts pantry stock again.
 let lastEdit=null,diaryView='day',repeatList=[]
 function repeatMeal(){
  const days=[...new Set([...state().entries,...db.meals].map(e=>e.day).filter(day=>day<date))].sort().reverse()
  if(!days.length)return notice('No earlier meals to copy')
  openBox('Repeat a meal','<label class="field">Copy from<select id="copyDay">'+days.map(day=>'<option value="'+day+'">'+pretty(day,{weekday:'short',day:'numeric',month:'short',year:'numeric'})+'</option>').join('')+'</select></label><div id="copyMeal"></div><div id="copyItems"></div><small>Logged portions only. Pantry stock and water stay unchanged.</small><div id="copySummary" role="status"></div>'+tap('applyCopy','Add to '+group,'primary')+ending)
  mealChoices()
 }
 function mealChoices(){
  const data=rows($('copyDay').value),available=[...new Set(data.map(e=>e.group))]
  $('copyMeal').innerHTML='<label class="field">Original meal<select id="copyFrom">'+available.map(g=>'<option '+(g===group?'selected':'')+'>'+g+'</option>').join('')+'</select></label>'
  copyChoices()
 }
 function copyChoices(){
  repeatList=rows($('copyDay').value).filter(e=>e.group===$('copyFrom').value)
  const existing=rows(date).filter(e=>e.group===group)
  $('copyItems').innerHTML='<h3>For '+group+' · '+pretty(date,{day:'numeric',month:'short'})+'</h3>'+repeatList.map((e,i)=>{
   const at=existing.findIndex(a=>a.food.name===e.food.name&&a.food.unit===e.food.unit&&a.q===e.q)
   if(at>=0)existing.splice(at,1)
   return '<label class="copyPortion"><input type="checkbox" data-portion="'+i+'" '+(at<0?'checked':'')+'><span>'+esc(e.food.name)+'<small>'+fmt(e.q)+' '+esc(e.food.unit)+(at<0?'':' · Already logged')+'</small></span><b>'+fmt(scaled(e.food,e.q)[0])+' kcal</b></label>'
  }).join('')
  updateCopy()
 }
 function updateCopy(){
  const chosen=Array.from($('copyItems').querySelectorAll('input:checked'),box=>repeatList[+box.dataset.portion])
  const totals=sum(values(chosen))
  $('copySummary').textContent=chosen.length?chosen.length+' selected · '+fmt(totals[0])+' kcal · '+fmt(totals[1])+' g protein':'Select at least one food.'
  modal.querySelector('[data-do="diary:applyCopy"]').disabled=!chosen.length
  return chosen
 }
 function applyCopy(d){
  if(!$('copyItems')||!groups.includes(group))return
  const entries=updateCopy().map(e=>({day:date,group,food:e.food,q:e.q}))
  if(!entries.length)return
  if(!valid({entries,water:{},custom:[],targets:{}}))return error('Check the portions before copying.')
  const start=d.entries.length
  d.entries.push(...entries)
  repeatList=[]
  commit({d,date,start,entries,label:'Added '+entries.length+(entries.length===1?' food':' foods')})
 }
 function undoEdit(d){
  const x=lastEdit
  if(!x||x.d!==d||x.date!==date)return
  lastEdit=null
  if(x.removed)d.entries.splice(x.start,0,x.removed)
  else if(x.entries.every((e,i)=>d.entries[x.start+i]===e))d.entries.splice(x.start,x.entries.length)
  else return home()
  commit()
 }
 function undoNotice(d){
  if(lastEdit?.d!==d||lastEdit.date!==date)return ''
  return '<div class="diaryUndo"><b role="status">'+esc(lastEdit.label)+'</b>'+tap('undoEdit','Undo','text')+'</div>'
 }
 function handle(a,n){
  if(["batch","review","fast","remote","photo","barcode","world","online"].includes(a))return extra(a,n)
  let d=state()
  switch(a){
   case 'today':date=dateKey();return home()
   case 'editSip':date=dateKey();return handle('water')
   case 'sip':case 'undoSip':{
    const day=dateKey(),value=d.water[day]||0
    if(a==='undoSip'){
     if(lastDrink?.day!==day||lastDrink.after!==value)return notice('Water log changed. Check your diary.')
     if(lastDrink.before)d.water[day]=lastDrink.before
     else delete d.water[day]
     lastDrink=null
    }else{
     if(value>99750)return notice('Check your total in the food diary.')
     d.water[day]=value+250
     lastDrink={day,before:value,after:value+250}
    }
    save();render()
    const dock=app.querySelector?.('.drinkDock')
    if(dock?.querySelector('canvas'))dock.querySelector('canvas').dataset.skipIntro='true'
    moveUI(dock?.querySelector('canvas'),[{rotate:'0deg'},{rotate:'-15deg',translate:'0 -6px',offset:.38},{rotate:'0deg',translate:'0 0'}],390)
    dock?.querySelector('[data-do="diary:sip"]')?.focus({preventScroll:true})
    return
   }
   case 'home':return home()
   case 'details':case 'week':case 'targets':return home(a)
   case 'prev':case 'next':case 'jump':{const next=moveDay(date,a==='prev'?-1:a==='next'?1:n-6);if(validDate(next))date=next;return home(a==='jump'?'day':diaryView)}
   case 'source':return openBox(title(labels[n]),tap('details','‹ Nutrients','text')+(rows(date).map(e=>{let x=scaled(e.food,e.q)[n];return '<div class="fdLine"><span>'+esc(e.food.name)+'</span><b>'+(x===null?'Unknown':fmt(x)+' '+units[n])+'</b></div>'}).join('')||'<p>No foods logged.</p>'))
   case 'drink':lastDrink=null;d.water[date]=Math.min(100000,(d.water[date]||0)+250);return commit()
   case 'water':return openBox('Water',back()+input('fdW','Total water (ml)',d.water[date]||0)+tap('setWater','Save water','primary')+ending)
   case 'setWater':{let x=read('fdW');if(!Number.isInteger(x)||x<0||x>100000)return error('Enter a whole number from 0 to 100000.');lastDrink=null;if(x)d.water[date]=x;else delete d.water[date];return commit()}
   case 'set':{
    let targets={}
    for(let [i,k] of [...labels,'Water'].entries()){if(!i&&!db.pulse?.adult)continue;let x=read('tg'+i);if(x===null)continue;if(!(x>0&&x<=100000))return error('Enter a positive '+k+' value or leave it blank.');targets[k]=x}
    d.targets=targets;return commit()
   }
   case 'more':limit+=40;return search()
   case 'mix':{
    const available=[...new Set(rows(date).map(e=>e.group))]
    return openBox('Save recipe',back()+'<label>Recipe name<input id="mixName" maxlength="80"></label><label>Combine all entries from<select id="mixGroup">'+available.map(s=>'<option>'+s+'</option>').join('')+'</select></label>'+input('mixYield','Number of servings in this batch',1)+'<small>The selected entries stay in the diary. Find your saved recipe by name when you log food. Unknown values stay unknown.</small>'+tap('storeMix','Save recipe','primary')+ending)
   }
   case 'storeMix':{
    let name=$('mixName').value.trim(),count=read('mixYield'),parts=values(rows(date).filter(e=>e.group===$('mixGroup').value))
    if(!name||!parts.length||!(count>0&&count<=1000))return error('Enter a name and serving count.')
    const v=sum(parts).map((x,i)=>parts.some(p=>p[i]===null)?null:x/count)
    const f={name,size:1,unit:'serving',v}
    if(!valid({entries:[],custom:[f],water:{},targets:{}}))return error('Check the serving count and portion amounts.')
    d.custom.unshift(f);return commit()
   }
   case 'add':limit=40;group=groups[n];index=null
    openBox(group,'<input type="search" id="fdSearch" placeholder="Search foods and Kitchen recipes" aria-label="Search food"><div class="fdAddTools">'+(globalThis.StrideAndroid?.foodPhoto?B('mobile:image','Food photo','primary'):'')+tap('fast','Quick log')+(d.entries.some(e=>e.day<date)||db.meals.some(e=>e.day<date)?tap('repeat','Repeat meal'):'')+tap('remote','Barcode & USDA')+tap('new','+ Custom food')+B('mobile:import','Import foods','secondary')+'</div><small>Nutrition values are estimates. Diary entries leave your pantry unchanged.</small><div id="fdHits"></div>');return search()
   case 'multiply':if(selected&&$('fdQ')){
    const amount=presetUnit(selected)*n/2
    if(amount>100000)return error('Amount exceeds 100000.')
    $('fdQ').value=Number(amount.toFixed(6));preview()
    moveUI($('fdPreview'),[{opacity:.35,translate:'0 4px'},{opacity:1,translate:'0 0'}],180)
   }return
   case 'recent':{const e=d.entries[n];if(!e)return search();index=null;return portion(e.food,e.q)}
   case 'pick':{let f=foodList()[n];return portion(f,presetUnit(f))}
   case 'new':return openBox('Custom food',back()+'<label>Name<input id="fdName" maxlength="80"></label><label>Label unit<select id="fdUnit"><option>g</option><option>ml</option><option>serving</option><option>piece</option></select></label>'+input('fdSize','Label amount',100)+'<small>Enter values for the amount above. Energy and macros are required. Leave missing nutrients blank.</small><div class="fdFields">'+labels.map((s,i)=>input('nv'+i,title(s)+' ('+units[i]+')')).join('')+'</div>'+tap('create','Save food and choose portion','primary')+ending)
   case 'create':{
    let f={name:$('fdName').value.trim(),unit:$('fdUnit').value,size:read('fdSize'),v:labels.map((_,i)=>read('nv'+i))}
    if(!valid({entries:[],custom:[f],water:{},targets:{}}))return error('Check the name, serving size and first four nutrient fields. Values must be nonnegative.')
    d.custom.unshift(f);save();return portion(f,f.size)
   }
   case 'edit':{let e=d.entries[n];index=n;group=e.group;return portion(e.food,e.q)}
   case 'save':{
    let q=read('fdQ');if(!(q>0&&q<=100000))return error('Enter a positive amount up to 100000.')
    let e={food:selected,q,day:date,group:$('fdGroup').value}
    if(index===null)d.entries.push(e);else d.entries[index]=e
    return commit()
   }
   case 'repeat':return repeatMeal()
   case 'applyCopy':return applyCopy(d)
   case 'undoEdit':return undoEdit(d)
   case 'delete':{
    if(!Number.isInteger(index)||!d.entries[index])return
    const removed=d.entries.splice(index,1)[0]
    return commit({d,date,start:index,removed,label:'Removed '+removed.food.name})
   }
   case 'linked':return openBox('Kitchen serving',back()+'<h3>'+esc(recipes[db.meals[n].idx][0])+'</h3>'+choose(db.meals[n].group)+tap('assign:'+n,'Assign to meal','primary')+'<small>Removing this serving also undoes its pantry deduction where applicable.</small>'+tap('undo:'+n,'Remove Kitchen serving'))
   case 'assign':db.meals[n].group=$('fdGroup').value;return commit()
   case 'undo':undoMeal(n);return home()
  }
 }
 document.addEventListener('input',e=>{if(e.target.id==='fdSearch'){limit=40;search()}if(e.target.id==='fdQ')preview()})
 document.addEventListener('change',e=>{
  if(e.target.id==='fdDate'&&validDate(e.target.value)){date=e.target.value;home(diaryView)}
  if(e.target.id==='copyDay')mealChoices()
  if(e.target.id==='copyFrom')copyChoices()
  if(e.target.dataset?.portion!=null)updateCopy()
  if(e.target.id==='fdTrend'){reportIndex=+e.target.value;home('week')}
 })
 function photoSearch(name){handle('add',Math.max(0,groups.indexOf(group)));$('fdSearch').value=name;search()}
 const capture=()=>({date,group,selected,index,limit,reportIndex,pending,online,diaryView,repeatList})
 function resume(v){if(v)({date,group,selected,index,limit,reportIndex,pending,online,diaryView,repeatList}=v)}
 // Use the same per-serving amount in searches, baskets and the diary.
 const recipeProtein=Object.freeze(dishes().map(f=>f.v[1]))
 return {clearDrinkUndo(){lastDrink=null},recipeProtein,capture,resume,refreshSearch:search,labels,units,household,photoSearch,parse,off,usda,handle,tile,valid,rows,values,sum,dishes}
})()
