let bundleIndex=0
function bundle(n){
 const {affordable,lowest}=threeMeals(db.f,foods,fuelMode==='Pantry only')
 if(!affordable.length)return openBox('Three meals, one basket','<p>'+(lowest==null?'No combination matches these ingredients and exclusions.':'No combination fits yet. The cheapest three-recipe basket costs '+money(lowest/100)+' before delivery. Adjust your pantry or budget, or choose a single meal.')+'</p>'+secondary('pantry','Edit pantry')+B('close','Back to meals','text'))
 bundleIndex=(n+affordable.length)%affordable.length
 const pick=affordable[bundleIndex]
 openBox('Three meals, one basket','<div class="options between"><span class="kicker">Option '+(bundleIndex+1)+' of '+affordable.length+'</span>'+(affordable.length>1?B('newbundle','Different meals '+icon('swap'),'text'):'')+'</div><div class="stat">'+money(pick.bill/100)+'</div><small>For '+db.f.serves+' per recipe. These are meal ideas, not a full daily nutrition target. Costs use shared packs, with pantry quantities subtracted once.</small>'+pick.ids.map((id,i)=>'<div class="mutebox"><small>'+['Morning','Midday','Evening'][i]+' · '+recipes[id][1]+' min'+prep(id)+'</small><h3>'+recipes[id][0]+'</h3><small>'+Object.entries(recipes[id][2]).map(([k,q])=>{let v=foods.find(t=>t.key===k);return v.name+' '+units(q*db.f.serves,v.unit)}).join(' · ')+'</small><p class="space">'+recipes[id][3]+'</p></div>').join('')+basketDetail(pick.baskets)+btn('savebundle','Save these meals','check'))
}
function limitCents(){return fuelMode==='Pantry only'?0:Math.round(db.f.budget*100)}
function prep(id){return waitTime(id)===720?' + overnight soak':waitTime(id)===240?' + 4 h soak':''}
function slotName(i){return ['Morning','Midday','Evening'][i]}
function servingText(){return db.f.serves+' serving'+(db.f.serves===1?'':'s')}
function over(total,cap=limitCents()){return total>cap?'<small class="warn">'+(fuelMode==='Pantry only'?'Shopping needed':money((total-cap)/100)+' over budget')+'</small>':''}
function mealLog(id){
 const r=mealOptions(db.f,foods).find(x=>x.idx===id)
 if(!r)return rerender('Review your food preferences')
 const shortStock=r.items.filter(item=>(db.f.have[item.key]||0)<item.q/db.f.serves)
 let used={}
 if($('consume')?.checked)for(const item of r.items){
  const k=item.key,n=Math.min(db.f.have[k]||0,item.q/db.f.serves)
  if(n){used[k]=n;db.f.have[k]-=n}
 }
 const group=$('kitchenGroup')?.value
 db.meals.unshift({idx:id,day:dateKey(),used,...(['Breakfast','Lunch','Dinner','Snacks'].includes(group)?{group}:{})})
 rerender(Object.keys(used).length&&shortStock.length?'Logged. Only pantry stock on hand was deducted.':Object.keys(used).length?'Serving logged · pantry updated':'Serving logged')
}
function undoMeal(n){
 const row=db.meals[n]
 if(row?.batch&&db.meals.some(e=>e.fromBatch===row.batch))return notice('Undo the leftover servings first')
 if(Object.entries(row?.used||{}).some(([k,v])=>(db.f.have[k]||0)+v>99999))return notice('Pantry limit reached. Check stock before undoing.')
 const [entry]=db.meals.splice(n,1)
 if(!entry)return
 for(const [k,q] of Object.entries(entry.used||{}))db.f.have[k]=(db.f.have[k]||0)+q
 rerender(Object.keys(entry.used||{}).length?'Serving removed · pantry restored':'Serving removed')
}
function pantryReset(next){
 for(const entry of db.meals)for(const k of Object.keys(entry.used||{}))
 if((next[k]||0)!==(db.f.have[k]||0))delete entry.used[k]
 db.f.have=next
}
function savedMeals(){
 const valid=mealOptions(db.f,foods).map(x=>x.idx)
 if(!db.saved.length||!db.saved.every(id=>valid.includes(id)))return openBox('Saved meals','<p>This plan conflicts with your food preferences.</p>'+secondary('bundle','Choose new meals')+B('clearsaved','Clear saved meals','text'))
 const quotes=groceryList(db.f,foods,db.saved)
 openBox('Saved meals','<div class="kicker">Shared basket · '+servingText()+' per recipe</div><div class="stat">'+money(quotes[0].total/100)+'</div>'+over(quotes[0].total)+
 db.saved.map((id,j)=>'<div class="slotrow" data-slot="'+j+'">'+B('shift:'+j,'⠿','grip','Move '+recipes[id][0]+' to '+slotName((j+1)%3))+'<div><small>'+slotName(j)+'</small>'+B('recipe:'+id,recipes[id][0],'text')+'</div></div>').join('')+
 '<small>Drag the handles to reorder, or tap to swap with the next meal. Totals use current pantry quantities and prices.</small>'+basketDetail(quotes)+secondary('bundle','Choose new meals')+B('clearsaved','Clear saved meals','text'))
}
function shiftMeal(from,to){
 if(from===to||!db.saved.length)return
 ;[db.saved[from],db.saved[to]]=[db.saved[to],db.saved[from]]
 save();savedMeals()
}
function basketDetail(quotes,cap){
 if(!quotes[0].total)return '<p class="success">Everything is in your pantry.</p>'
 return quotes.map((s,i)=>'<div class="store '+(!i?'best':'')+'"><div class="between"><h3>'+s.store+'</h3><b>'+money(s.total/100)+'</b></div>'+over(s.total,cap)+s.lines.map(l=>'<div class="between"><div>'+link(l.o,l.item.name)+'<small>Need '+units(l.need,l.item.unit)+' · buy '+l.n+' × '+units(l.o.qty,l.item.unit)+'</small></div><b>'+money(l.cents/100)+'</b></div>').join('')+'</div>').join('')+'<small>'+priceLabel()+' Delivery and handling extra.</small>'
}
function validFuel(f,entries){
 if(f.favorites!==undefined&&(!Array.isArray(f.favorites)||!f.favorites.every(n=>Number.isInteger(n)&&recipes[n])))return false
 const batches=new Map(),eaten=new Map()
 for(const m of entries){
  if(m.servings!=null&&(!Number.isInteger(m.servings)||m.servings<1||m.servings>12))return false
  if(m.batch!=null){
   if(typeof m.batch!=='string'||!m.batch||batches.has(m.batch)||!m.servings||!Number.isInteger(m.kept)||m.kept<0||m.kept>=m.servings||typeof m.plan!=='string'||!Number.isInteger(m.position)||m.position<0||m.position>=120)return false
   batches.set(m.batch,m)
  }
 }
 for(const e of entries)if(e.fromBatch!=null){
  const b=batches.get(e.fromBatch),count=(eaten.get(e.fromBatch)||0)+1
  if(!b||e.idx!==b.idx||e.batch||Object.keys(e.used||{}).length||count>b.kept)return false
  eaten.set(e.fromBatch,count)
 }
 return [f.have,f.edit].every(x=>x&&typeof x==='object'&&!Array.isArray(x))&&(f.pantryOnly===undefined||typeof f.pantryOnly==='boolean')&&['Vegetarian','Vegan','Includes eggs'].includes(f.diet)&&['Time','Cost','Protein'].includes(f.sort)&&
 Number.isFinite(f.budget)&&f.budget>=0&&f.budget<=100000&&Array.isArray(f.exclude)&&f.exclude.every(k=>foods.some(x=>x.key===k))&&
 Object.entries(f.have).every(([k,q])=>foods.some(x=>x.key===k)&&Number.isInteger(q)&&q>=0&&q<=99999)&&
 Object.entries(f.edit).every(([k,q])=>foods.some(x=>x.offers.some(o=>k===x.key+o.store))&&Number.isFinite(q)&&q>=.01&&q<=100000)&&
 entries.every(m=>Object.entries(m.used||{}).every(([k,q])=>Number.isInteger(q)&&q>0&&Object.hasOwn(recipes[m.idx][2],k)&&q<=recipes[m.idx][2][k]*(m.servings||1)))
}
