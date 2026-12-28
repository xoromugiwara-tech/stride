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
 const options=mealOptions(db.f,foods).filter(r=>!snackRecipe(r.idx)&&r.best.total<=limit)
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
 const ids=[...db.f.week],old=ids[index],options=mealOptions(db.f,foods).filter(r=>!snackRecipe(r.idx))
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
// Release switches. Enable only in a build configured with tested providers.
const liveServices={prices:false,ai:false}
function upcoming(feature){
 return '<div class="upcoming"><strong>'+feature+'</strong><span>Coming soon</span></div>'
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
 openBox('Local prices',btn('shop:open','Compare groceries')+'<small>'+priceLabel()+'</small><p>Open a store link, select your location there and update the pack price here.</p>'+secondary('prices','Compare and edit packs')+(liveServices.prices?'<small>Automatic quotes require a connected retailer feed on your Stride server. Only your PIN code is sent. No account or pantry data is shared.</small><label class="field">Delivery PIN<input id="pinCode" inputmode="numeric" required pattern="[1-9][0-9]{5}" maxlength="6"></label>'+btn('updateLocal','Check retailer feed')+'<small id="marketMsg" role="status"></small>':upcoming('Automatic price updates')))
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


// Desktop relay and session-scoped prices. Each choice is a specific pack, never a model estimate.
const deskMode=()=>typeof location!=='undefined'&&location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)
async function desktopCall(service,params,timeout=14000){
 if(!deskMode())throw Error('Open Stride from its desktop launcher.')
 const res=await fetch('/api/'+service,{method:'POST',headers:{'Content-Type':'application/json','X-Stride':'local'},body:JSON.stringify(params),credentials:'omit',signal:AbortSignal.timeout(timeout)})
 if(!res.ok)throw Error('The service did not respond.')
 return res.json()
}
const compareShop=(()=>{
 const shops=['Blinkit','Instamart','BigBasket'],saved=new Map()
 let area='',current='oats',store=shops[0],results=[],serial=0,expiry
 const button=(a,t,c='secondary')=>B('shop:'+a,t,c)
 const byKey=k=>foods.find(x=>x.key===k)
 const showTime=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 const active=k=>shops.map(shop=>saved.get(k+shop)).filter(x=>x&&x.until>Date.now()&&x.area===area)
 function sheet(k=current){
  current=k;results=[];serial++
  const item=byKey(k),unit=item.unit
  const actions=item.offers.map(o=>link(o,o.store)).join(' · ')+' · '+link({url:'https://www.swiggy.com/stores/instamart'},'Instamart')
  const picks=active(k).sort((a,b)=>a.price/a.qty-b.price/b.qty)
  let html=select('shopFood','Compare ingredient',foods.map(x=>[x.key,x.name]),k)+'<div class="fdHero"><small>SELECTED PACKS · '+unit+'</small>'+(picks.map(x=>'<p><b>'+x.store+' · '+money(x.price)+' / '+x.qty+' '+unit+'</b><br>'+esc(x.name)+'<small>'+money(x.price*(unit==='pc'?1:100)/x.qty)+' per '+(unit==='pc'?'piece':'100 '+unit)+' · expires '+showTime(x.until)+'</small></p>').join('')||'<p>Choose a pack for your basket.</p>')+'</div>'
  html+='<small>Compare the same ingredient. Check the exact product, quantity and delivery area before selecting. Prices last 15 minutes in this session. Fees excluded.</small><div>'+actions+'</div>'+select('shopStore','Store',shops,store)
  if(liveServices.prices&&(deskMode()||cloudSession))html+='<details open><summary>Search store listings</summary><p>Use approximate delivery-area coordinates. Mobile searches use the optional Stride account relay. No GPS access. One uncached search sends this item and area to QuickCommerceAPI and may spend one credit. Changing area clears your selections.</p><div class="fields"><label>Latitude<input id="shopLat" type="number" step="any" min="6" max="38" value="'+(area.split(',')[0]||'')+'"></label><label>Longitude<input id="shopLon" type="number" step="any" min="68" max="98" value="'+(area.split(',')[1]||'')+'"></label></div>'+button('lookup','Search selected store','primary')+button('all','Compare all three · up to 3 credits')+'<div id="shopHits"></div></details>'
  else html+=upcoming('Live store prices')+'<small>Open a store link above and enter the pack price below.</small>'
  html+='<small id="shopNote" role="status"></small><div class="fields">'+field('shopQty','Pack size ('+unit+')',item.offers[0].qty,1,100000)+field('shopPrice','Pack price (₹)','',.01,100000,.01)+'</div>'+button('manual','Use store price')+secondary('pulse:menu','See daily meals')+button('clear','Clear session prices','text')
  openBox('Compare groceries',html)
 }
 function accept(p){
  const k=current
  if(!p||p.unit!==byKey(k).unit||p.store!==$('shopStore').value||!(p.time<=Date.now()+60000&&p.time+900000>Date.now())||!(p.price>=.01&&p.price<=100000)||!Number.isInteger(p.qty)||p.qty<1||p.qty>100000)return $('shopNote').textContent='Check the unit, pack size, price and time. Search again if expired.'
  store=p.store;saved.set(k+store,{...p,area,until:p.time+900000})
  schedule();sheet()
 }
 function schedule(){
  clearTimeout(expiry)
  for(const [key,row] of saved)if(row.until<=Date.now())saved.delete(key)
  if(saved.size)expiry=setTimeout(()=>{schedule();if(modal.open){if($('shopFood'))sheet();else if($('allCap'))pulse.handle('menu')}},Math.max(1,Math.min(...Array.from(saved.values(),x=>x.until))-Date.now()+2))
 }
 async function lookup(all=false){
  const lat=+$('shopLat').value,lon=+$('shopLon').value,note=$('shopNote'),target=$('shopHits')
  const token=++serial
  results=[];target.innerHTML=''
  if(!(lat>=6&&lat<=38&&lon>=68&&lon<=98)){note.textContent='Enter an Indian delivery area in decimal degrees.';return}
  const next=lat.toFixed(3)+','+lon.toFixed(3)
  if(next!==area&&saved.size){saved.clear();area=next;sheet();$('shopNote').textContent='Area changed. Old prices cleared. Search again to confirm.';return}
  area=next;store=$('shopStore').value
  note.textContent='Searching '+store+'…'
  try{
   const requests=all?shops:[store],key=current
   note.textContent=all?'Checking three stores…':'Searching '+store+'.'
   const responses=await Promise.allSettled(requests.map(async shop=>{
    const params={key,lat,lon,store:shop}
    const r=deskMode()?await desktopCall('groceries',params):await cloudRequest('/functions/v1/stride-prices','POST',params)
    if(r.error||!Array.isArray(r.items)||!Number.isFinite(r.time)||r.time+900000<=Date.now()||r.time>Date.now()+60000)throw Error('No recent prices')
    return r.items.filter(x=>x.unit===byKey(key).unit&&x.store===shop&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=100000&&x.price>=.01&&x.price<=100000&&x.max>=1).map(x=>({...x,time:r.time}))
   }))
   if(token!==serial||note!==$('shopNote')||!modal.open)return
   const ok=responses.filter(v=>v.status==='fulfilled')
   results=ok.flatMap(v=>v.value).sort((a,b)=>a.price/a.qty-b.price/b.qty)
   note.textContent=results.length?ok.length+' of '+requests.length+' stores responded. Sorted by unit price. Confirm the product.':!ok.length?'No current feed available. Use a store link and enter the price.':'No comparable in-stock packs.'
   target.innerHTML=results.map((p,i)=>button('use:'+i,'<span>'+esc(p.name)+'<small>'+p.qty+' '+p.unit+' · '+money(p.price*(p.unit==='pc'?1:100)/p.qty)+' / '+(p.unit==='pc'?'piece':'100 '+p.unit)+' · '+showTime(p.time)+' · '+p.store+'</small></span><b>'+money(p.price)+'</b>','fdLine')).join('')
  }catch{if(token===serial)note.textContent='Store lookup unavailable. No price was applied.'}
 }
 function quote(f,ids){
  const regular=groceryList(f,foods,ids)
  if(!saved.size)return regular
  let chosen=0
  const lines=regular[0].lines.map((l,i)=>{
   const matches=active(l.item.key).map(p=>{
    const n=Math.ceil(l.need/p.qty)
    return n>p.max?null:{item:l.item,need:l.need,o:p,n,cents:Math.round(p.price*100)*n,selected:true}
   }).filter(Boolean).sort((a,b)=>a.cents-b.cents)
   if(!matches.length)return regular[1].lines[i].cents<l.cents?regular[1].lines[i]:l
   chosen++;return matches[0]
  })
  if(!chosen)return regular
  return [{store:chosen===lines.length?'Selected packs':'Mixed estimate',lines,chosen,total:lines.reduce((a,b)=>a+b.cents,0)},...regular]
 }
 function handle(a,n){
  if(a==='open')return sheet()
  if(a==='lookup'||a==='all')return lookup(a==='all')
  if(a==='manual')return accept({name:'Entered manually',manual:true,time:Date.now(),max:100000,qty:+$('shopQty').value,unit:byKey(current).unit,price:+$('shopPrice').value,store:$('shopStore').value})
  if(a==='use'&&results[n]){$('shopStore').value=results[n].store;return accept(results[n])}
  if(a==='clear'){saved.clear();area='';schedule();sheet()}
 }
 document.addEventListener('change',e=>{
  if(e.target.id==='shopFood')sheet(e.target.value)
  if(['shopStore','shopLat','shopLon'].includes(e.target.id)){
   serial++;results=[];if($('shopHits'))$('shopHits').innerHTML=''
   $('shopNote').textContent=''
  }
 })
 return {handle,quote,active}
})()


// A snack is a standalone light dish, never a full base-and-side pairing.
const snackIDs=new Set([2,9,14,15,16,17])
function snackRecipe(idx){return snackIDs.has(idx)}

function cookParts(idx,servings){
 const b=mealBase[idx]
 if(b===undefined)return []
 const side=sides[(idx-(recipes.length-bases.length*sides.length))%sides.length]
 return [bases[b],side].map(([name,amounts,minutes,method])=>({
  name,minutes,method,amounts:Object.entries(amounts).map(([id,n])=>{
   const f=foods.find(i=>i.key===id)
   return {name:f.name,id,n:n*servings,unit:f.unit}
  })
 }))
}
function cookGuide(r){
 const parts=cookParts(r.idx,db.f.serves)
 if(!parts.length)return '<p>'+esc(r.steps)+'</p>'
 return '<div class="cookParts">'+parts.map((p,i)=>'<section><div class="between"><h3>'+esc(p.name)+'</h3><small>'+p.minutes+' min</small></div><small>'+p.amounts.map(f=>esc(f.name)+' '+units(f.n,f.unit)).join(' · ')+'</small><p>'+esc(p.method)+'</p></section>').join('')+'</div>'
}
function matchRow(r){
 const total=money(r.best.total/100)
 const note=r.missing?'Est. '+r.best.store:'Pantry ready'
 return B('recipe:'+r.idx,'<span class="matchInfo"><b>'+esc(r.name)+'</b><small>'+icon('clock')+r.time+' min'+prep(r.idx)+' · ~'+r.protein+' g protein</small></span><span class="matchBill"><b>'+total+'</b><small>'+esc(note)+'</small></span>'+icon('chevron'),'matchRow')
}
