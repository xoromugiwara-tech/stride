// Stable recipe IDs. Each pairing uses a distinct base and accompaniment.
const bases=[
 ['Jeera rice',{rice:70},22,'Rinse the rice and cook until tender. Toast cumin in a little oil and fold it through the rice.'],
 ['Wheat phulka',{atta:80},25,'Knead atta with water, rest briefly, divide and roll thin. Cook both sides on a hot tawa until cooked through.'],
 ['Oats upma',{oats:65},15,'Dry-roast oats. Temper mustard and cumin, add water and stir in the oats until tender.'],
 ['Moong dal chilla',{moong:75},20,'Soak moong for four hours, drain and blend with water. Spread thin and cook on both sides.'],
 ['Besan-style chana pancakes',{chickpeas:70},28,'Soak chickpeas overnight. Drain, grind finely with fresh water, spread in thin rounds and cook thoroughly on both sides.'],
 ['Dal khichdi',{rice:50,moong:35},32,'Rinse the grains and dal. Simmer with turmeric and water until very soft. Temper with cumin.'],
 ['Gehun dosa',{atta:55,rice:25},24,'Grind dry rice to flour. Whisk with atta, cumin and water to a thin batter. Pour on a hot tawa and cook both sides fully.'],
 ['Oats roti',{oats:30,atta:45},23,'Grind the oats and knead with atta and warm water. Roll out and cook through on a hot griddle.'],
 ['Tomato pulao',{rice:65,tomato:90},27,'Cook diced tomato with garam masala until soft. Add rinsed rice and water, cover and cook until tender.'],
 ['Oats and dal pongal',{oats:45,moong:30},30,'Cook rinsed moong until tender. Stir in oats and water, simmer until soft and finish with cumin and pepper.'],
 ['Dal paratha',{atta:60,toor:30},45,'Cook toor until soft, drain well and mash with cumin. Seal in atta dough, flatten and cook thoroughly on a tawa.'],
 ['Rice and lentil adai',{rice:45,moong:20,toor:20},25,'Soak rice and both dals for four hours. Drain and blend with fresh water and chilli. Cook thin pancakes completely on both sides.']
]
const sides=[
 ['tomato chutney',{tomato:130},12,'Soften tomato with chilli, cool and blend with roasted cumin.'],
 ['peanut podi',{peanuts:25},7,'Roast peanuts, cool and grind coarsely with chilli and cumin.'],
 ['soya kheema',{soya:45,tomato:75},20,'Prepare soya chunks as directed, drain and mince. Sauté with tomato and garam masala.'],
 ['paneer bhurji',{paneer:85,tomato:60},15,'Soften diced tomato with turmeric, crumble in the paneer and heat through.'],
 ['jeera dahi',{curd:140},4,'Whisk curd with toasted ground cumin and a pinch of salt. Serve separately.'],
 ['Anda masala',{eggs:2,tomato:80},22,'Hard-boil eggs until fully set. Peel and simmer in a thick spiced tomato sauce.'],
 ['chana sundal',{chickpeas:65},55,'Soak chickpeas overnight, drain and boil in fresh water until tender. Toss with mustard seeds and chilli.'],
 ['tomato pappu',{toor:55,tomato:90},38,'Cook rinsed toor dal until soft. Mash and simmer with sautéed tomato and cumin.'],
 ['peanut pachadi',{peanuts:20,curd:100},9,'Roast and crush peanuts, cool and mix with curd. Finish with a mustard tempering.'],
 ['moong dal tadka',{moong:60},27,'Simmer rinsed moong until soft. Pour hot cumin and turmeric tempering over it.'],
 ['tawa paneer',{paneer:100},12,'Coat paneer cubes in cumin and chilli. Sear on a hot pan until golden.'],
 ['pepper egg',{eggs:2},10,'Whisk eggs with pepper and salt. Cook on a hot pan until fully set, then slice.'],
 ['soya pepper fry',{soya:45},18,'Prepare soya according to the packet. Drain and press, then pan-fry with black pepper and cumin.'],
 ['tomato raita',{curd:140,tomato:75},5,'Fold washed, finely diced tomato and roasted cumin into fresh curd. Serve cold.'],
 ['chana masala',{chickpeas:65,tomato:100},60,'Soak chickpeas overnight, drain and boil until tender in fresh water. Simmer in a spiced tomato gravy.'],
 ['groundnut salan',{peanuts:35,tomato:85},18,'Roast peanuts, grind with water and simmer with softened tomato, chilli and turmeric until thick.']
]
const extraPrep={},mealBase={}
for(let [b,[base,ingredients,mins,method]] of bases.entries())for(let [side,other,duration,instruction] of sides){
 let id=recipes.length,items={...ingredients}
 for(const [k,n] of Object.entries(other))items[k]=(items[k]||0)+n
 mealBase[id]=b
 extraPrep[id]=items.chickpeas?720:[3,11].includes(b)?240:0
 recipes.push([base+' with '+side,mins+duration,items,method+' '+instruction])
}
function alternatives(id){
 const allowed=mealOptions(db.f,foods).filter(r=>r.idx!==id&&r.best.total<=limitCents())
 const score=r=>(mealBase[id]!=null&&mealBase[id]===mealBase[r.idx]?3:0)+r.items.filter(i=>Object.hasOwn(recipes[id][2],i.key)).length
 const list=allowed.sort((a,b)=>score(b)-score(a)).slice(0,5)
 openBox('Swap this recipe','<p>Alternatives for '+recipes[id][0]+' within the current filters and basket limit.</p>'+(list.map(r=>secondary('recipe:'+r.idx,r.name+' · '+money(r.best.total/100))).join('')||'<small>No other matches within budget.</small>')+B('recipe:'+id,'Back','text'))
}
function weekCost(ids){return groceryList(db.f,foods,ids)[0].total}
function weekDraft(limit){
 const options=mealOptions(db.f,foods).filter(r=>![14,17].includes(r.idx)&&r.best.total<=limit)
 if(!options.length)return []
 let ids=[],seen=new Set()
 for(let day=0;day<7;day++){
 const list=options.map((r,i)=>({id:r.idx,cost:weekCost([...ids,r.idx]),rank:i})).filter(x=>x.cost<=limit)
 list.sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id))||a.cost-b.cost||a.rank-b.rank)
 if(!list.length)break
 ids.push(list[0].id);seen.add(list[0].id)
 }
 return ids
}
function weekView(){
 const ids=db.f.week||[],limit=db.f.pantryOnly?0:Math.round((db.f.weekBudget??db.f.budget*7)*100)
 const valid=new Set(mealOptions(db.f,foods).map(r=>r.idx)),safe=ids.every(id=>valid.has(id))
 let html='<p>One meal per day for '+servingText()+'. Share packs across the week. Remaining meals are yours to choose.</p>'+field('weekBudget','Seven-day basket limit (₹)',limit/100,0,700000,.01)+btn('generateWeek','Plan from today')
 if(!safe)html+='<p class="warn">Your saved week conflicts with your diet. Generate a new week.</p>'
 else if(ids.length){
 const quotes=groceryList(db.f,foods,ids),best=quotes[0]
 html+='<h3>'+ids.length+' of 7 days · '+money(best.total/100)+'</h3>'+(best.total>limit?'<small class="warn">Over the weekly limit. Regenerate to adjust.</small>':'')+ids.map((id,i)=>'<div class="row"><div class="grow"><small>'+short(moveDay(db.f.weekStart,i))+prep(id)+'</small>'+B('recipe:'+id,recipes[id][0],'text')+'</div>'+B('swapWeek:'+i,icon('swap'),'square','Swap meal')+'</div>').join('')+'<h3>Shared shopping list</h3>'+basketDetail(quotes,limit)+'<h3>Unused groceries</h3>'
 const left=foods.map(x=>{const n=(db.f.have[x.key]||0)+best.lines.filter(l=>l.item.key===x.key).reduce((a,l)=>a+l.n*l.o.qty,0)-ids.reduce((a,id)=>a+(recipes[id][2][x.key]||0)*db.f.serves,0);return n>0?x.name+' '+units(n,x.unit):''}).filter(Boolean)
 html+='<small>After all planned meals, assuming '+best.store+' packs. '+(left.join(' · ')||'No remaining quantities.')+'</small>'
 }else if(db.f.week)html+='<small>No meals fit. Review the budget, exclusions or pantry quantities.</small>'
 openBox('Your week',html)
}
function planWeek(index){
 if(!valid('weekBudget'))return
 const limit=db.f.pantryOnly?0:Math.round(100*+$('weekBudget').value)
 if(index==null){db.f.week=weekDraft(limit);db.f.weekStart=dateKey()}
 else{
 const ids=[...db.f.week],old=ids[index],options=mealOptions(db.f,foods).filter(r=>![14,17].includes(r.idx))
 const start=options.findIndex(r=>r.idx===old)
 for(let j=1;j<options.length;j++){
 ids[index]=options[(start+j)%options.length].idx
 if(weekCost(ids)<=limit){db.f.week=ids;break}
 }
 if(db.f.week[index]===old){$('weekBudget').insertAdjacentHTML('afterend','<small class="warn">No alternative fits this basket.</small>');return}
 }
 db.f.weekBudget=limit/100;save();weekView()
}


// Optional same-origin merchant adapter. Prices are session-only and expire.
let market=null
function packPrice(f,k,o){
 const key=k+o.store
 return f.edit[key]??(market&&market.until>Date.now()?market.prices[key]:null)??o.price
}
function priceLabel(){
 return market&&market.until>Date.now()?'Merchant quotes for '+market.pin+' · '+new Date(market.time).toLocaleTimeString()+'. Manual edits take priority.':'BigBasket and Blinkit reference prices from 25 Dec 2026 or your edits.'
}
function readMarket(data,pin){
 const time=Date.parse(data.asOf),prices={}
 if(!/^[1-9]\d{5}$/.test(pin)||data.pin!==pin||!Number.isFinite(time)||time>Date.now()+60000||time<Date.now()-900000)throw Error()
 for(const x of foods)for(const o of x.offers){
 const item=data.items.find(i=>i.key===x.key&&i.store===o.store&&i.qty===o.qty&&i.unit===x.unit)
 if(!item||item.available!==true||!Number.isFinite(item.price)||item.price<.01||item.price>100000)throw Error()
 prices[x.key+o.store]=item.price
 }
 return {prices,pin,time,until:time+900000}
}
function localPrices(){
 openBox('Local prices','<small>'+priceLabel()+'</small><p>Open a store link, select your location there and update the pack price here.</p>'+secondary('prices','Compare and edit packs')+'<small>Automatic quotes require a connected retailer feed on your Stride server. Only your PIN code is sent. No account or pantry data is shared.</small><label class="field">Delivery PIN<input id="pinCode" inputmode="numeric" required pattern="[1-9][0-9]{5}" maxlength="6"></label>'+btn('updateLocal','Check retailer feed')+'<small id="marketMsg" role="status"></small>')
}
async function updateLocal(){
 if(!valid('pinCode'))return
 const pin=$('pinCode').value,out=$('marketMsg')
 try{
 if(!/^https?:$/.test(location.protocol))throw Error()
 out.textContent='Checking prices…'
 const res=await fetch('/api/stride-prices?pin='+pin,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)})
 if(!res.ok)throw Error()
 const next=readMarket(await res.json(),pin)
 if(!modal.open||out!==$('marketMsg')||pin!==$('pinCode').value)return
 market=next;rerender('Current pack prices loaded')
 }catch{out.textContent='No complete, current price feed available. Your prices have not changed.'}
}

